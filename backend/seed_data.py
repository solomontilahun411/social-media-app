import os
import django
from django.utils import timezone
from datetime import timedelta

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from django.contrib.auth import get_user_model
from accounts.models import Follow
from posts.models import Post, Hashtag, PostLike, Comment
from stories.models import Story, Reel, ReelLike
from chat.models import Conversation, ConversationMember, Message
from communities.models import Community, CommunityMember
from notifications.models import Notification
from ai_services.models import ContentFlag

User = get_user_model()

print("Seeding SocialSphere AI initial data...")

# 1. Users
users_data = [
    {
        "username": "solomon",
        "email": "solomon@socialsphere.ai",
        "first_name": "Solomon",
        "last_name": "Tilahun",
        "bio": "Full-Stack Software Engineer & System Architect. Building AI-driven digital ecosystems.",
        "profile_picture": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80",
        "cover_photo": "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
        "location": "Addis Ababa, Ethiopia",
        "is_verified": True
    },
    {
        "username": "elena_ai",
        "email": "elena@socialsphere.ai",
        "first_name": "Dr. Elena",
        "last_name": "Vance",
        "bio": "AI Research Scientist | Deep Learning & LLMs | Speaker & Tech Writer 🤖",
        "profile_picture": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
        "cover_photo": "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80",
        "location": "San Francisco, CA",
        "is_verified": True
    },
    {
        "username": "alex_dev",
        "email": "alex@socialsphere.ai",
        "first_name": "Alex",
        "last_name": "Rivera",
        "bio": "Frontend Sorcerer & UI/UX Perfectionist. Next.js, Tailwind & WebGL enthusiast ⚡",
        "profile_picture": "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=400&q=80",
        "cover_photo": "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80",
        "location": "London, UK",
        "is_verified": False
    },
    {
        "username": "sophia_tech",
        "email": "sophia@socialsphere.ai",
        "first_name": "Sophia",
        "last_name": "Chen",
        "bio": "Cloud Native Architect & DevOps Engineer | Kubernetes, Terraform, Distributed Systems ☁️",
        "profile_picture": "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80",
        "cover_photo": "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
        "location": "Singapore",
        "is_verified": True
    }
]

created_users = {}
for u in users_data:
    user, created = User.objects.get_or_create(username=u["username"], defaults={
        "email": u["email"],
        "first_name": u["first_name"],
        "last_name": u["last_name"],
        "bio": u["bio"],
        "profile_picture": u["profile_picture"],
        "cover_photo": u["cover_photo"],
        "location": u["location"],
        "is_verified": u["is_verified"]
    })
    if created:
        user.set_password("Solomon123!")
        user.save()
    created_users[u["username"]] = user

# 2. Hashtags
tags = ["AI", "FullStack", "WebDev", "TechTrends", "BuildInPublic", "NextJS", "CloudComputing"]
created_tags = {}
for t in tags:
    tag_obj, _ = Hashtag.objects.get_or_create(tag=t.lower(), defaults={"posts_count": 5, "is_trending": True})
    created_tags[t.lower()] = tag_obj

# 3. Posts
solomon_user = created_users["solomon"]
elena_user = created_users["elena_ai"]
alex_user = created_users["alex_dev"]
sophia_user = created_users["sophia_tech"]

posts_data = [
    {
        "author": solomon_user,
        "content": "Excited to unveil SocialSphere AI! A complete, next-generation social ecosystem integrating real-time messaging, stories, and native AI copilots. Built with Next.js 14 and Django REST Framework. 🚀✨ #AI #FullStack #BuildInPublic",
        "media_type": "image",
        "media_url": "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
        "location": "Addis Ababa, Ethiopia",
        "is_ai_generated": False
    },
    {
        "author": elena_user,
        "content": "The transition from prompt engineering to agentic autonomous workflows is accelerating exponentially. Developers who understand distributed state & tool calling will define the next decade of software. 💡🧠 #AI #TechTrends",
        "media_type": "text",
        "media_url": "",
        "location": "San Francisco, CA",
        "is_ai_generated": False
    },
    {
        "author": alex_user,
        "content": "Dark mode + glassmorphic UI + subtle neon borders = developer heaven. Here is a sneak peek at the new responsive feed interface we crafted! 🎨💻 #WebDev #NextJS",
        "media_type": "image",
        "media_url": "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
        "location": "London, UK",
        "is_ai_generated": False
    }
]

for p in posts_data:
    post, created = Post.objects.get_or_create(
        author=p["author"],
        content=p["content"],
        defaults={
            "media_type": p["media_type"],
            "media_url": p["media_url"],
            "location": p["location"],
            "is_ai_generated": p["is_ai_generated"],
            "views_count": 1420
        }
    )
    if created:
        for word in p["content"].split():
            if word.startswith("#"):
                clean_tag = word.strip("#.,!?").lower()
                if clean_tag:
                    tag_obj, _ = Hashtag.objects.get_or_create(tag=clean_tag)
                    post.hashtags.add(tag_obj)
        PostLike.objects.get_or_create(post=post, user=alex_user, defaults={"reaction": "love"})
        PostLike.objects.get_or_create(post=post, user=sophia_user, defaults={"reaction": "fire"})
        Comment.objects.create(post=post, author=elena_user, content="Stunning work! The architecture looks clean and scalable. 👏")
        Comment.objects.create(post=post, author=sophia_user, content="Loving the real-time capabilities and AI features!")

