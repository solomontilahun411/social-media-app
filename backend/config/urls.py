from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse
from django.views.static import serve
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from accounts.views import (
    CustomTokenObtainPairView,
    RegisterView,
    CurrentUserView,
    UserProfileView,
    FollowToggleView,
    SearchUsersView,
)
from posts.views import MediaUploadView, PostViewSet, HashtagViewSet
from stories.views import StoryViewSet, ReelViewSet
from chat.views import ConversationViewSet
from communities.views import CommunityViewSet
from notifications.views import NotificationViewSet
from ai_services.views import (
    AICaptionGenerateView,
    AISummarizeView,
    AIModerateContentView,
    ContentFlagViewSet,
    AdminStatsView,
)

router = DefaultRouter()
router.register(r'posts', PostViewSet, basename='post')
router.register(r'hashtags', HashtagViewSet, basename='hashtag')
router.register(r'stories', StoryViewSet, basename='story')
router.register(r'reels', ReelViewSet, basename='reel')
router.register(r'conversations', ConversationViewSet, basename='conversation')
router.register(r'communities', CommunityViewSet, basename='community')
router.register(r'notifications', NotificationViewSet, basename='notification')
router.register(r'ai/flags', ContentFlagViewSet, basename='content-flag')


def health_check(request):
    return JsonResponse({'status': 'ok', 'service': 'SocialSphere AI API'})


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/health/', health_check, name='health_check'),

    # Authentication
    path('api/auth/register/', RegisterView.as_view(), name='register'),
    path('api/auth/login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/auth/me/', CurrentUserView.as_view(), name='current_user'),

    # Users & Profiles
    path('api/users/profile/<str:username>/', UserProfileView.as_view(), name='user_profile'),
    path('api/users/follow/<str:username>/', FollowToggleView.as_view(), name='follow_toggle'),
    path('api/users/search/', SearchUsersView.as_view(), name='search_users'),

    # AI & Moderation Endpoints
    path('api/ai/generate-caption/', AICaptionGenerateView.as_view(), name='ai_caption'),
    path('api/ai/summarize/', AISummarizeView.as_view(), name='ai_summarize'),
    path('api/ai/moderate/', AIModerateContentView.as_view(), name='ai_moderate'),
    path('api/admin/stats/', AdminStatsView.as_view(), name='admin_stats'),

    # Media Upload
    path('api/media/upload/', MediaUploadView.as_view(), name='media_upload'),

    # Router endpoints
    path('api/', include(router.urls)),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
else:
    urlpatterns += [
        re_path(r'^media/(?P<path>.*)$', serve, {'document_root': settings.MEDIA_ROOT}),
    ]
