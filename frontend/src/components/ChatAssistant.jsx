import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AiService } from '../services/api';

const QUICK_PROMPTS = [
  'Ringkasan omzet hari ini',
  'Cek stok menipis',
  'Menu paling laris'
];

const ChefHatIcon = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M6 10a4 4 0 118-2 4 4 0 014 4v1H6v-1z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M6 11h12v5a2 2 0 01-2 2H8a2 2 0 01-2-2v-5z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 15h.01M12 15h.01M15 15h.01" />
  </svg>
);

const SOURCE_LABELS = {
  gemini: 'Gemini AI',
  'greeting-local': 'Gemini AI',
  'db-fallback': 'DB Lokal',
  'local-fallback': 'Mode Lokal',
  'api-error': 'Error API',
};

export default function ChatAssistant({ aiHealth = null, onAiHealthChange }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatSource, setChatSource] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Halo! Saya Si Ladziz, asisten Dapur Ladziz. Tanyakan omzet, stok, atau rekomendasi menu ya.'
    }
  ]);
  const rootRef = useRef(null);
  const panelRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (event) => {
      const target = event.target;
      const insideTrigger = rootRef.current && rootRef.current.contains(target);
      const insidePanel = panelRef.current && panelRef.current.contains(target);
      if (!insideTrigger && !insidePanel) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open || typeof window === 'undefined') return undefined;
    if (!window.matchMedia('(max-width: 639px)').matches) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  const sendMessage = async (text) => {
    const message = String(text || '').trim();
    if (!message || loading) return;
    const history = messages
      .filter((m) => m.id !== 'welcome' && !m.isError)
      .slice(-6)
      .map(({ role, text: msgText }) => ({ role, text: msgText }));
    const userMessage = { id: `u-${Date.now()}`, role: 'user', text: message };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    try {
      const result = await AiService.askChatbot(message, history);
      const reply = result?.reply || 'Maaf, Si Ladziz belum bisa menjawab saat ini.';
      if (result?.source) setChatSource(result.source);
      if (result?.ai_health) onAiHealthChange?.(result.ai_health);
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', text: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          isError: true,
          text: 'Maaf, terjadi kendala saat menghubungi asisten. Coba lagi sebentar ya.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await sendMessage(input);
  };

  const showSubstitutedBanner = aiHealth?.status === 'OK' && aiHealth?.model_substituted;
  const showErrorBanner = aiHealth && aiHealth.status !== 'OK' && aiHealth.status !== 'UNKNOWN';
  const isActionRequired = aiHealth?.status === 'KEY_ACTION_REQUIRED' || aiHealth?.status === 'MODEL_UNAVAILABLE';

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#830908] hover:bg-[#6c0706] text-white text-xs font-semibold rounded-lg shadow-xs transition duration-150 active:scale-95"
        aria-label="Buka Tanya Si Ladziz"
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <ChefHatIcon className="w-3.5 h-3.5 text-white" />
        <span>Tanya Si Ladziz</span>
        {aiHealth?.action_required && (
          <span
            className="w-2 h-2 rounded-full bg-amber-300 ring-2 ring-[#830908]"
            title="Layanan Gemini memerlukan perhatian Admin"
          />
        )}
      </button>

      {open && typeof document !== 'undefined' && createPortal(
        <div className="pointer-events-none fixed inset-0 z-[60] flex items-end justify-center p-3 font-poppins sm:items-center sm:p-4">
          <div
            className="pointer-events-auto fixed inset-0 bg-black/30 sm:hidden"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Asisten Si Ladziz"
            className="pointer-events-auto relative z-10 flex h-[82dvh] max-h-[82dvh] w-full flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-2xl sm:h-[560px] sm:max-h-[calc(100dvh-6rem)] sm:w-[380px] sm:max-w-[92vw]"
          >
            <div className="shrink-0 bg-[#830908] text-white px-4 py-3 flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <ChefHatIcon className="w-4 h-4 text-white" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="text-sm font-bold leading-tight">Asisten Si Ladziz</p>
                    {chatSource && (
                      <span className="px-1.5 py-0.5 rounded bg-white/20 text-[9px] font-semibold tracking-wide">
                        {chatSource === 'gemini' && aiHealth?.model_substituted
                          ? `Cadangan: ${aiHealth.active_model}`
                          : SOURCE_LABELS[chatSource] || 'Mode Lokal'}
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-white/85 leading-snug mt-0.5">
                    Tanya seputar omzet, stok, &amp; rekomendasi kedai
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white text-base leading-none flex items-center justify-center shrink-0"
                aria-label="Tutup chat"
              >
                ×
              </button>
            </div>

            {showSubstitutedBanner && (
              <div className="shrink-0 break-words px-3 py-2 text-[11px] border-b leading-snug bg-amber-50 border-amber-200 text-amber-900">
                <span className="font-bold">Model Substitusi Aktif: </span>
                Model utama ({aiHealth.primary_model}) tidak merespons, otomatis beralih ke{' '}
                <span className="font-semibold">{aiHealth.active_model}</span>.
              </div>
            )}

            {showErrorBanner && (
              <div
                className={`shrink-0 break-words px-3 py-2 text-[11px] border-b leading-snug ${
                  isActionRequired
                    ? 'bg-red-50 border-red-200 text-red-800'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <span className="font-bold">
                  {isActionRequired ? 'Perlu Perhatian Admin: ' : 'Mode Cadangan Aktif: '}
                </span>
                {aiHealth.last_error?.summary || 'Layanan Gemini sedang tidak tersedia. Chat memakai cadangan lokal.'}
              </div>
            )}

            <div className="shrink-0 p-3 border-b border-gray-100 bg-[#FAF8F5]">
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={loading}
                    onClick={() => sendMessage(prompt)}
                    className="px-2.5 py-1 rounded-full bg-white border border-[#830908]/20 text-[#830908] text-[10px] font-semibold hover:bg-[#830908] hover:text-white disabled:opacity-50 transition"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-3 space-y-2.5 bg-white">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] px-3 py-2 rounded-2xl text-[11px] leading-relaxed whitespace-pre-wrap break-words ${
                      msg.role === 'user'
                        ? 'bg-[#830908] text-white rounded-br-md'
                        : msg.isError
                        ? 'bg-red-50 text-red-700 border border-red-200 rounded-bl-md'
                        : 'bg-gray-100 text-gray-700 rounded-bl-md'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="max-w-[85%] px-3 py-2 rounded-2xl rounded-bl-md bg-gray-100 text-gray-500 text-[11px] flex items-center gap-2 break-words">
                    <span className="inline-flex gap-1">
                      <span className="w-1.5 h-1.5 bg-[#830908]/60 rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 bg-[#830908]/60 rounded-full animate-bounce [animation-delay:120ms]" />
                      <span className="w-1.5 h-1.5 bg-[#830908]/60 rounded-full animate-bounce [animation-delay:240ms]" />
                    </span>
                    <span>Si Ladziz sedang mengetik...</span>
                  </div>
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="shrink-0 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-gray-100 bg-white flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Tanya sesuatu..."
                className="flex-1 min-w-0 px-3 py-2 bg-gray-50 border border-[#C4C4C4] rounded-lg text-xs text-gray-700 focus:outline-none focus:border-[#830908]"
                aria-label="Pesan untuk Si Ladziz"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="px-3 py-2 bg-[#830908] hover:bg-[#6c0706] disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-lg transition shrink-0"
                aria-label="Kirim pesan"
              >
                Kirim
              </button>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}