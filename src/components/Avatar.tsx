import { Profile } from '../lib/supabase';

interface AvatarProps {
  profile: Profile | null | undefined;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizes = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-12 h-12 text-lg',
  xl: 'w-16 h-16 text-xl',
};

const colors = [
  'from-rose-400 to-pink-500',
  'from-orange-400 to-amber-500',
  'from-violet-400 to-purple-500',
  'from-sky-400 to-blue-500',
  'from-emerald-400 to-teal-500',
  'from-fuchsia-400 to-pink-500',
];

export default function Avatar({ profile, size = 'md', className = '' }: AvatarProps) {
  const initial = profile?.full_name?.[0]?.toUpperCase() || profile?.username?.[0]?.toUpperCase() || '?';
  const colorIdx = profile ? profile.username.charCodeAt(0) % colors.length : 0;
  const color = colors[colorIdx];

  if (profile?.avatar_url) {
    return (
      <img
        src={profile.avatar_url}
        alt={profile.full_name}
        className={`${sizes[size]} rounded-full object-cover flex-shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizes[size]} rounded-full bg-gradient-to-br ${color} flex items-center justify-center flex-shrink-0 font-semibold text-white ${className}`}
    >
      {initial}
    </div>
  );
}
