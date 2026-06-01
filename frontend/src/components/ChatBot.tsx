import { useState, useRef, useEffect } from 'react';
import axios from 'axios';

interface Message { role: 'user' | 'ai'; text: string; }

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', text: 'Hi! Describe your emergency and I will help triage it and guide you.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function send() {
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    setLoading(true);
    setMessages(m => [...m, { role: 'user', text: userMsg }]);

    try {
      const res = await axios.post(`${API}/api/ai/triage`, { message: userMsg });
      setMessages(m => [...m, { role: 'ai', text: res.data.response }]);
    } catch {
      setMessages(m => [...m, { role: 'ai', text: 'Error reaching AI. Call 112 directly.' }]);
    } finally {
      setLoading(false);
    }
  }

  // CLOSED STATE BUTTON
  if (!open) return (
    <button
      onClick={() => setOpen(true)}
      className='fixed top-20 left-4 z-[1000] w-14 h-14 bg-indigo-600
        text-white rounded-full shadow-2xl text-2xl flex items-center justify-center
        hover:bg-indigo-700 active:scale-95 transition-all'>
      🤖
    </button>
  );

  return (
    <div
      className='fixed top-20 left-4 z-[1000] w-80 bg-white rounded-3xl
        shadow-2xl flex flex-col overflow-hidden border border-gray-100'
      style={{ height: 420 }}
    >

      {/* Header */}
      <div className='bg-indigo-600 px-4 py-3 flex justify-between items-center'>
        <div>
          <p className='text-white font-bold text-sm'>AI Triage Assistant</p>
          <p className='text-indigo-200 text-xs'>Powered by Groq</p>
        </div>
        <button
          onClick={() => setOpen(false)}
          className='text-white text-xl leading-none'>
          ✕
        </button>
      </div>

      {/* Messages */}
      <div className='flex-1 overflow-y-auto p-3 space-y-2 bg-gray-50'>
        {messages.map((m, i) => (
          <div
            key={i}
            className={`p-3 rounded-2xl text-sm max-w-[88%] whitespace-pre-line
              ${m.role === 'user'
                ? 'bg-indigo-600 text-white ml-auto rounded-br-sm'
                : 'bg-white text-gray-800 shadow-sm rounded-bl-sm'}`}>
            {m.text}
          </div>
        ))}

        {loading && (
          <div className='bg-white rounded-2xl p-3 text-sm text-gray-400 shadow-sm animate-pulse'>
            Analyzing...
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className='p-3 border-t bg-white flex gap-2'>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder='Describe emergency...'
          className='flex-1 border rounded-xl px-3 py-2 text-sm outline-none focus:border-indigo-400'
        />

        <button
          onClick={send}
          disabled={loading}
          className='bg-indigo-600 text-white px-4 rounded-xl text-sm font-bold disabled:opacity-60'>
          Send
        </button>
      </div>
    </div>
  );
}