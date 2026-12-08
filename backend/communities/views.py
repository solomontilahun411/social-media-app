from django.db.models import Q
from django.utils.text import slugify
from rest_framework import permissions, serializers, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.serializers import UserPublicSerializer
from .models import Community, CommunityMember


class IsCreatorOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.creator == request.user or request.user.is_staff


class CommunitySerializer(serializers.ModelSerializer):
    creator = UserPublicSerializer(read_only=True)
    members_count = serializers.ReadOnlyField()
    is_member = serializers.SerializerMethodField()
    slug = serializers.SlugField(required=False, allow_blank=True)

    class Meta:
        model = Community
        fields = [
            'id', 'name', 'slug', 'description', 'avatar_url', 'banner_url',
            'creator', 'is_private', 'rules', 'members_count', 'is_member',
            'created_at',
        ]
        read_only_fields = ['id', 'creator', 'created_at']

    def get_is_member(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.members.filter(user=request.user).exists()
        return False


class CommunityViewSet(viewsets.ModelViewSet):
    serializer_class = CommunitySerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsCreatorOrReadOnly]
    lookup_field = 'slug'

    def get_queryset(self):
        qs = Community.objects.all().select_related('creator')
        q = self.request.query_params.get('q', '').strip()
        if q:
            qs = qs.filter(Q(name__icontains=q) | Q(description__icontains=q))
        return qs

    def perform_create(self, serializer):
        name = serializer.validated_data.get('name', 'community')
        base_slug = slugify(serializer.validated_data.get('slug') or name) or 'community'
        slug = base_slug
        counter = 1
        while Community.objects.filter(slug=slug).exists():
            slug = f'{base_slug}-{counter}'
            counter += 1
        community = serializer.save(creator=self.request.user, slug=slug)
        CommunityMember.objects.create(
            community=community, user=self.request.user, role='owner'
        )

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def join_toggle(self, request, slug=None):
        community = self.get_object()
        member_obj = community.members.filter(user=request.user).first()
        if member_obj:
            member_obj.delete()
            return Response({'joined': False, 'members_count': community.members_count})
        CommunityMember.objects.create(
            community=community, user=request.user, role='member'
        )
        return Response({'joined': True, 'members_count': community.members_count})
