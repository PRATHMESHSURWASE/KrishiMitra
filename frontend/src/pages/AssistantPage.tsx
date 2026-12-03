import React, { useEffect, useState } from 'react';
import { MessageSquareText, Mic, MicOff, Volume2, Send, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LANGUAGES } from '../i18n/translations';
import { Card, DataBadge, ErrorAlert } from '../components/Common';

export function AssistantPage() {
  const { language } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/assistant/history')
      .then((res) => setMessages(res.data.data || []))
      .catch(() => {});
  }, []);

  const currentLangInfo = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = currentLangInfo.speechLocale;
    window.speechSynthesis.speak(utter);
  };

  const toggleVoiceInput = () => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setError('Voice input is not supported in this browser. Please type your question.');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = currentLangInfo.speechLocale;
    rec.interimResults = false;
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.onresult = (ev: any) => {
      const transcript = ev.results?.[0]?.[0]?.transcript || '';
      if (transcript) setInput(transcript);
    };
    rec.start();
  };

  const sendMessage = async (textToSend?: string) => {
    const q = (textToSend ?? input).trim();
    if (!q) return;
    setError('');
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: q, language }]);
    setLoading(true);
    try {
      const resp = await api.post('/assistant/chat', { message: q, language });
      const data = resp.data.data;
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
          language: data.language,
          sourceMode: data.sourceMode,
        },
      ]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = async () => {
    await api.delete('/assistant/history').catch(() => {});
    setMessages([]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">KrishiMitra AI Assistant</h1>
          <p className="text-sm text-gray-600">
            Responding in <strong>{currentLangInfo.native}</strong>. Ask in simple words or use voice input.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DataBadge mode="ai" label={`Language: ${currentLangInfo.native}`} />
          {messages.length > 0 && (
            <button
              type="button"
              onClick={clearChat}
              className="p-2 rounded-xl border border-gray-200 text-gray-500 hover:text-rose-700"
              title="Clear conversation"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {error && <ErrorAlert message={error} />}

      {/* Quick Starter Questions */}
      <div className="flex flex-wrap gap-2">
        {[
          'Where should I sell 100 quintals of onion for best profit?',
          'How do I read my Soil Health Card NPK values?',
          'When should I avoid spraying pesticide?',
          'What is PM-KISAN & PMFBY crop insurance?',
        ].map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendMessage(q)}
            className="text-xs px-3 py-1.5 rounded-full bg-white border border-forest-200 text-forest-800 hover:bg-forest-50 font-medium"
          >
            {q}
          </button>
        ))}
      </div>

      <Card className="flex flex-col h-[520px]">
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-500">
              <MessageSquareText className="w-10 h-10 text-forest-700 mb-2" />
              <p className="font-semibold text-gray-800">Ask anything about crops, soil, weather, or mandi profits</p>
              <p className="text-xs max-w-md mt-1">
                Switch the language dropdown in the top bar anytime to speak or read replies in Hindi, Marathi, Gujarati, Punjabi, Bengali, Tamil, Telugu, Kannada, or Malayalam.
              </p>
            </div>
          ) : (
            messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line ${
                    m.role === 'user'
                      ? 'bg-forest-700 text-white'
                      : 'bg-cream-100 border border-forest-100 text-gray-800'
                  }`}
                >
                  {m.content}
                  {m.role === 'assistant' && (
                    <div className="mt-2 flex items-center justify-between gap-3 pt-1.5 border-t border-forest-100/80">
                      <span className="text-[10px] text-gray-400">{m.sourceMode || 'AI Advisory'}</span>
                      <button
                        type="button"
                        onClick={() => speakText(m.content)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-forest-700 hover:underline"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Listen
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
          {loading && <p className="text-xs text-gray-500 italic">KrishiMitra AI is thinking...</p>}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="pt-3 mt-3 border-t border-gray-100 flex items-center gap-2"
        >
          <button
            type="button"
            onClick={toggleVoiceInput}
            className={`p-3 rounded-xl border transition ${
              listening
                ? 'bg-rose-100 border-rose-300 text-rose-700'
                : 'bg-forest-50 border-forest-200 text-forest-800 hover:bg-forest-100'
            }`}
            title="Voice input"
          >
            {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask in ${currentLangInfo.native}...`}
            className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-sm focus:border-forest-500 outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-5 py-3 rounded-xl bg-forest-700 text-white font-semibold hover:bg-forest-800 disabled:opacity-50 inline-flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </Card>
    </div>
  );
}
