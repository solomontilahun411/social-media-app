from asgiref.sync import async_to_sync
from django.db.models.signals import post_save
from django.dispatch import receiver

from .models import Notification


@receiver(post_save, sender=Notification)
def broadcast_new_notification(sender, instance, created, **kwargs):
    if not created:
        return
    try:
        from channels.layers import get_channel_layer
        from .views import NotificationSerializer

        channel_layer = get_channel_layer()
        if not channel_layer:
            return
        payload = NotificationSerializer(instance).data
        async_to_sync(channel_layer.group_send)(
            f"notif_{instance.recipient_id}",
            {
                "type": "push_notification",
                "notification": payload,
            },
        )
    except Exception:
        # Never block database saves if channel layer is unavailable
        pass
