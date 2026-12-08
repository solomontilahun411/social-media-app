from django.contrib.auth import authenticate, get_user_model
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Follow, Block

User = get_user_model()


class UserPublicSerializer(serializers.ModelSerializer):
    followers_count = serializers.ReadOnlyField()
    following_count = serializers.ReadOnlyField()
    posts_count = serializers.ReadOnlyField()
    is_following = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'bio', 'profile_picture', 'cover_photo', 'location',
            'website', 'is_verified', 'is_private', 'is_ai_bot',
            'followers_count', 'following_count', 'posts_count',
            'is_following', 'created_at',
        ]
        read_only_fields = ['id', 'username', 'is_verified', 'is_ai_bot', 'created_at']

    def get_is_following(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return Follow.objects.filter(
                follower=request.user, following=obj, is_accepted=True
            ).exists()
        return False


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'first_name', 'last_name', 'bio']

    def validate_username(self, value):
        clean = value.strip().lower()
        if User.objects.filter(username__iexact=clean).exists():
            raise serializers.ValidationError('A user with that username already exists.')
        return clean

    def validate_email(self, value):
        clean = value.strip().lower()
        if User.objects.filter(email__iexact=clean).exists():
            raise serializers.ValidationError('A user with that email already exists.')
        return clean

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            bio=validated_data.get('bio', ''),
        )


class EmailOrUsernameTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Allow JWT login with either username or email."""

    username_field = 'username'

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields['username'] = serializers.CharField(required=False, allow_blank=True)
        self.fields['email'] = serializers.EmailField(required=False, allow_blank=True)

    def validate(self, attrs):
        identifier = (attrs.get('username') or attrs.get('email') or '').strip()
        password = attrs.get('password') or ''

        if not identifier or not password:
            raise serializers.ValidationError('Username/email and password are required.')

        user_obj = User.objects.filter(email__iexact=identifier).first()
        if user_obj is None:
            user_obj = User.objects.filter(username__iexact=identifier).first()

        if user_obj is None:
            raise serializers.ValidationError('No active account found with the given credentials.')

        user = authenticate(
            request=self.context.get('request'),
            username=user_obj.username,
            password=password,
        )
        if not user or not user.is_active:
            raise serializers.ValidationError('No active account found with the given credentials.')

        refresh = self.get_token(user)
        return {
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': UserPublicSerializer(user, context=self.context).data,
        }