Follow.objects.get_or_create(follower=solomon_user, following=elena_user, defaults={"is_accepted": True})
Follow.objects.get_or_create(follower=solomon_user, following=alex_user, defaults={"is_accepted": True})
Follow.objects.get_or_create(follower=elena_user, following=solomon_user, defaults={"is_accepted": True})

ContentFlag.objects.get_or_create(
    reason="Automated review check: high link density",
    defaults={"confidence_score": 0.87, "status": "pending"}
)

# 4. Stories
stories_data = [
    {"author": solomon_user, "media_url": "https://images.unsplash.com/photo-1534972195531-a756b1126f24?auto=format&fit=crop&w=600&q=80", "caption": "Coding session ☕💻"},
    {"author": elena_user, "media_url": "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=600&q=80", "caption": "AI Summit keynote rehearsal 🎤"},
    {"author": alex_user, "media_url": "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=600&q=80", "caption": "New UI kit released! 🔥"}
]

for s in stories_data:
    Story.objects.get_or_create(
        author=s["author"],
        caption=s["caption"],
        defaults={
            "media_url": s["media_url"],
            "expires_at": timezone.now() + timedelta(hours=24)
        }
    )

# 5. Reels
reels_data = [
    {"author": solomon_user, "video_url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4", "caption": "Inside the backend architecture of SocialSphere AI ⚡", "audio_title": "Synthwave Cyber - Original Audio"},
    {"author": elena_user, "video_url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4", "caption": "3 AI breakthroughs you need to know this week 🤖💡", "audio_title": "Elena Vance - Tech Bytes"}
]

for r in reels_data:
    Reel.objects.get_or_create(
        author=r["author"],
        caption=r["caption"],
        defaults={
            "video_url": r["video_url"],
            "audio_title": r["audio_title"],
            "views_count": 3840
        }
    )

# 6. Communities
communities_data = [
    {"name": "AI Architects & Innovators", "slug": "ai-architects", "description": "The premier hub for discussing LLMs, neural networks, and autonomous multi-agent systems.", "creator": elena_user},
    {"name": "Full Stack Developers Hub", "slug": "fullstack-devs", "description": "A collaborative community for Next.js, Django, Node, and cloud software engineers.", "creator": solomon_user},
    {"name": "UI/UX & Product Design", "slug": "ui-ux-design", "description": "Sharing aesthetics, micro-interactions, Figma designs, and frontend art.", "creator": alex_user}
]

for c in communities_data:
    comm, created = Community.objects.get_or_create(
        name=c["name"],
        slug=c["slug"],
        defaults={"description": c["description"], "creator": c["creator"], "rules": ["Be respectful", "Share clean code", "No spam"]}
    )
    CommunityMember.objects.get_or_create(community=comm, user=c["creator"], defaults={"role": "owner"})
    if c["creator"] != solomon_user:
        CommunityMember.objects.get_or_create(community=comm, user=solomon_user, defaults={"role": "member"})

# 7. Chat Conversation
conv, created = Conversation.objects.get_or_create(
    title="SocialSphere Core Team",
    conv_type="group",
    defaults={"creator": solomon_user}
)
ConversationMember.objects.get_or_create(conversation=conv, user=solomon_user, defaults={"role": "admin"})
ConversationMember.objects.get_or_create(conversation=conv, user=elena_user, defaults={"role": "member"})
ConversationMember.objects.get_or_create(conversation=conv, user=alex_user, defaults={"role": "member"})

if created or conv.messages.count() == 0:
    Message.objects.create(conversation=conv, sender=solomon_user, content="Welcome team! All backend APIs and frontend models are synced.")
    Message.objects.create(conversation=conv, sender=alex_user, content="The glassmorphic components and mobile layouts look stunning!")
    Message.objects.create(conversation=conv, sender=elena_user, content="The AI content generator endpoints are returning lightning fast responses. Great job!")

# 8. Notifications
Notification.objects.get_or_create(
    recipient=solomon_user,
    actor=elena_user,
    notification_type="like",
    title="Dr. Elena Vance liked your post",
    defaults={
        "message": "Dr. Elena Vance reacted with Love to your post 'Excited to unveil SocialSphere AI...'",
        "target_url": "/feed"
    }
)
Notification.objects.get_or_create(
    recipient=solomon_user,
    actor=alex_user,
    notification_type="comment",
    title="Alex Rivera commented on your post",
    defaults={
        "message": "'Loving the real-time capabilities and AI features!'",
        "target_url": "/feed"
    }
)

print("Database seeded successfully with realistic users, posts, stories, reels, chats, and communities!")
