from django.db import models
from django.conf import settings
from posts.models import Post, Comment

class AIInteraction(models.Model):
    PROMPT_TYPES = (
        ('caption', 'Post Caption Creation'),
        ('hashtags', 'Hashtag Recommendation'),
        ('summary', 'Conversation Summary'),
        ('chat', 'AI Assistant Chat'),
        ('moderation', 'Content Safety Check'),
    )
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='ai_interactions')
    prompt_type = models.CharField(max_length=30, choices=PROMPT_TYPES)
    prompt = models.TextField()
    response = models.TextField()
    tokens_used = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

class ContentFlag(models.Model):
    STATUS = (
        ('pending', 'Pending Human Review'),
        ('approved', 'Approved / Safe'),
        ('removed', 'Content Removed'),
    )
    post = models.ForeignKey(Post, on_delete=models.CASCADE, null=True, blank=True, related_name='flags')
    comment = models.ForeignKey(Comment, on_delete=models.CASCADE, null=True, blank=True, related_name='flags')
    flagged_by_ai = models.BooleanField(default=True)
    reason = models.CharField(max_length=255)
    confidence_score = models.FloatField(default=0.95)
    status = models.CharField(max_length=20, choices=STATUS, default='pending')
    reviewed_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='moderated_flags')
    created_at = models.DateTimeField(auto_now_add=True)
