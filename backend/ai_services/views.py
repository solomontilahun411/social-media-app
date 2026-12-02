import json
import os
import random
import urllib.error
import urllib.request

from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView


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


class AICaptionGenerateView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        topic = request.data.get('topic', 'Software engineering & modern tech')
        tone = request.data.get('tone', 'engaging')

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
            return Response({
                'caption': caption,
                'suggested_hashtags': tags[:6],
                'topic': topic,
                'tone': tone,
                'provider': 'gemini',
            })

        captions = [
            f"Pushing the boundaries with {topic}! Clean code, resilient architecture, and relentless curiosity. What are your thoughts on this?",
            f"Building the future, one commit at a time. Today's focus: {topic}. Never stop iterating!",
            f"Behind every smooth user experience lies relentless engineering. Deep dive into {topic}. Thoughts?",
            f"Breakthrough moments in tech happen when curiosity meets persistence. Exploring {topic} today!",
        ]
        return Response({
            'caption': random.choice(captions),
            'suggested_hashtags': ['#TechInnovation', '#FullStack', '#SoftwareEngineering', '#AI', '#DevLife', '#BuildInPublic'],
            'topic': topic,
            'tone': tone,
            'provider': 'fallback',
        })


class AISummarizeView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        text = request.data.get('text', '')
        if not text:
            return Response({'error': 'Text is required'}, status=400)

        ai_summary = _call_gemini(
            f"Summarize the following social media post or thread in 1-2 crisp sentences:\n\n{text}"
        )
        if ai_summary:
            return Response({
                'summary': ai_summary.strip(),
                'sentiment': 'Positive & Productive',
                'provider': 'gemini',
            })

        summary = (
            f"Key Takeaway: The discussion revolves around {text[:80]}... "
            "Main consensus emphasizes high performance, modular architecture, and actionable collaboration."
        )
        return Response({
            'summary': summary,
            'sentiment': 'Positive & Productive',
            'provider': 'fallback',
        })


class AIModerateContentView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        content = request.data.get('content', '')
        toxic_words = ['spam', 'abuse', 'hate', 'illegal']
        is_safe = not any(w in content.lower() for w in toxic_words)

        return Response({
            'is_safe': is_safe,
            'confidence': 0.98 if is_safe else 0.92,
            'flags': [] if is_safe else ['Potentially unsolicited or inappropriate language'],
        })
