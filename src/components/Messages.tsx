import { useEffect, useState, useRef } from 'react';
import { Send, Search, ArrowLeft } from 'lucide-react';
import { supabase, Profile, Message } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import Avatar from './Avatar';
import { formatDistanceToNow } from 'date-fns';

export default function Messages() {
  const { user, profile } = useAuth();
  const [members, setMembers] = useState<Profile[]>([]);
  const [selectedMember, setSelectedMember] = useState<Profile | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [search, setSearch] = useState('');
  const [conversations, setConversations] = useState<Record<string, Message>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchMembers = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .neq('id', user?.id);
    if (data) setMembers(data as Profile[]);
  };

  const fetchLastMessages = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('messages')
      .select('*, profiles!messages_sender_id_fkey(*)')
      .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .order('created_at', { ascending: false });

    if (data) {
      const lastByConvo: Record<string, Message> = {};
      (data as Message[]).forEach((m) => {
        const otherId = m.sender_id === user.id ? m.receiver_id : m.sender_id;
        if (!lastByConvo[otherId]) lastByConvo[otherId] = m;
      });
      setConversations(lastByConvo);
    }
  };

  const fetchMessages = async (memberId: string) => {
    if (!user) return;
    const { data } = await supabase
      .from('messages')
      .select('*')
      .or(
        `and(sender_id.eq.${user.id},receiver_id.eq.${memberId}),and(sender_id.eq.${memberId},receiver_id.eq.${user.id})`
      )
      .order('created_at', { ascending: true });
    if (data) setMessages(data as Message[]);

    // Mark as read
    await supabase
      .from('messages')
      .update({ read: true })
      .eq('sender_id', memberId)
      .eq('receiver_id', user.id)
      .eq('read', false);
  };

  useEffect(() => {
    fetchMembers();
    fetchLastMessages();
  }, [user]);

  useEffect(() => {
    if (!selectedMember) return;
    fetchMessages(selectedMember.id);

    const channel = supabase
      .channel(`messages-${selectedMember.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
      }, () => {
        fetchMessages(selectedMember.id);
        fetchLastMessages();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [selectedMember]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !user || !selectedMember) return;
    setSending(true);
    await supabase.from('messages').insert({
      sender_id: user.id,
      receiver_id: selectedMember.id,
      content: newMessage.trim(),
    });
    setNewMessage('');
    setSending(false);
    await fetchMessages(selectedMember.id);
    await fetchLastMessages();
  };

  const filteredMembers = members.filter(m =>
    m.full_name.toLowerCase().includes(search.toLowerCase()) ||
    m.username.toLowerCase().includes(search.toLowerCase())
  );

  // Sort: members with conversations first
  const sortedMembers = [...filteredMembers].sort((a, b) => {
    const aHas = conversations[a.id] ? 1 : 0;
    const bHas = conversations[b.id] ? 1 : 0;
    return bHas - aHas;
  });

  const unreadCount = (memberId: string) => {
    const msg = conversations[memberId];
    if (!msg || msg.sender_id === user?.id || msg.read) return 0;
    return 1;
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden" style={{ height: 'calc(100vh - 140px)', minHeight: '500px' }}>
      <div className="flex h-full">
        {/* Sidebar */}
        <div className={`${selectedMember ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-72 border-r border-gray-100 h-full`}>
          <div className="p-4 border-b border-gray-100">
            <h2 className="font-bold text-gray-900 mb-3">Messages</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search family..."
                className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 rounded-xl border border-gray-100 focus:outline-none focus:ring-2 focus:ring-rose-200"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {sortedMembers.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-sm">
                No family members yet
              </div>
            ) : (
              sortedMembers.map((member) => {
                const lastMsg = conversations[member.id];
                const isSelected = selectedMember?.id === member.id;
                const unreads = unreadCount(member.id);
                return (
                  <button
                    key={member.id}
                    onClick={() => setSelectedMember(member)}
                    className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition text-left ${
                      isSelected ? 'bg-rose-50' : ''
                    }`}
                  >
                    <div className="relative">
                      <Avatar profile={member} size="md" />
                      {unreads > 0 && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full text-white text-xs flex items-center justify-center">
                          {unreads}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold text-gray-900 truncate ${unreads > 0 ? 'text-rose-600' : ''}`}>
                        {member.full_name}
                      </p>
                      {lastMsg ? (
                        <p className="text-xs text-gray-400 truncate">
                          {lastMsg.sender_id === user?.id ? 'You: ' : ''}{lastMsg.content}
                        </p>
                      ) : (
                        <p className="text-xs text-gray-300">Start a conversation</p>
                      )}
                    </div>
                    {lastMsg && (
                      <p className="text-xs text-gray-300 flex-shrink-0">
                        {formatDistanceToNow(new Date(lastMsg.created_at), { addSuffix: false })}
                      </p>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Chat Area */}
        {selectedMember ? (
          <div className="flex-1 flex flex-col h-full">
            {/* Chat Header */}
            <div className="flex items-center gap-3 p-4 border-b border-gray-100">
              <button
                onClick={() => setSelectedMember(null)}
                className="md:hidden p-2 hover:bg-gray-50 rounded-xl"
              >
                <ArrowLeft className="w-5 h-5 text-gray-500" />
              </button>
              <Avatar profile={selectedMember} size="md" />
              <div>
                <p className="font-semibold text-gray-900">{selectedMember.full_name}</p>
                <p className="text-xs text-gray-400">@{selectedMember.username}</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <p className="text-3xl mb-2">💬</p>
                  <p className="text-sm">Say hello to {selectedMember.full_name.split(' ')[0]}!</p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMe = msg.sender_id === user?.id;
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      {!isMe && (
                        <Avatar profile={selectedMember} size="xs" className="mr-2 mt-auto" />
                      )}
                      <div
                        className={`max-w-xs px-4 py-2 rounded-2xl text-sm ${
                          isMe
                            ? 'bg-gradient-to-br from-rose-500 to-pink-500 text-white rounded-br-sm'
                            : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                        }`}
                      >
                        <p>{msg.content}</p>
                        <p className={`text-xs mt-1 ${isMe ? 'text-white/60' : 'text-gray-400'}`}>
                          {formatDistanceToNow(new Date(msg.created_at), { addSuffix: true })}
                        </p>
                      </div>
                      {isMe && (
                        <Avatar profile={profile} size="xs" className="ml-2 mt-auto" />
                      )}
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-gray-100">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder={`Message ${selectedMember.full_name.split(' ')[0]}...`}
                  className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                />
                <button
                  onClick={sendMessage}
                  disabled={sending || !newMessage.trim()}
                  className="bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl px-4 py-2.5 disabled:opacity-40 hover:from-rose-600 hover:to-pink-600 transition"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="hidden md:flex flex-1 items-center justify-center text-gray-400 flex-col gap-3">
            <p className="text-4xl">💌</p>
            <p className="font-medium text-gray-600">Select a family member</p>
            <p className="text-sm">to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
}
