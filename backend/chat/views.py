from django.contrib.auth import get_user_model
from rest_framework import permissions, serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.serializers import UserPublicSerializer
from .models import Conversation, ConversationMember, Message

User = get_user_model()


class MessageSerializer(serializers.ModelSerializer):
    sender = UserPublicSerializer(read_only=True)

    class Meta:
        model = Message
        fields = [
            'id', 'conversation', 'sender', 'content', 'message_type',
            'attachment_url', 'reply_to', 'is_read', 'created_at',
        ]
        read_only_fields = ['id', 'conversation', 'sender', 'created_at']


class ConversationSerializer(serializers.ModelSerializer):
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()
    members_list = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = [
            'id', 'title', 'conv_type', 'avatar_url', 'creator',
            'last_message', 'unread_count', 'members_list',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'creator', 'created_at', 'updated_at']

    def get_last_message(self, obj):
        msg = obj.messages.last()
        return MessageSerializer(msg, context=self.context).data if msg else None

    def get_unread_count(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.messages.filter(is_read=False).exclude(sender=request.user).count()
        return 0

    def get_members_list(self, obj):
        return UserPublicSerializer(
            [m.user for m in obj.members.select_related('user').all()],
            many=True,
            context=self.context,
        ).data


class ConversationViewSet(viewsets.ModelViewSet):
    serializer_class = ConversationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (
            Conversation.objects.filter(members__user=self.request.user)
            .distinct()
            .prefetch_related('members__user', 'messages__sender')
        )

    def perform_create(self, serializer):
        conv = serializer.save(creator=self.request.user)
        ConversationMember.objects.get_or_create(
            conversation=conv, user=self.request.user, defaults={'role': 'admin'}
        )

    @action(detail=False, methods=['post'])
    def start_dm(self, request):
        target_username = (request.data.get('username') or '').strip()
        if not target_username:
            return Response(
                {'error': 'Target username is required'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            target_user = User.objects.get(username=target_username)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

        if target_user == request.user:
            return Response(
                {'error': 'Cannot start a direct message with yourself'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        existing = (
            Conversation.objects.filter(conv_type='direct', members__user=request.user)
            .filter(members__user=target_user)
            .distinct()
            .first()
        )
        if existing:
            return Response(
                ConversationSerializer(existing, context={'request': request}).data
            )

        title = f'{target_user.first_name} {target_user.last_name}'.strip() or target_user.username
        conv = Conversation.objects.create(
            title=title,
            conv_type='direct',
            avatar_url=target_user.profile_picture,
            creator=request.user,
        )
        ConversationMember.objects.create(conversation=conv, user=request.user, role='admin')
        ConversationMember.objects.create(conversation=conv, user=target_user, role='member')
        return Response(
            ConversationSerializer(conv, context={'request': request}).data,
            status=status.HTTP_201_CREATED,
        )

    @action(detail=True, methods=['post'])
    def mark_read(self, request, pk=None):
        conv = self.get_object()
        updated = conv.messages.filter(is_read=False).exclude(sender=request.user).update(is_read=True)
        return Response({'marked_read': updated})

    @action(detail=True, methods=['get', 'post'])
    def messages(self, request, pk=None):
        conv = self.get_object()
        if request.method == 'GET':
            conv.messages.filter(is_read=False).exclude(sender=request.user).update(is_read=True)
            msgs = conv.messages.all().select_related('sender')[:100]
            return Response(
                MessageSerializer(msgs, many=True, context={'request': request}).data
            )

        content = (request.data.get('content') or '').strip()
        msg_type = request.data.get('message_type', 'text')
        attachment = request.data.get('attachment_url', '')
        if not content and not attachment:
            return Response(
                {'error': 'Message content cannot be empty'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        msg = Message.objects.create(
            conversation=conv,
            sender=request.user,
            content=content,
            message_type=msg_type,
            attachment_url=attachment,
        )
        conv.save()
        return Response(
            MessageSerializer(msg, context={'request': request}).data,
            status=status.HTTP_201_CREATED,
        )
