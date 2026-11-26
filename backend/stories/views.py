from rest_framework import serializers, viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import Story, StoryView, Reel, ReelLike
from accounts.serializers import UserPublicSerializer

class StorySerializer(serializers.ModelSerializer):
    author = UserPublicSerializer(read_only=True)
    is_active = serializers.ReadOnlyField()

    class Meta:
        model = Story
        fields = ['id', 'author', 'media_url', 'media_type', 'caption', 'created_at', 'expires_at', 'is_active']

class ReelSerializer(serializers.ModelSerializer):
    author = UserPublicSerializer(read_only=True)
    likes_count = serializers.ReadOnlyField()
    has_liked = serializers.SerializerMethodField()

    class Meta:
        model = Reel
        fields = ['id', 'author', 'video_url', 'caption', 'audio_title', 'views_count', 'likes_count', 'has_liked', 'created_at']

    def get_has_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return ReelLike.objects.filter(reel=obj, user=request.user).exists()
        return False

class StoryViewSet(viewsets.ModelViewSet):
    serializer_class = StorySerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        return Story.objects.filter(expires_at__gt=timezone.now()).select_related('author')

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

class ReelViewSet(viewsets.ModelViewSet):
    queryset = Reel.objects.all().select_related('author')
    serializer_class = ReelSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def like(self, request, pk=None):
        reel = self.get_object()
        like_obj = ReelLike.objects.filter(reel=reel, user=request.user).first()
        if like_obj:
            like_obj.delete()
            return Response({'liked': False, 'likes_count': reel.likes_count})
        else:
            ReelLike.objects.create(reel=reel, user=request.user)
            return Response({'liked': True, 'likes_count': reel.likes_count})
