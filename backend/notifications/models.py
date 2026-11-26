from django.db import models
from django.conf import settings

class Notification(models.Model):
    TYPES = (
        ('like', 'Post Reaction'),
        ('comment', 'New Comment'),
        ('follow', 'New Follower'),
        ('mention', 'Mention'),
        ('message', 'New Message'),
        ('ai_alert', 'AI System Alert'),
    )
    recipient = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='triggered_notifications')
    notification_type = models.CharField(max_length=30, choices=TYPES)
    title = models.CharField(max_length=255)
    message = models.TextField()
    target_url = models.CharField(max_length=255, blank=True, default='/feed')
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
