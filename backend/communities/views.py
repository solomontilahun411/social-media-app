from rest_framework import serializers, viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Community, CommunityMember
from accounts.serializers import UserPublicSerializer

class CommunitySerializer(serializers.ModelSerializer):
    creator = UserPublicSerializer(read_only=True)
    members_count = serializers.ReadOnlyField()
    is_member = serializers.SerializerMethodField()

    class Meta:
        model = Community
        fields = ['id', 'name', 'slug', 'description', 'avatar_url', 'banner_url', 'creator', 'is_private', 'rules', 'members_count', 'is_member', 'created_at']

    def get_is_member(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.members.filter(user=request.user).exists()
        return False

class CommunityViewSet(viewsets.ModelViewSet):
    queryset = Community.objects.all()
    serializer_class = CommunitySerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    lookup_field = 'slug'

    def perform_create(self, serializer):
        community = serializer.save(creator=self.request.user)
        CommunityMember.objects.create(community=community, user=self.request.user, role='owner')

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def join_toggle(self, request, slug=None):
        community = self.get_object()
        member_obj = community.members.filter(user=request.user).first()
        if member_obj:
            member_obj.delete()
            return Response({'joined': False, 'members_count': community.members_count})
        else:
            CommunityMember.objects.create(community=community, user=request.user, role='member')
            return Response({'joined': True, 'members_count': community.members_count})
