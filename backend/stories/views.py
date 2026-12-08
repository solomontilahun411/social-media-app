from django.db.models import F
from django.utils import timezone
from rest_framework import permissions, serializers, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.serializers import UserPublicSerializer
from posts.views import IsAuthorOrReadOnly
from .models import Reel, ReelLike, Story, StoryView


class StorySerializer(serializers.ModelSerializer):
    author = UserPublicSerializer(read_only=True)
    is_active = serializers.ReadOnlyField()
    views_count = serializers.SerializerMethodField()

    class Meta:
        model = Story
        fields = [
            'id', 'author', 'media_url', 'media_type', 'caption',
            'created_at', 'expires_at', 'is_active', 'views_count',
        ]
        read_only_fields = ['id', 'author', 'created_at', 'expires_at']

    def get_views_count(self, obj):
        return obj.views.count()


class ReelSerializer(serializers.ModelSerializer):
    author = UserPublicSerializer(read_only=True)
    likes_count = serializers.ReadOnlyField()
    has_liked = serializers.SerializerMethodField()

    class Meta:
        model = Reel
        fields = [
            'id', 'author', 'video_url', 'caption', 'audio_title',
            'views_count', 'likes_count', 'has_liked', 'created_at',
        ]
        read_only_fields = ['id', 'author', 'views_count', 'created_at']

    def get_has_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return ReelLike.objects.filter(reel=obj, user=request.user).exists()
        return False


class StoryViewSet(viewsets.ModelViewSet):
    serializer_class = StorySerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsAuthorOrReadOnly]

    def get_queryset(self):
        return Story.objects.filter(expires_at__gt=timezone.now()).select_related('author')

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def view(self, request, pk=None):
        story = self.get_object()
        StoryView.objects.get_or_create(story=story, viewer=request.user)
        return Response({'views_count': story.views.count()})


class ReelViewSet(viewsets.ModelViewSet):
    queryset = Reel.objects.all().select_related('author')
    serializer_class = ReelSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsAuthorOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def like(self, request, pk=None):
        reel = self.get_object()
        like_obj = ReelLike.objects.filter(reel=reel, user=request.user).first()
        if like_obj:
            like_obj.delete()
            return Response({'liked': False, 'likes_count': reel.likes_count})
        ReelLike.objects.create(reel=reel, user=request.user)
        return Response({'liked': True, 'likes_count': reel.likes_count})

    @action(detail=True, methods=['post'], permission_classes=[permissions.AllowAny])
    def view(self, request, pk=None):
        reel = self.get_object()
        Reel.objects.filter(pk=reel.pk).update(views_count=F('views_count') + 1)
        reel.refresh_from_db()
        return Response({'views_count': reel.views_count})
