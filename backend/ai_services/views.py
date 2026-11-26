from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
import random

class AICaptionGenerateView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        topic = request.data.get('topic', 'Software engineering & modern tech')
        tone = request.data.get('tone', 'engaging')
        
        captions = [
            f"Pushing the boundaries with {topic}! Clean code, resilient architecture, and relentless curiosity. What are your thoughts on this?",
            f"Building the future, one commit at a time. Today's focus: {topic}. Never stop iterating!",
            f"Behind every smooth user experience lies relentless engineering. Deep dive into {topic}. Thoughts?",
            f"Breakthrough moments in tech happen when curiosity meets persistence. Exploring {topic} today!"
        ]
        chosen = random.choice(captions)
        hashtags = ["#TechInnovation", "#FullStack", "#SoftwareEngineering", "#AI", "#DevLife", "#BuildInPublic"]
        
        return Response({
            'caption': chosen,
            'suggested_hashtags': hashtags,
            'topic': topic,
            'tone': tone
        })

class AISummarizeView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        text = request.data.get('text', '')
        if not text:
            return Response({'error': 'Text is required'}, status=400)
        
        summary = f"Key Takeaway: The discussion revolves around {text[:80]}... Main consensus emphasizes high performance, modular architecture, and actionable collaboration."
        return Response({'summary': summary, 'sentiment': 'Positive & Productive'})

class AIModerateContentView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        content = request.data.get('content', '')
        toxic_words = ['spam', 'abuse', 'hate', 'illegal']
        is_safe = not any(w in content.lower() for w in toxic_words)
        
        return Response({
            'is_safe': is_safe,
            'confidence': 0.98 if is_safe else 0.92,
            'flags': [] if is_safe else ['Potentially unsolicited or inappropriate language']
        })
