import { useEffect, useState } from 'react';
import { Plus, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase, Story } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import Avatar from './Avatar';
import { formatDistanceToNow } from 'date-fns';

export default function StoriesBar() {
  const { user } = useAuth();
  const [stories, setStories] = useState<Story[]>([]);
  const [viewingStory, setViewingStory] = useState<Story | null>(null);
  const [storyIndex, setStoryIndex] = useState(0);
  const [showAddStory, setShowAddStory] = useState(false);
  const [newStoryUrl, setNewStoryUrl] = useState('');
  const [newStoryCaption, setNewStoryCaption] = useState('');
  const [adding, setAdding] = useState(false);

  const fetchStories = async () => {
    const { data } = await supabase
      .from('stories')
      .select('*, profiles(*)')
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false });
    if (data) setStories(data as Story[]);
  };

  useEffect(() => {
    fetchStories();
    const channel = supabase
      .channel('stories')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'stories' }, fetchStories)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const addStory = async () => {
    if (!newStoryUrl.trim() || !user) return;
    setAdding(true);
    await supabase.from('stories').insert({
      user_id: user.id,
      image_url: newStoryUrl,
      caption: newStoryCaption || null,
    });
    setNewStoryUrl('');
    setNewStoryCaption('');
    setShowAddStory(false);
    setAdding(false);
    fetchStories();
  };

  const groupedByUser = stories.reduce<Record<string, Story[]>>((acc, s) => {
    const key = s.user_id;
    if (!acc[key]) acc[key] = [];
    acc[key].push(s);
    return acc;
  }, {});

  const userGroups = Object.values(groupedByUser);

  const openStoryGroup = (groupStories: Story[]) => {
    setViewingStory(groupStories[0]);
    setStoryIndex(0);
  };

  const currentGroup = viewingStory
    ? groupedByUser[viewingStory.user_id] || []
    : [];

  const goNext = () => {
    if (storyIndex < currentGroup.length - 1) {
      setStoryIndex(storyIndex + 1);
      setViewingStory(currentGroup[storyIndex + 1]);
    } else {
      setViewingStory(null);
    }
  };

  const goPrev = () => {
    if (storyIndex > 0) {
      setStoryIndex(storyIndex - 1);
      setViewingStory(currentGroup[storyIndex - 1]);
    }
  };

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
        <div className="flex gap-4 overflow-x-auto pb-1 scrollbar-hide">
          {/* Add Story */}
          <button
            onClick={() => setShowAddStory(true)}
            className="flex flex-col items-center gap-2 flex-shrink-0 group"
          >
            <div className="w-16 h-16 rounded-full border-2 border-dashed border-rose-300 flex items-center justify-center bg-rose-50 group-hover:bg-rose-100 transition">
              <Plus className="w-6 h-6 text-rose-400" />
            </div>
            <span className="text-xs text-gray-500 font-medium">Your Story</span>
          </button>

          {/* Story Groups */}
          {userGroups.map((group) => {
            const first = group[0];
            const isMe = first.user_id === user?.id;
            return (
              <button
                key={first.user_id}
                onClick={() => openStoryGroup(group)}
                className="flex flex-col items-center gap-2 flex-shrink-0 group"
              >
                <div className="relative">
                  <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-br from-rose-400 via-pink-400 to-orange-400">
                    <div className="w-full h-full rounded-full overflow-hidden border-2 border-white">
                      <img src={first.image_url} alt="story" className="w-full h-full object-cover" />
                    </div>
                  </div>
                  {group.length > 1 && (
                    <div className="absolute -bottom-1 -right-1 bg-rose-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                      {group.length}
                    </div>
                  )}
                </div>
                <span className="text-xs text-gray-500 font-medium truncate max-w-[64px]">
                  {isMe ? 'You' : first.profiles?.full_name?.split(' ')[0] || 'Family'}
                </span>
              </button>
            );
          })}

          {userGroups.length === 0 && (
            <div className="flex items-center text-sm text-gray-400 pl-2">
              No stories yet — be the first to share!
            </div>
          )}
        </div>
      </div>

      {/* Story Viewer */}
      {viewingStory && (
        <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
          <div className="relative w-full max-w-sm h-full max-h-screen">
            <img
              src={viewingStory.image_url}
              alt="story"
              className="w-full h-full object-contain"
            />

            {/* Progress bars */}
            <div className="absolute top-4 left-4 right-4 flex gap-1">
              {currentGroup.map((_, i) => (
                <div key={i} className="flex-1 h-0.5 rounded-full bg-white/30">
                  <div
                    className={`h-full rounded-full bg-white transition-all ${
                      i < storyIndex ? 'w-full' : i === storyIndex ? 'w-full' : 'w-0'
                    }`}
                  />
                </div>
              ))}
            </div>

            {/* Header */}
            <div className="absolute top-8 left-4 right-4 flex items-center gap-3">
              <Avatar profile={viewingStory.profiles} size="sm" />
              <div>
                <p className="text-white font-semibold text-sm">
                  {viewingStory.profiles?.full_name}
                </p>
                <p className="text-white/70 text-xs">
                  {formatDistanceToNow(new Date(viewingStory.created_at), { addSuffix: true })}
                </p>
              </div>
              <button
                onClick={() => setViewingStory(null)}
                className="ml-auto text-white hover:text-white/70"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Caption */}
            {viewingStory.caption && (
              <div className="absolute bottom-8 left-4 right-4 bg-black/40 rounded-xl p-3">
                <p className="text-white text-sm">{viewingStory.caption}</p>
              </div>
            )}

            {/* Nav buttons */}
            {storyIndex > 0 && (
              <button
                onClick={goPrev}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/50 rounded-full p-2 text-white"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}
            <button
              onClick={goNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/50 rounded-full p-2 text-white"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}

      {/* Add Story Modal */}
      {showAddStory && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900">Add Story</h3>
              <button onClick={() => setShowAddStory(false)}>
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                <input
                  type="url"
                  value={newStoryUrl}
                  onChange={(e) => setNewStoryUrl(e.target.value)}
                  placeholder="https://example.com/photo.jpg"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Caption (optional)</label>
                <input
                  type="text"
                  value={newStoryCaption}
                  onChange={(e) => setNewStoryCaption(e.target.value)}
                  placeholder="What's happening?"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
              </div>
              {newStoryUrl && (
                <img
                  src={newStoryUrl}
                  alt="preview"
                  className="w-full h-40 object-cover rounded-xl"
                  onError={(e) => (e.currentTarget.style.display = 'none')}
                />
              )}
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowAddStory(false)}
                  className="flex-1 border border-gray-200 rounded-xl py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={addStory}
                  disabled={adding || !newStoryUrl.trim()}
                  className="flex-1 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60"
                >
                  {adding ? 'Sharing...' : 'Share Story'}
                </button>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-3 text-center">
              Stories expire after 24 hours
            </p>
            <p className="text-xs text-gray-400 mt-1 text-center">
              Tip: Use image URLs from Unsplash, Imgur, etc.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
