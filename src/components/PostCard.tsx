import { useState } from 'react';
import { Heart, MessageCircle, Trash2, Send } from 'lucide-react';
import { supabase, Post, Comment } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import Avatar from './Avatar';
import { formatDistanceToNow } from 'date-fns';

interface PostCardProps {
  post: Post;
  onDelete: (id: string) => void;
  onLikeToggle: (postId: string, liked: boolean) => void;
}

export default function PostCard({ post, onDelete, onLikeToggle }: PostCardProps) {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);
  const [postingComment, setPostingComment] = useState(false);

  const fetchComments = async () => {
    setLoadingComments(true);
    const { data } = await supabase
      .from('comments')
      .select('*, profiles(*)')
      .eq('post_id', post.id)
      .order('created_at', { ascending: true });
    if (data) setComments(data as Comment[]);
    setLoadingComments(false);
  };

  const toggleComments = () => {
    if (!showComments) fetchComments();
    setShowComments(!showComments);
  };

  const addComment = async () => {
    if (!commentText.trim() || !user) return;
    setPostingComment(true);
    await supabase.from('comments').insert({
      post_id: post.id,
      user_id: user.id,
      content: commentText.trim(),
    });
    setCommentText('');
    await fetchComments();
    setPostingComment(false);
  };

  const deleteComment = async (commentId: string) => {
    await supabase.from('comments').delete().eq('id', commentId);
    setComments(prev => prev.filter(c => c.id !== commentId));
  };

  const isMyPost = post.user_id === user?.id;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <Avatar profile={post.profiles} size="md" />
          <div>
            <p className="font-semibold text-gray-900 text-sm">{post.profiles?.full_name || 'Family Member'}</p>
            <p className="text-xs text-gray-400">
              @{post.profiles?.username} · {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
            </p>
          </div>
        </div>
        {isMyPost && (
          <button
            onClick={() => onDelete(post.id)}
            className="p-2 rounded-xl hover:bg-red-50 text-gray-300 hover:text-red-400 transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Content */}
      {post.content && (
        <div className="px-4 pb-3">
          <p className="text-gray-800 text-sm leading-relaxed">{post.content}</p>
        </div>
      )}

      {/* Image */}
      {post.image_url && (
        <div className="px-4 pb-3">
          <img
            src={post.image_url}
            alt="post"
            className="w-full rounded-xl object-cover max-h-96"
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-1 px-4 pb-4 border-t border-gray-50 pt-3">
        <button
          onClick={() => onLikeToggle(post.id, !!post.liked_by_me)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition ${
            post.liked_by_me
              ? 'text-rose-500 bg-rose-50'
              : 'text-gray-400 hover:text-rose-400 hover:bg-rose-50'
          }`}
        >
          <Heart className={`w-4 h-4 ${post.liked_by_me ? 'fill-current' : ''}`} />
          <span>{post.likes_count || 0}</span>
        </button>

        <button
          onClick={toggleComments}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition ${
            showComments
              ? 'text-blue-500 bg-blue-50'
              : 'text-gray-400 hover:text-blue-400 hover:bg-blue-50'
          }`}
        >
          <MessageCircle className="w-4 h-4" />
          <span>{post.comments_count || 0}</span>
        </button>
      </div>

      {/* Comments */}
      {showComments && (
        <div className="border-t border-gray-100 px-4 pb-4 pt-3 space-y-3">
          {loadingComments ? (
            <p className="text-xs text-gray-400 text-center py-2">Loading comments...</p>
          ) : comments.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-2">No comments yet. Be the first!</p>
          ) : (
            <div className="space-y-3">
              {comments.map((c) => (
                <div key={c.id} className="flex items-start gap-2">
                  <Avatar profile={c.profiles} size="xs" />
                  <div className="flex-1 bg-gray-50 rounded-xl px-3 py-2">
                    <p className="text-xs font-semibold text-gray-700">{c.profiles?.full_name}</p>
                    <p className="text-xs text-gray-600 mt-0.5">{c.content}</p>
                  </div>
                  {c.user_id === user?.id && (
                    <button
                      onClick={() => deleteComment(c.id)}
                      className="text-gray-300 hover:text-red-400 mt-1 transition"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Add Comment */}
          <div className="flex gap-2 pt-1">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addComment()}
              placeholder="Write a comment..."
              className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-rose-200"
            />
            <button
              onClick={addComment}
              disabled={postingComment || !commentText.trim()}
              className="bg-rose-500 text-white rounded-xl px-3 py-2 disabled:opacity-40 hover:bg-rose-600 transition"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
