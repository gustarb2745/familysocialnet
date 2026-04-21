import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AuthPage from './components/AuthPage';
import Feed from './components/Feed';
import Messages from './components/Messages';
import ProfilePage from './components/ProfilePage';
import FamilyMembers from './components/FamilyMembers';
import Navbar from './components/Navbar';
import DemoMode from './components/DemoMode';
import SetupBanner from './components/SetupBanner';
import { Profile } from './lib/supabase';
import { supabase } from './lib/supabase';

type Tab = 'feed' | 'family' | 'messages' | 'profile';

function AppInner() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('feed');
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [showDemo, setShowDemo] = useState(false);

  const hasSupabase = !!(
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
  );

  useEffect(() => {
    if (!hasSupabase) {
      setShowDemo(true);
    }
  }, [hasSupabase]);

  useEffect(() => {
    if (!user) return;
    const fetchUnread = async () => {
      const { count } = await supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('receiver_id', user.id)
        .eq('read', false);
      setUnreadMessages(count || 0);
    };
    fetchUnread();
    const channel = supabase
      .channel('unread-messages')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, fetchUnread)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const handleMessageMember = (member: Profile) => {
    setActiveTab('messages');
    // Small delay to ensure Messages component is mounted
    setTimeout(() => {
      const event = new CustomEvent('openChat', { detail: member });
      window.dispatchEvent(event);
    }, 100);
  };

  if (showDemo && !hasSupabase) {
    return <DemoMode onDismiss={() => setShowDemo(false)} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 bg-gradient-to-br from-rose-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto animate-pulse shadow-lg">
            <span className="text-white text-xl">💕</span>
          </div>
          <p className="text-gray-500 text-sm font-medium">Loading FamilyNest...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <AuthPage />
        <SetupBanner />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        unreadMessages={unreadMessages}
      />

      <main className="max-w-2xl mx-auto px-4 pt-20 pb-24">
        {activeTab === 'feed' && <Feed />}
        {activeTab === 'family' && <FamilyMembers onMessage={handleMessageMember} />}
        {activeTab === 'messages' && <Messages />}
        {activeTab === 'profile' && <ProfilePage />}
      </main>

      <SetupBanner />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
