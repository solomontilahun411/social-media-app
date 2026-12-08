from rest_framework import serializers
from accounts.serializers import UserPublicSerializer
from .models import Post, Comment, PostLike, Bookmark, Hashtag


class HashtagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Hashtag
        fields = ['id', 'tag', 'posts_count', 'is_trending']


class CommentSerializer(serializers.ModelSerializer):
    author = UserPublicSerializer(read_only=True)
    replies_count = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = ['id', 'post', 'author', 'parent', 'content', 'created_at', 'replies_count']
        read_only_fields = ['id', 'post', 'author', 'created_at']

    def get_replies_count(self, obj):
        return obj.replies.count()


class PostSerializer(serializers.ModelSerializer):
    author = UserPublicSerializer(read_only=True)
    hashtags = HashtagSerializer(many=True, read_only=True)
    likes_count = serializers.ReadOnlyField()
    comments_count = serializers.ReadOnlyField()
    has_liked = serializers.SerializerMethodField()
    has_bookmarked = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = [
            'id', 'author', 'content', 'media_type', 'media_url',
            'hashtags', 'location', 'is_ai_generated', 'views_count',
            'likes_count', 'comments_count', 'has_liked', 'has_bookmarked',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'author', 'views_count', 'created_at', 'updated_at']

    def get_has_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return PostLike.objects.filter(post=obj, user=request.user).exists()
        return False

    def get_has_bookmarked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return Bookmark.objects.filter(post=obj, user=request.user).exists()
        return False
