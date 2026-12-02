'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Hash, ArrowLeft, Heart, MessageCircle, Bookmark, TrendingUp, Users, CheckCircle2 } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { mockPosts, mockUsers } from '@/lib/mockData';

const trendingTags = [
  'ArtificialIntelligence',
  'NextJS14',
  'DjangoREST',
  'BuildInPublic',
  'SocialSphere',
  'TechForAll',
];

export default function HashtagPage() {
  const params = useParams();
  const router = useRouter();
  const rawTag = decodeURIComponent((params.tag as string) || 'AI');
  const tag = rawTag.replace(/^#/, '');
  const [view, setView] = useState<'top' | 'recent' | 'people'>('top');
  const [followingTag, setFollowingTag] = useState(false);

  const matchingPosts = mockPosts.filter(
    (p) =>
      p.hashtags?.some((h) => h.tag.toLowerCase() === tag.toLowerCase()) ||
      p.content.toLowerCase().includes(tag.toLowerCase())
  );
  const displayPosts = matchingPosts.length > 0 ? matchingPosts : mockPosts;

  return (
    <AppLayout>
      <div className="px-4 py-5">
        {/* Back */}
        <motion.button
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => router.back()}
          className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-5 group text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back
        </motion.button>

        {/* Hashtag Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-white/10 mb-5"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sphere-500 to-purple-600 flex items-center justify-center shadow-lg">
              <Hash className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">#{tag}</h1>
              <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-sphere-500" />
                  {displayPosts.length * 12}.4K posts
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-purple-400" />
                  {mockUsers.length * 3}.2K participants
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setFollowingTag(!followingTag)}
            className={`mt-4 w-full py-2.5 rounded-xl text-sm font-bold transition-all ${
              followingTag
                ? 'bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-white'
                : 'bg-gradient-to-r from-sphere-600 to-purple-600 text-white hover:from-sphere-500 hover:to-purple-500'
            }`}
          >
            {followingTag ? `Following #${tag}` : `Follow #${tag}`}
          </button>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mb-5">
          {(['top', 'recent', 'people'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setView(tab)}
              className={`px-4 py-2 rounded-full text-xs font-bold capitalize transition-all ${
                view === tab
                  ? 'bg-sphere-600 text-white shadow-md'
                  : 'glass-panel border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        {view === 'people' ? (
          <div className="space-y-3">
            {mockUsers.map((u) => (
              <Link key={u.id} href={`/profile/${u.username}`}>
                <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-white/10 hover:border-sphere-500/40 transition-all flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={u.profile_picture}
                      alt={u.username}
                      className="w-11 h-11 rounded-full object-cover"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          {u.first_name} {u.last_name}
                        </span>
                        {u.is_verified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                      </div>
                      <p className="text-xs text-slate-500">@{u.username}</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-sphere-500">View Profile</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {(view === 'recent' ? [...displayPosts].reverse() : displayPosts).map((post, i) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/10 hover:border-sphere-500/40 transition-all"
              >
                <Link href={`/profile/${post.author.username}`} className="flex items-center gap-3 mb-3">
                  <img
                    src={post.author.profile_picture}
                    alt={post.author.username}
                    className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="font-bold text-sm text-slate-900 dark:text-white">
                        {post.author.first_name} {post.author.last_name}
                      </p>
                      {post.author.is_verified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                    </div>
                    <p className="text-xs text-slate-500">@{post.author.username} &bull; {post.created_at}</p>
                  </div>
                </Link>

                <Link href={`/post/${post.id}`}>
                  <p className="text-slate-700 dark:text-slate-200 text-sm leading-relaxed mb-3 hover:text-sphere-500 transition-colors">
                    {post.content}
                  </p>
                </Link>

                {post.media_url && (
                  <Link href={`/post/${post.id}`}>
                    <div className="rounded-xl overflow-hidden mb-3 border border-slate-200 dark:border-white/10">
                      <img src={post.media_url} alt="" className="w-full object-cover max-h-64" />
                    </div>
                  </Link>
                )}

                <div className="flex items-center gap-5 text-xs text-slate-500 pt-1">
                  <Link href={`/post/${post.id}`} className="flex items-center gap-1.5 hover:text-rose-500 transition-colors">
                    <Heart className="w-4 h-4" /> {post.likes_count}
                  </Link>
                  <Link href={`/post/${post.id}`} className="flex items-center gap-1.5 hover:text-sky-500 transition-colors">
                    <MessageCircle className="w-4 h-4" /> {post.comments_count}
                  </Link>
                  <Link href={`/post/${post.id}`} className="flex items-center gap-1.5 hover:text-amber-500 transition-colors ml-auto">
                    <Bookmark className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Related Hashtags */}
        <div className="mt-6 glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/10">
          <h3 className="text-slate-900 dark:text-white font-bold text-sm mb-3">Related Hashtags</h3>
          <div className="flex flex-wrap gap-2">
            {trendingTags
              .filter((t) => t.toLowerCase() !== tag.toLowerCase())
              .map((t) => (
                <Link key={t} href={`/hashtag/${t}`}>
                  <span className="inline-block px-3 py-1.5 glass-panel border border-slate-200 dark:border-white/10 rounded-full text-xs font-semibold text-sphere-500 dark:text-sphere-400 hover:border-sphere-500/50 hover:bg-sphere-500/10 transition-all cursor-pointer">
                    #{t}
                  </span>
                </Link>
              ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
