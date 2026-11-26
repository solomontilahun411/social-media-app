from django.db import models
from django.conf import settings

class Conversation(models.Model):
    TYPES = (
        ('direct', 'Direct Message'),
        ('group', 'Group Chat'),
        ('channel', 'Broadcast Channel'),
    )
    title = models.CharField(max_length=150, blank=True, default='')
    conv_type = models.CharField(max_length=20, choices=TYPES, default='direct')
    avatar_url = models.URLField(blank=True, default='')
    creator = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='created_conversations')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']

class ConversationMember(models.Model):
    ROLES = (
        ('admin', 'Admin'),
        ('member', 'Member'),
        ('subscriber', 'Subscriber'),
    )
    conversation = models.ForeignKey(Conversation, on_delete=models.CASCADE, related_name='members')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='conversations')
    role = models.CharField(max_length=20, choices=ROLES, default='member')
    joined_at = models.DateTimeField(auto_now_add=True)
    last_read_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('conversation', 'user')

class Message(models.Model):
    MSG_TYPES = (
        ('text', 'Text'),
        ('image', 'Image'),
        ('video', 'Video'),
        ('audio', 'Voice Note'),
        ('file', 'File Attachment'),
    )
    conversation = models.ForeignKey(Conversation, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='sent_messages')
    content = models.TextField(blank=True, default='')
    message_type = models.CharField(max_length=20, choices=MSG_TYPES, default='text')
    attachment_url = models.URLField(blank=True, default='')
    reply_to = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='replies')
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']
