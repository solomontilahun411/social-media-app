from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class SocialFeaturesAPITests(APITestCase):
    def setUp(self):
        self.alice = User.objects.create_user(
            username='alice', email='alice@example.com', password='Password123!'
        )
        self.bob = User.objects.create_user(
            username='bob', email='bob@example.com', password='Password123!'
        )

    def test_story_create_and_view(self):
        self.client.force_authenticate(user=self.alice)
        res = self.client.post('/api/stories/', {
            'media_url': 'https://images.unsplash.com/photo-1534972195531-a756b1126f24',
            'caption': 'Build session',
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        story_id = res.data['id']

        self.client.force_authenticate(user=self.bob)
        view_res = self.client.post(f'/api/stories/{story_id}/view/')
        self.assertEqual(view_res.status_code, status.HTTP_200_OK)
        self.assertEqual(view_res.data['views_count'], 1)

    def test_community_auto_slug_and_join_toggle(self):
        self.client.force_authenticate(user=self.alice)
        res = self.client.post('/api/communities/', {
            'name': 'AI Builders Ethiopia',
            'description': 'Engineers building AI systems.',
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        slug = res.data['slug']
        self.assertEqual(slug, 'ai-builders-ethiopia')

        self.client.force_authenticate(user=self.bob)
        join_res = self.client.post(f'/api/communities/{slug}/join_toggle/')
        self.assertTrue(join_res.data['joined'])
        self.assertEqual(join_res.data['members_count'], 2)

    def test_start_dm_and_send_message(self):
        self.client.force_authenticate(user=self.alice)
        dm_res = self.client.post('/api/conversations/start_dm/', {
            'username': 'bob',
        }, format='json')
        self.assertEqual(dm_res.status_code, status.HTTP_201_CREATED)
        conv_id = dm_res.data['id']

        msg_res = self.client.post(f'/api/conversations/{conv_id}/messages/', {
            'content': 'Hey Bob!',
        }, format='json')
        self.assertEqual(msg_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(msg_res.data['content'], 'Hey Bob!')

    def test_ai_endpoints_and_admin_stats(self):
        cap = self.client.post('/api/ai/generate-caption/', {
            'topic': 'Django REST',
            'tone': 'technical',
        }, format='json')
        self.assertEqual(cap.status_code, status.HTTP_200_OK)
        self.assertIn('caption', cap.data)

        summ = self.client.post('/api/ai/summarize/', {
            'text': 'SocialSphere AI combines feeds, stories, reels, and real-time chat cleanly.',
        }, format='json')
        self.assertEqual(summ.status_code, status.HTTP_200_OK)
        self.assertIn('summary', summ.data)

        mod = self.client.post('/api/ai/moderate/', {
            'content': 'Win free crypto spam phishing now!',
        }, format='json')
        self.assertEqual(mod.status_code, status.HTTP_200_OK)
        self.assertFalse(mod.data['is_safe'])

        stats = self.client.get('/api/admin/stats/')
        self.assertEqual(stats.status_code, status.HTTP_200_OK)
        self.assertEqual(stats.data['users_count'], 2)

    def test_reel_create_chat_attachment_and_ws_routes(self):
        self.client.force_authenticate(user=self.alice)
        reel_res = self.client.post('/api/reels/', {
            'video_url': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
            'caption': 'New live reel',
            'audio_title': 'Synth Beat',
        }, format='json')
        self.assertEqual(reel_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(reel_res.data['author']['username'], 'alice')

        dm_res = self.client.post('/api/conversations/start_dm/', {'username': 'bob'}, format='json')
        conv_id = dm_res.data['id']
        att_res = self.client.post(f'/api/conversations/{conv_id}/messages/', {
            'content': '',
            'message_type': 'image',
            'attachment_url': 'http://localhost:8000/media/uploads/1/sample.png',
        }, format='json')
        self.assertEqual(att_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(att_res.data['message_type'], 'image')

        import chat.routing
        patterns = [str(p.pattern) for p in chat.routing.websocket_urlpatterns]
        self.assertTrue(any('ws/notifications/' in p for p in patterns))
