import re

from django.db.models import Count, F, Q
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.models import Follow
from notifications.models import Notification
from .models import Bookmark, Comment, Hashtag, Post, PostLike
from .serializers import CommentSerializer, HashtagSerializer, PostSerializer


class IsAuthorOrReadOnly(permissions.BasePermission):
    """Only allow the author (or staff) to modify or delete an object."""

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.author == request.user or request.user.is_staff


class PostViewSet(viewsets.ModelViewSet):
    serializer_class = PostSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsAuthorOrReadOnly]

    def get_queryset(self):
        qs = (
            Post.objects.all()
            .select_related('author')
            .prefetch_related('hashtags', 'likes', 'comments')
        )
        params = self.request.query_params

        author = params.get('author', '').strip()
        if author:
            qs = qs.filter(author__username__iexact=author)

        hashtag = params.get('hashtag', '').strip().lstrip('#')
        if hashtag:
            qs = qs.filter(
                Q(hashtags__tag__iexact=hashtag) | Q(content__icontains=f'#{hashtag}')
            ).distinct()

        media_type = params.get('media_type', '').strip()
        if media_type:
            qs = qs.filter(media_type=media_type)

        query = params.get('q', '').strip()
        if query:
            qs = qs.filter(
                Q(content__icontains=query)
                | Q(author__username__icontains=query)
                | Q(author__first_name__icontains=query)
                | Q(hashtags__tag__icontains=query)
            ).distinct()

        post_filter = params.get('filter', '').strip()
        if post_filter == 'liked' and self.request.user.is_authenticated:
            qs = qs.filter(likes__user=self.request.user)
        elif post_filter == 'bookmarked' and self.request.user.is_authenticated:
            qs = qs.filter(bookmarked_by__user=self.request.user)

        tab = params.get('tab', '').strip()
        if tab == 'following' and self.request.user.is_authenticated:
            following_ids = list(
                Follow.objects.filter(
                    follower=self.request.user, is_accepted=True
                ).values_list('following_id', flat=True)
            )
            following_ids.append(self.request.user.id)
            qs = qs.filter(author_id__in=following_ids)
        elif tab == 'trending':
            qs = qs.annotate(
                engagement=Count('likes', distinct=True) * 2
                + Count('comments', distinct=True) * 3
            ).order_by('-engagement', '-views_count', '-created_at')

        return qs

    def perform_create(self, serializer):
        content = self.request.data.get('content', '')
        media_url = self.request.data.get('media_url', '') or ''
        media_type = self.request.data.get('media_type') or ('image' if media_url else 'text')
        post = serializer.save(
            author=self.request.user,
            media_type=media_type,
        )
        tags = {t.lower() for t in re.findall(r'#([A-Za-z0-9_]+)', content)}
        for t in tags:
            tag_obj, _ = Hashtag.objects.get_or_create(tag=t)
            Hashtag.objects.filter(pk=tag_obj.pk).update(posts_count=F('posts_count') + 1)
            post.hashtags.add(tag_obj)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def like(self, request, pk=None):
        post = self.get_object()
        reaction = request.data.get('reaction', 'like')
        like_obj = PostLike.objects.filter(post=post, user=request.user).first()
        if like_obj:
            like_obj.delete()
            return Response({
                'liked': False,
                'likes_count': PostLike.objects.filter(post=post).count(),
            })

        PostLike.objects.create(post=post, user=request.user, reaction=reaction)
        if post.author != request.user:
            actor_name = request.user.get_full_name() or request.user.username
            preview = post.content[:45] + ('...' if len(post.content) > 45 else '')
            Notification.objects.create(
                recipient=post.author,
                actor=request.user,
                notification_type='like',
                title=f'{actor_name} liked your post',
                message=f'{actor_name} reacted to "{preview}"',
                target_url=f'/post/{post.id}',
            )
        return Response({
            'liked': True,
            'likes_count': PostLike.objects.filter(post=post).count(),
        })

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def bookmark(self, request, pk=None):
        post = self.get_object()
        bookmark_obj = Bookmark.objects.filter(post=post, user=request.user).first()
        if bookmark_obj:
            bookmark_obj.delete()
            return Response({'bookmarked': False})

        Bookmark.objects.create(post=post, user=request.user)
        return Response({'bookmarked': True})

    @action(detail=True, methods=['post'], permission_classes=[permissions.AllowAny])
    def view(self, request, pk=None):
        post = self.get_object()
        Post.objects.filter(pk=post.pk).update(views_count=F('views_count') + 1)
        post.refresh_from_db()
        return Response({'views_count': post.views_count})

    @action(
        detail=True,
        methods=['get', 'post'],
        permission_classes=[permissions.IsAuthenticatedOrReadOnly],
    )
    def comments(self, request, pk=None):
        post = self.get_object()
        if request.method == 'GET':
            comments = post.comments.filter(parent=None).select_related('author')
            serializer = CommentSerializer(comments, many=True, context={'request': request})
            return Response(serializer.data)

        content = request.data.get('content', '').strip()
        parent_id = request.data.get('parent_id')
        parent = Comment.objects.filter(id=parent_id, post=post).first() if parent_id else None
        if not content:
            return Response(
                {'error': 'Comment content cannot be empty'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        comment = Comment.objects.create(
            post=post, author=request.user, content=content, parent=parent
        )
        if post.author != request.user:
            actor_name = request.user.get_full_name() or request.user.username
            Notification.objects.create(
                recipient=post.author,
                actor=request.user,
                notification_type='comment',
                title=f'{actor_name} commented on your post',
                message=f'"{content[:80]}"',
                target_url=f'/post/{post.id}',
            )
        serializer = CommentSerializer(comment, context={'request': request})
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class HashtagViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = HashtagSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = Hashtag.objects.all().order_by('-posts_count', '-id')
        q = self.request.query_params.get('q', '').strip().lstrip('#')
        if q:
            qs = qs.filter(tag__icontains=q)
        return qs
