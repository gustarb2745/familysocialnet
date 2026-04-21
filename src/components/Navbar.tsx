import { Heart, Home, Users, MessageCircle, User, Bell } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Avatar from './Avatar';

type Tab = 'feed' | 'family' | 'messages' | 'profile';

interface NavbarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  unreadMessages: number;
}

export default function Navbar({ activeTab, onTabChange, unreadMessages }: NavbarProps) {
  const { profile } = useAuth();

  const tabs: { id: Tab; icon: React.ComponentType<{ className?: string }>; label: string }[] = [
    { id: 'feed', icon: Home, label: 'Home' },
    { id: 'family', icon: Users, label: 'Family' },
    { id: 'messages', icon: MessageCircle, label: 'Messages' },
    { id: 'profile', icon: User, label: 'Profile' },
  ];

  return (
    <>
      {/* Top Bar */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-white/90 backdrop-blur border-b border-gray-100">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-pink-500 rounded-xl flex items-center justify-center shadow-sm">
              <Heart className="w-4 h-4 text-white" fill="white" />
            </div>
            <span className="text-rose-600 font-bold text-lg">FamilyNest</span>
          </div>

          <div className="flex items-center gap-2">
            <button className="w-8 h-8 rounded-xl hover:bg-gray-100 flex items-center justify-center text-gray-400 transition relative">
              <Bell className="w-4 h-4" />
            </button>
            <button onClick={() => onTabChange('profile')}>
              <Avatar profile={profile} size="sm" />
            </button>
          </div>
        </div>
      </header>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur border-t border-gray-100 safe-area-bottom">
        <div className="max-w-2xl mx-auto px-4">
          <div className="flex">
            {tabs.map(({ id, icon: Icon, label }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => onTabChange(id)}
                  className={`flex-1 flex flex-col items-center gap-1 py-3 transition-all relative ${
                    isActive ? 'text-rose-500' : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  <div className="relative">
                    <Icon className={`w-5 h-5 ${isActive ? 'scale-110' : ''} transition-transform`} />
                    {id === 'messages' && unreadMessages > 0 && (
                      <div className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-rose-500 rounded-full text-white text-xs flex items-center justify-center font-bold">
                        {unreadMessages > 9 ? '9+' : unreadMessages}
                      </div>
                    )}
                  </div>
                  <span className={`text-xs font-medium ${isActive ? 'text-rose-500' : ''}`}>{label}</span>
                  {isActive && (
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-rose-500 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </>
  );
}
