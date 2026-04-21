import { useState } from 'react';
import { Camera, Edit3, LogOut, Save, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Avatar from './Avatar';

export default function ProfilePage() {
  const { profile, updateProfile, signOut } = useAuth();
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const startEdit = () => {
    setFullName(profile?.full_name || '');
    setBio(profile?.bio || '');
    setAvatarUrl(profile?.avatar_url || '');
    setEditing(true);
    setError('');
    setSuccess('');
  };

  const saveProfile = async () => {
    if (!fullName.trim()) { setError('Full name is required.'); return; }
    setSaving(true);
    const { error } = await updateProfile({
      full_name: fullName.trim(),
      bio: bio.trim() || null,
      avatar_url: avatarUrl.trim() || null,
    });
    if (error) setError(error);
    else {
      setSuccess('Profile updated!');
      setEditing(false);
    }
    setSaving(false);
  };

  return (
    <div className="max-w-lg mx-auto space-y-4">
      {/* Profile Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Banner */}
        <div className="h-28 bg-gradient-to-br from-rose-400 via-pink-400 to-orange-300" />

        <div className="px-6 pb-6">
          <div className="flex items-end justify-between -mt-12 mb-4">
            <div className="relative">
              <Avatar profile={profile} size="xl" className="border-4 border-white shadow-md" />
              {editing && (
                <label className="absolute bottom-0 right-0 bg-rose-500 text-white rounded-full p-1 cursor-pointer shadow">
                  <Camera className="w-3 h-3" />
                </label>
              )}
            </div>
            <div className="flex gap-2 pb-1">
              {!editing ? (
                <button
                  onClick={startEdit}
                  className="flex items-center gap-2 border border-gray-200 rounded-xl px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
                >
                  <Edit3 className="w-4 h-4" />
                  Edit
                </button>
              ) : (
                <>
                  <button
                    onClick={() => setEditing(false)}
                    className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-500 hover:bg-gray-50 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <button
                    onClick={saveProfile}
                    disabled={saving}
                    className="flex items-center gap-2 bg-rose-500 text-white rounded-xl px-4 py-2 text-sm font-semibold hover:bg-rose-600 transition disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? 'Saving...' : 'Save'}
                  </button>
                </>
              )}
            </div>
          </div>

          {editing ? (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Avatar URL</label>
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Bio</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  placeholder="Tell your family about yourself..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200 resize-none"
                />
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              {success && <p className="text-sm text-green-500">{success}</p>}
            </div>
          ) : (
            <div>
              <h2 className="text-xl font-bold text-gray-900">{profile?.full_name}</h2>
              <p className="text-sm text-gray-400 mb-2">@{profile?.username}</p>
              {profile?.bio && (
                <p className="text-sm text-gray-600 leading-relaxed">{profile.bio}</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Account Info */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Account Information</h3>
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Username</span>
            <span className="font-medium text-gray-800">@{profile?.username}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Member since</span>
            <span className="font-medium text-gray-800">
              {profile?.created_at
                ? new Date(profile.created_at).toLocaleDateString('en-US', {
                    month: 'long',
                    year: 'numeric',
                  })
                : '—'}
            </span>
          </div>
        </div>
      </div>

      {/* Sign Out */}
      <button
        onClick={signOut}
        className="w-full flex items-center justify-center gap-2 border border-red-100 bg-red-50 text-red-500 rounded-2xl py-3 text-sm font-semibold hover:bg-red-100 transition"
      >
        <LogOut className="w-4 h-4" />
        Sign Out
      </button>
    </div>
  );
}
