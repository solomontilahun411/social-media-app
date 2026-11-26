from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from .models import Post, Comment, PostLike, Bookmark, Hashtag
from .serializers import PostSerializer, CommentSerializer, HashtagSerializer

class PostViewSet(viewsets.ModelViewSet):
    queryset = Post.objects.all().select_related('author').prefetch_related('hashtags', 'likes', 'comments')
    serializer_class = PostSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def perform_create(self, serializer):
        content = self.request.data.get('content', '')
        # auto-extract hashtags
        tags = [w.strip('#') for w in content.split() if w.startswith('#')]
        post = serializer.save(author=self.request.user)
        for t in tags:
            tag_obj, _ = Hashtag.objects.get_or_create(tag=t.lower())
            tag_obj.posts_count += 1
            tag_obj.save()
            post.hashtags.add(tag_obj)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def like(self, request, pk=None):
        post = self.get_object()
        reaction = request.data.get('reaction', 'like')
        like_obj = PostLike.objects.filter(post=post, user=request.user).first()
        if like_obj:
            like_obj.delete()
            return Response({'liked': False, 'likes_count': post.likes_count})
        else:
            PostLike.objects.create(post=post, user=request.user, reaction=reaction)
            return Response({'liked': True, 'likes_count': post.likes_count})

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def bookmark(self, request, pk=None):
        post = self.get_object()
        bookmark_obj = Bookmark.objects.filter(post=post, user=request.user).first()
        if bookmark_obj:
            bookmark_obj.delete()
            return Response({'bookmarked': False})
        else:
            Bookmark.objects.create(post=post, user=request.user)
            return Response({'bookmarked': True})

    @action(detail=True, methods=['get', 'post'], permission_classes=[permissions.IsAuthenticatedOrReadOnly])
    def comments(self, request, pk=None):
        post = self.get_object()
        if request.method == 'GET':
            comments = post.comments.filter(parent=None).select_related('author')
            serializer = CommentSerializer(comments, many=True, context={'request': request})
            return Response(serializer.data)
        elif request.method == 'POST':
            content = request.data.get('content', '').strip()
            parent_id = request.data.get('parent_id')
            parent = Comment.objects.filter(id=parent_id).first() if parent_id else None
            if not content:
                return Response({'error': 'Comment content cannot be empty'}, status=400)
            comment = Comment.objects.create(post=post, author=request.user, content=content, parent=parent)
            serializer = CommentSerializer(comment, context={'request': request})
            return Response(serializer.data, status=201)

class HashtagViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Hashtag.objects.all().order_by('-posts_count')
    serializer_class = HashtagSerializer
    permission_classes = [permissions.AllowAny]
