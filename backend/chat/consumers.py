import json

try:
    from channels.generic.websocket import AsyncWebsocketConsumer
except ImportError:  # pragma: no cover
    class AsyncWebsocketConsumer:  # type: ignore[no-redef]
        pass


class ChatConsumer(AsyncWebsocketConsumer):
    """Real-time WebSocket consumer for conversation rooms."""

    async def connect(self):
        self.room_id = self.scope["url_route"]["kwargs"]["room_id"]
        self.room_group_name = f"chat_{self.room_id}"

        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name,
        )
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name,
        )

    async def receive(self, text_data=None, bytes_data=None):
        if not text_data:
            return
        try:
            data = json.loads(text_data)
        except json.JSONDecodeError:
            return
        message = str(data.get("message", "")).strip()
        sender = str(data.get("sender", "anonymous")).strip() or "anonymous"
        message_type = str(data.get("message_type", "text")).strip() or "text"
        attachment_url = str(data.get("attachment_url", "")).strip()
        if not message and not attachment_url:
            return

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                "type": "chat_message",
                "message": message,
                "sender": sender,
                "message_type": message_type,
                "attachment_url": attachment_url,
            },
        )

    async def chat_message(self, event):
        await self.send(text_data=json.dumps({
            "message": event["message"],
            "sender": event["sender"],
            "message_type": event.get("message_type", "text"),
            "attachment_url": event.get("attachment_url", ""),
        }))
