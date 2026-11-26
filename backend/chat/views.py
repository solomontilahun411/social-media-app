from rest_framework import serializers, viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Conversation, ConversationMember, Message
from accounts.serializers import UserPublicSerializer

class MessageSerializer(serializers.ModelSerializer):
    sender = UserPublicSerializer(read_only=True)

    class Meta:
        model = Message
        fields = ['id', 'conversation', 'sender', 'content', 'message_type', 'attachment_url', 'reply_to', 'is_read', 'created_at']

class ConversationSerializer(serializers.ModelSerializer):
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()
    members_list = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = ['id', 'title', 'conv_type', 'avatar_url', 'creator', 'last_message', 'unread_count', 'members_list', 'created_at', 'updated_at']

    def get_last_message(self, obj):
        msg = obj.messages.last()
        return MessageSerializer(msg).data if msg else None

    def get_unread_count(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.messages.filter(is_read=False).exclude(sender=request.user).count()
        return 0

    def get_members_list(self, obj):
        return UserPublicSerializer([m.user for m in obj.members.all()], many=True).data

class ConversationViewSet(viewsets.ModelViewSet):
    serializer_class = ConversationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Conversation.objects.filter(members__user=self.request.user).distinct()

    def perform_create(self, serializer):
        conv = serializer.save(creator=self.request.user)
        ConversationMember.objects.create(conversation=conv, user=self.request.user, role='admin')

    @action(detail=True, methods=['get', 'post'])
    def messages(self, request, pk=None):
        conv = self.get_object()
        if request.method == 'GET':
            msgs = conv.messages.all().select_related('sender')[:50]
            return Response(MessageSerializer(msgs, many=True).data)
        elif request.method == 'POST':
            content = request.data.get('content', '')
            msg_type = request.data.get('message_type', 'text')
            attachment = request.data.get('attachment_url', '')
            msg = Message.objects.create(
                conversation=conv,
                sender=request.user,
                content=content,
                message_type=msg_type,
                attachment_url=attachment
            )
            conv.save() # update updated_at
            return Response(MessageSerializer(msg).data, status=201)
