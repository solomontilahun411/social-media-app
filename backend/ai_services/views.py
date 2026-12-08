import json
import os
import random
import urllib.error
import urllib.request

from django.contrib.auth import get_user_model
from rest_framework import permissions, serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from communities.models import Community
from posts.models import Post
from stories.models import Reel, Story
from .models import AIInteraction, ContentFlag

User = get_user_model()


def _call_gemini(prompt: str) -> str | None:
    """Call Gemini REST API when GEMINI_API_KEY is configured; return None otherwise."""
    api_key = os.environ.get('GEMINI_API_KEY', '').strip()
    if not api_key:
        return None

    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"gemini-2.5-flash:generateContent?key={api_key}"
    )
    payload = json.dumps({
        'contents': [{'parts': [{'text': prompt}]}],
    }).encode('utf-8')
    req = urllib.request.Request(
        url,
        data=payload,
        headers={'Content-Type': 'application/json'},
        method='POST',
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            return (
                data.get('candidates', [{}])[0]
                .get('content', {})
                .get('parts', [{}])[0]
                .get('text')
            )
    except (urllib.error.URLError, KeyError, IndexError, json.JSONDecodeError, TimeoutError):
        return None


def _log_interaction(user, prompt_type: str, prompt: str, response: str):
    if user and user.is_authenticated:
        AIInteraction.objects.create(
            user=user,
            prompt_type=prompt_type,
            prompt=prompt[:1000],
            response=response[:2000],
            tokens_used=max(len(prompt.split()) + len(response.split()), 1),
        )


class AICaptionGenerateView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        topic = (request.data.get('topic') or 'Software engineering & modern tech').strip()
        tone = (request.data.get('tone') or 'engaging').strip().lower()

        ai_text = _call_gemini(
            f"Write one concise, {tone} social media post caption about: {topic}. "
            "Return only the caption text without quotes, followed by 5 relevant hashtags on a new line."
        )
        if ai_text:
            lines = [line.strip() for line in ai_text.strip().splitlines() if line.strip()]
            caption = lines[0] if lines else ai_text.strip()
            tags = [w for w in ' '.join(lines[1:]).split() if w.startswith('#')]
            if not tags:
                tags = ['#TechInnovation', '#FullStack', '#AI', '#DevLife', '#BuildInPublic']
            _log_interaction(request.user, 'caption', f'{tone}: {topic}', caption)
            return Response({
                'caption': caption,
                'suggested_hashtags': tags[:6],
                'topic': topic,
                'tone': tone,
                'provider': 'gemini',
            })

        tone_captions = {
            'technical': [
                f"Architecting {topic} for horizontal scale requires clean boundaries, strict contracts, and observable pipelines from day one.",
                f"Deep dive into {topic}: reducing tail latency while keeping developer ergonomics effortless. Architecture notes inside.",
            ],
            'engaging': [
                f"Exploring {topic} today and the possibilities are huge! Clean design + smart engineering = real impact. What are you building?",
                f"Breakthrough moments in tech happen when curiosity meets persistence. Diving into {topic} — share your favorite take!",
            ],
            'casual': [
                f"Spent the morning experimenting with {topic} — honestly loving how smooth everything feels once the pieces click together!",
                f"Building one commit at a time. Today's focus: {topic}. Always learning, always shipping.",
            ],
        }
        caption = random.choice(tone_captions.get(tone, tone_captions['engaging']))
        _log_interaction(request.user, 'caption', f'{tone}: {topic}', caption)
        return Response({
            'caption': caption,
            'suggested_hashtags': ['#TechInnovation', '#FullStack', '#SoftwareEngineering', '#AI', '#DevLife', '#BuildInPublic'],
            'topic': topic,
            'tone': tone,
            'provider': 'fallback',
        })


class AISummarizeView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        text = (request.data.get('text') or '').strip()
        if not text:
            return Response({'error': 'Text is required'}, status=status.HTTP_400_BAD_REQUEST)

        ai_summary = _call_gemini(
            f"Summarize the following social media post or thread in 1-2 crisp sentences:\n\n{text}"
        )
        if ai_summary:
            summary_clean = ai_summary.strip()
            _log_interaction(request.user, 'summary', text, summary_clean)
            return Response({
                'summary': summary_clean,
                'sentiment': 'Positive & Productive',
                'provider': 'gemini',
            })

        sentences = [s.strip() for s in text.replace('!', '.').replace('?', '.').split('.') if s.strip()]
        lead = sentences[0] if sentences else text[:120]
        summary = (
            f"Key Takeaway: {lead}. "
            f"({len(text.split())} words condensed into core insight.)"
        )
        _log_interaction(request.user, 'summary', text, summary)
        return Response({
            'summary': summary,
            'sentiment': 'Positive & Productive',
            'provider': 'fallback',
        })


class AIModerateContentView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        content = (request.data.get('content') or '').strip()
        if not content:
            return Response({'error': 'Content is required'}, status=status.HTTP_400_BAD_REQUEST)

        lowered = content.lower()
        flags = []
        toxic_words = ['spam', 'abuse', 'hate', 'illegal', 'scam', 'phishing']
        if any(w in lowered for w in toxic_words):
            flags.append('Potentially unsolicited or inappropriate language')
        if 'free crypto' in lowered or 'click this suspicious' in lowered:
            flags.append('Suspected phishing or promotional lure')
        if len(content) > 20 and sum(1 for c in content if c.isupper()) / max(len(content), 1) > 0.7:
            flags.append('Excessive uppercase shouting')

        is_safe = len(flags) == 0
        confidence = 0.98 if is_safe else 0.94
        _log_interaction(request.user, 'moderation', content, 'safe' if is_safe else '; '.join(flags))

        return Response({
            'is_safe': is_safe,
            'confidence': confidence,
            'flags': flags,
        })


class ContentFlagSerializer(serializers.ModelSerializer):
    post_content = serializers.CharField(source='post.content', read_only=True, default='')
    post_author = serializers.CharField(source='post.author.username', read_only=True, default='')

    class Meta:
        model = ContentFlag
        fields = [
            'id', 'post', 'post_content', 'post_author',
            'flagged_by_ai', 'reason', 'confidence_score',
            'status', 'created_at',
        ]


class ContentFlagViewSet(viewsets.ModelViewSet):
    queryset = ContentFlag.objects.all().select_related('post__author').order_by('-created_at')
    serializer_class = ContentFlagSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def review(self, request, pk=None):
        flag = self.get_object()
        decision = request.data.get('status')
        if decision not in ('approved', 'removed'):
            return Response(
                {'error': 'Status must be "approved" or "removed"'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        flag.status = decision
        flag.reviewed_by = request.user
        flag.save()
        return Response(ContentFlagSerializer(flag).data)


class AdminStatsView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response({
            'users_count': User.objects.count(),
            'posts_count': Post.objects.count(),
            'stories_count': Story.objects.count(),
            'reels_count': Reel.objects.count(),
            'communities_count': Community.objects.count(),
            'pending_flags_count': ContentFlag.objects.filter(status='pending').count(),
            'ai_interactions_count': AIInteraction.objects.count(),
        })
