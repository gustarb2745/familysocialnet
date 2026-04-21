import { useState } from 'react';
import { Terminal, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';
import { SQL_SCHEMA } from '../lib/supabase';

export default function SetupBanner() {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const hasEnv =
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (hasEnv) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(SQL_SCHEMA);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm">
      <div className="bg-gray-900 text-white rounded-2xl shadow-2xl overflow-hidden">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center gap-3 p-4 hover:bg-gray-800 transition"
        >
          <Terminal className="w-5 h-5 text-yellow-400 flex-shrink-0" />
          <div className="text-left flex-1">
            <p className="text-sm font-semibold">Supabase Setup Required</p>
            <p className="text-xs text-gray-400">Add env vars to connect your database</p>
          </div>
          {expanded ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronUp className="w-4 h-4 text-gray-400" />}
        </button>
        {expanded && (
          <div className="border-t border-gray-700 p-4 space-y-3">
            <div>
              <p className="text-xs font-semibold text-gray-300 mb-1">1. Add to your .env file:</p>
              <pre className="bg-gray-800 rounded-lg p-3 text-xs text-green-400 overflow-x-auto">
{`VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key`}
              </pre>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-300 mb-1">2. Run SQL schema in Supabase editor:</p>
              <button
                onClick={handleCopy}
                className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 rounded-lg px-3 py-2 text-xs text-gray-300 transition"
              >
                {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Copied!' : 'Copy SQL Schema'}
              </button>
            </div>
            <a
              href="https://supabase.com/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg py-2 text-xs font-semibold transition"
            >
              Open Supabase Dashboard →
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
