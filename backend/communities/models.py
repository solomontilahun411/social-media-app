from django.db import models
from django.conf import settings
from posts.models import Post

class Community(models.Model):
    name = models.CharField(max_length=150, unique=True)
    slug = models.SlugField(max_length=150, unique=True)
    description = models.TextField(blank=True, default='')
    avatar_url = models.URLField(blank=True, default='https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=300&q=80')
    banner_url = models.URLField(blank=True, default='https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1200&q=80')
    creator = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='created_communities')
    is_private = models.BooleanField(default=False)
    rules = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

    @property
    def members_count(self):
        return self.members.count()

class CommunityMember(models.Model):
    ROLES = (
        ('owner', 'Owner'),
        ('moderator', 'Moderator'),
        ('member', 'Member'),
    )
    community = models.ForeignKey(Community, on_delete=models.CASCADE, related_name='members')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='community_memberships')
    role = models.CharField(max_length=20, choices=ROLES, default='member')
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('community', 'user')

class CommunityPost(models.Model):
    community = models.ForeignKey(Community, on_delete=models.CASCADE, related_name='community_posts')
    post = models.OneToOneField(Post, on_delete=models.CASCADE, related_name='community_context')
