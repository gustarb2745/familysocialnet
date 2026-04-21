import { useEffect, useState, useRef } from 'react';
import { Image, Send, X } from 'lucide-react';
import { supabase, Post } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import PostCard from './PostCard';
import StoriesBar from './StoriesBar';
import Avatar from './Avatar';

export default function Feed() {
  const { user, profile } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showImageInput, setShowImageInput] = useState(false);
  const [posting, setPosting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const fetchPosts = async () => {
    if (!user) return;
    const { data: postsData } = await supabase
      .from('posts')
      .select('*, profiles(*)')
      .order('created_at', { ascending: false })
      .limit(50);

    if (!postsData) { setLoading(false); return; }

    // Fetch likes
    const { data: likesData } = await supabase
      .from('likes')
      .select('post_id, user_id');

    const likeMap: Record<string, { count: number; likedByMe: boolean }> = {};
    (likesData || []).forEach((l) => {
      if (!likeMap[l.post_id]) likeMap[l.post_id] = { count: 0, likedByMe: false };
      likeMap[l.post_id].count++;
      if (l.user_id === user.id) likeMap[l.post_id].likedByMe = true;
    });

    // Fetch comment counts
    const { data: commentsData } = await supabase
      .from('comments')
      .select('post_id');

    const commentCount: Record<string, number> = {};
    (commentsData || []).forEach((c) => {
      commentCount[c.post_id] = (commentCount[c.post_id] || 0) + 1;
    });

    const enriched = postsData.map((p) => ({
      ...p,
      likes_count: likeMap[p.id]?.count || 0,
      liked_by_me: likeMap[p.id]?.likedByMe || false,
      comments_count: commentCount[p.id] || 0,
    }));

    setPosts(enriched as Post[]);
    setLoading(false);
  };

  useEffect(() => {
    fetchPosts();
    const channel = supabase
      .channel('posts-feed')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, fetchPosts)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'likes' }, fetchPosts)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const createPost = async () => {
    if (!content.trim() || !user) return;
    setPosting(true);
    await supabase.from('posts').insert({
      user_id: user.id,
      content: content.trim(),
      image_url: imageUrl.trim() || null,
    });
    setContent('');
    setImageUrl('');
    setShowImageInput(false);
    setPosting(false);
    fetchPosts();
  };

  const deletePost = async (postId: string) => {
    await supabase.from('posts').delete().eq('id', postId);
    setPosts(prev => prev.filter(p => p.id !== postId));
  };

  const toggleLike = async (postId: string, liked: boolean) => {
    if (!user) return;
    if (liked) {
      await supabase.from('likes').delete().match({ post_id: postId, user_id: user.id });
    } else {
      await supabase.from('likes').insert({ post_id: postId, user_id: user.id });
    }
    setPosts(prev =>
      prev.map(p =>
        p.id === postId
          ? {
              ...p,
              liked_by_me: !liked,
              likes_count: (p.likes_count || 0) + (liked ? -1 : 1),
            }
          : p
      )
    );
  };

  return (
    <div className="space-y-4">
      {/* Stories */}
      <StoriesBar />

      {/* Create Post */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
        <div className="flex gap-3 items-start">
          <Avatar profile={profile} size="md" />
          <div className="flex-1">
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`What's on your mind, ${profile?.full_name?.split(' ')[0] || 'family'}? 💕`}
              rows={2}
              className="w-full resize-none text-sm text-gray-800 placeholder-gray-400 focus:outline-none"
            />
            {showImageInput && (
              <div className="flex items-center gap-2 mt-2">
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Paste image URL here..."
                  className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                />
                <button onClick={() => { setShowImageInput(false); setImageUrl(''); }}>
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            )}
            {imageUrl && (
              <img
                src={imageUrl}
                alt="preview"
                className="mt-2 w-full h-40 object-cover rounded-xl"
                onError={(e) => (e.currentTarget.style.display = 'none')}
              />
            )}
          </div>
        </div>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
          <button
            onClick={() => setShowImageInput(!showImageInput)}
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-rose-400 transition px-3 py-1.5 rounded-xl hover:bg-rose-50"
          >
            <Image className="w-4 h-4" />
            Photo
          </button>
          <button
            onClick={createPost}
            disabled={posting || !content.trim()}
            className="flex items-center gap-2 bg-gradient-to-r from-rose-500 to-pink-500 text-white px-5 py-2 rounded-xl text-sm font-semibold disabled:opacity-50 hover:from-rose-600 hover:to-pink-600 transition shadow-sm"
          >
            <Send className="w-3.5 h-3.5" />
            {posting ? 'Posting...' : 'Share'}
          </button>
        </div>
      </div>

      {/* Posts */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 animate-pulse">
              <div className="flex gap-3 items-center mb-3">
                <div className="w-10 h-10 bg-gray-100 rounded-full" />
                <div className="space-y-2">
                  <div className="h-3 bg-gray-100 rounded w-32" />
                  <div className="h-2 bg-gray-100 rounded w-20" />
                </div>
              </div>
              <div className="h-4 bg-gray-100 rounded mb-2" />
              <div className="h-4 bg-gray-100 rounded w-3/4" />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🏡</p>
          <p className="font-medium text-gray-600">No posts yet!</p>
          <p className="text-sm mt-1">Be the first to share a family moment.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onDelete={deletePost}
              onLikeToggle={toggleLike}
            />
          ))}
        </div>
      )}
    </div>
  );
}
