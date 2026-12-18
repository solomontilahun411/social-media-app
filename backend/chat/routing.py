from django.urls import re_path
from . import consumers
from notifications.consumers import NotificationConsumer

websocket_urlpatterns = [
    re_path(r"ws/chat/(?P<room_id>\w+)/$", consumers.ChatConsumer.as_asgi()),
    re_path(r"ws/notifications/(?P<user_id>\w+)/$", NotificationConsumer.as_asgi()),
]
