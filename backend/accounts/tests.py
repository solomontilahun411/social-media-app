from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase
from notifications.models import Notification

User = get_user_model()


class AccountsAPITests(APITestCase):
    def setUp(self):
        self.alice = User.objects.create_user(
            username='alice',
            email='alice@example.com',
            password='Password123!',
            first_name='Alice',
            last_name='Smith',
        )
        self.bob = User.objects.create_user(
            username='bob',
            email='bob@example.com',
            password='Password123!',
            first_name='Bob',
            last_name='Jones',
        )

    def test_register_returns_tokens_and_user(self):
        res = self.client.post('/api/auth/register/', {
            'username': 'charlie',
            'email': 'charlie@example.com',
            'password': 'Password123!',
            'first_name': 'Charlie',
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIn('access', res.data)
        self.assertIn('refresh', res.data)
        self.assertEqual(res.data['user']['username'], 'charlie')

    def test_login_with_email_or_username(self):
        res_email = self.client.post('/api/auth/login/', {
            'email': 'alice@example.com',
            'password': 'Password123!',
        }, format='json')
        self.assertEqual(res_email.status_code, status.HTTP_200_OK)
        self.assertEqual(res_email.data['user']['username'], 'alice')

        res_username = self.client.post('/api/auth/login/', {
            'username': 'alice',
            'password': 'Password123!',
        }, format='json')
        self.assertEqual(res_username.status_code, status.HTTP_200_OK)
        self.assertIn('access', res_username.data)

    def test_follow_toggle_creates_notification(self):
        self.client.force_authenticate(user=self.alice)
        res = self.client.post('/api/users/follow/bob/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data['is_following'])
        self.assertEqual(res.data['followers_count'], 1)
        self.assertEqual(Notification.objects.filter(recipient=self.bob, notification_type='follow').count(), 1)

        res_unfollow = self.client.post('/api/users/follow/bob/')
        self.assertFalse(res_unfollow.data['is_following'])
        self.assertEqual(res_unfollow.data['followers_count'], 0)

    def test_search_users(self):
        res = self.client.get('/api/users/search/?q=bob')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        results = res.data.get('results', res.data)
        self.assertTrue(any(u['username'] == 'bob' for u in results))
