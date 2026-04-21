import { useState } from 'react';
import { Heart, BookOpen, Users, MessageCircle, ChevronRight, Copy, Check } from 'lucide-react';
import { SQL_SCHEMA } from '../lib/supabase';

interface DemoModeProps {
  onDismiss: () => void;
}

export default function DemoMode({ onDismiss }: DemoModeProps) {
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState<'setup' | 'preview'>('preview');

  const handleCopy = () => {
    navigator.clipboard.writeText(SQL_SCHEMA);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50 flex flex-col items-center justify-center p-6">
      <div className="max-w-lg w-full space-y-6">
        {/* Hero */}
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-rose-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-rose-200">
            <Heart className="w-9 h-9 text-white" fill="white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">FamilyNest</h1>
          <p className="text-gray-500 mt-2">A private social network for your family</p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: BookOpen, label: 'Stories', desc: '24-hour family stories', color: 'from-rose-400 to-pink-400' },
            { icon: Users, label: 'Posts & Feed', desc: 'Share family moments', color: 'from-orange-400 to-amber-400' },
            { icon: MessageCircle, label: 'Direct Messages', desc: 'Private conversations', color: 'from-violet-400 to-purple-400' },
            { icon: Heart, label: 'Family Members', desc: 'Connect with everyone', color: 'from-sky-400 to-blue-400' },
          ].map(({ icon: Icon, label, desc, color }) => (
            <div key={label} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <div className={`w-9 h-9 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center mb-3`}>
                <Icon className="w-4 h-4 text-white" />
              </div>
              <p className="font-semibold text-gray-800 text-sm">{label}</p>
              <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
            </div>
          ))}
        </div>

        {/* Setup Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex border-b border-gray-100">
            {(['preview', 'setup'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-3 text-sm font-medium transition ${
                  tab === t ? 'text-rose-500 border-b-2 border-rose-500' : 'text-gray-400'
                }`}
              >
                {t === 'preview' ? '🚀 Quick Start' : '🛠️ Setup Guide'}
              </button>
            ))}
          </div>

          <div className="p-5">
            {tab === 'preview' ? (
              <div className="space-y-3">
                <p className="text-sm text-gray-600">
                  To connect FamilyNest to your Supabase database, you need:
                </p>
                <div className="space-y-2">
                  {[
                    'A free Supabase account at supabase.com',
                    'Your Project URL & anon key from Settings → API',
                    'Run the database schema (copy below)',
                  ].map((step, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-5 h-5 bg-rose-100 text-rose-500 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                        {i + 1}
                      </div>
                      <p className="text-sm text-gray-600">{step}</p>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setTab('setup')}
                  className="flex items-center gap-2 text-sm text-rose-500 font-medium mt-2"
                >
                  View full setup guide <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-2">1. Add environment variables to .env file:</p>
                  <pre className="bg-gray-900 text-green-400 rounded-xl p-3 text-xs overflow-x-auto">
{`VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key`}
                  </pre>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-2">2. Run this SQL in your Supabase editor:</p>
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-2 w-full bg-gray-900 hover:bg-gray-800 text-white rounded-xl px-4 py-2.5 text-sm transition"
                  >
                    {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'SQL Copied!' : 'Copy Database Schema SQL'}
                  </button>
                </div>
                <a
                  href="https://supabase.com/dashboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl py-2.5 text-sm font-semibold transition"
                >
                  Open Supabase Dashboard →
                </a>
              </div>
            )}
          </div>
        </div>

        <button
          onClick={onDismiss}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-2xl py-3.5 font-bold shadow-lg shadow-rose-200 hover:from-rose-600 hover:to-pink-600 transition"
        >
          Continue to App →
        </button>
        <p className="text-center text-xs text-gray-400">
          You can still explore the UI without Supabase credentials
        </p>
      </div>
    </div>
  );
}
