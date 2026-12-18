from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import Follow
from notifications.models import Notification
from .models import Post

User = get_user_model()


class PostsAPITests(APITestCase):
    def setUp(self):
        self.alice = User.objects.create_user(
            username='alice', email='alice@example.com', password='Password123!'
        )
        self.bob = User.objects.create_user(
            username='bob', email='bob@example.com', password='Password123!'
        )
        Follow.objects.create(follower=self.alice, following=self.bob, is_accepted=True)

    def test_create_post_extracts_clean_hashtags(self):
        self.client.force_authenticate(user=self.alice)
        res = self.client.post('/api/posts/', {
            'content': 'Shipping #Django5 and #NextJS! Really #AI.',
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        tags = {t['tag'] for t in res.data['hashtags']}
        self.assertEqual(tags, {'django5', 'nextjs', 'ai'})

    def test_author_only_can_delete_post(self):
        post = Post.objects.create(author=self.alice, content='Alice post')
        self.client.force_authenticate(user=self.bob)
        res_forbidden = self.client.delete(f'/api/posts/{post.id}/')
        self.assertEqual(res_forbidden.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.alice)
        res_ok = self.client.delete(f'/api/posts/{post.id}/')
        self.assertEqual(res_ok.status_code, status.HTTP_204_NO_CONTENT)

    def test_like_comment_bookmark_and_notifications(self):
        post = Post.objects.create(author=self.bob, content='Hello #SocialSphere')
        self.client.force_authenticate(user=self.alice)

        res_like = self.client.post(f'/api/posts/{post.id}/like/', format='json')
        self.assertEqual(res_like.status_code, status.HTTP_200_OK)
        self.assertTrue(res_like.data['liked'])
        self.assertEqual(res_like.data['likes_count'], 1)

        res_comment = self.client.post(f'/api/posts/{post.id}/comments/', {
            'content': 'Great post!',
        }, format='json')
        self.assertEqual(res_comment.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Notification.objects.filter(recipient=self.bob).count(), 2)

        res_bm = self.client.post(f'/api/posts/{post.id}/bookmark/', format='json')
        self.assertTrue(res_bm.data['bookmarked'])

        res_filtered = self.client.get('/api/posts/?filter=bookmarked')
        items = res_filtered.data.get('results', res_filtered.data)
        self.assertEqual(len(items), 1)
        self.assertEqual(items[0]['id'], post.id)

    def test_media_upload_accepts_image_and_rejects_invalid_type(self):
        unauth_file = SimpleUploadedFile('pic.png', b'\x89PNG\r\n\x1a\n', content_type='image/png')
        unauth_res = self.client.post('/api/media/upload/', {'file': unauth_file}, format='multipart')
        self.assertEqual(unauth_res.status_code, status.HTTP_401_UNAUTHORIZED)

        self.client.force_authenticate(user=self.alice)
        valid_file = SimpleUploadedFile('avatar.png', b'\x89PNG\r\n\x1a\n', content_type='image/png')
        res = self.client.post('/api/media/upload/', {'file': valid_file}, format='multipart')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['media_type'], 'image')
        self.assertIn('/media/uploads/', res.data['url'])

        bad_file = SimpleUploadedFile('script.exe', b'MZ', content_type='application/octet-stream')
        bad_res = self.client.post('/api/media/upload/', {'file': bad_file}, format='multipart')
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_edit_post_resyncs_hashtags_and_blocks_other_users(self):
        post = Post.objects.create(author=self.alice, content='Initial #OldTag')
        self.client.force_authenticate(user=self.bob)
        forbidden = self.client.patch(
            f'/api/posts/{post.id}/', {'content': 'Hacked'}, format='json'
        )
        self.assertEqual(forbidden.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.alice)
        updated = self.client.patch(
            f'/api/posts/{post.id}/',
            {'content': 'Updated with #NewTag and #Django'},
            format='json',
        )
        self.assertEqual(updated.status_code, status.HTTP_200_OK)
        tags = {t['tag'] for t in updated.data['hashtags']}
        self.assertEqual(tags, {'newtag', 'django'})
