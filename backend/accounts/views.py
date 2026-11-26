from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import get_user_model
from django.db.models import Q
from .models import Follow
from .serializers import UserPublicSerializer, RegisterSerializer

User = get_user_model()

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = RegisterSerializer

class CurrentUserView(generics.RetrieveUpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserPublicSerializer

    def get_object(self):
        return self.request.user

class UserProfileView(generics.RetrieveAPIView):
    queryset = User.objects.all()
    serializer_class = UserPublicSerializer
    lookup_field = 'username'

class FollowToggleView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, username):
        try:
            target_user = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

        if target_user == request.user:
            return Response({'error': 'You cannot follow yourself'}, status=status.HTTP_400_BAD_REQUEST)

        follow_obj = Follow.objects.filter(follower=request.user, following=target_user).first()
        if follow_obj:
            follow_obj.delete()
            return Response({'is_following': False, 'message': f'Unfollowed @{username}'})
        else:
            Follow.objects.create(follower=request.user, following=target_user, is_accepted=True)
            return Response({'is_following': True, 'message': f'Following @{username}'})

class SearchUsersView(generics.ListAPIView):
    serializer_class = UserPublicSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        query = self.request.query_params.get('q', '').strip()
        if not query:
            return User.objects.all().order_by('-id')[:10]
        return User.objects.filter(
            Q(username__icontains=query) | Q(first_name__icontains=query) | Q(bio__icontains=query)
        )[:20]
