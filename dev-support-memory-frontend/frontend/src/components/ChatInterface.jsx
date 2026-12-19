import { useEffect, useRef, useState } from 'react';
import { BrainCircuit, ChevronDown, Loader2, SendHorizontal, Sparkles, User } from 'lucide-react';
import { chatSuggestions } from '../data/mockData';
import { getChatResponse, getErrorMessage } from '../services/api';
import { Card, CardHeader, CopyButton, DemoBadge, MemoryTag, formatDate } from './ui';

function RecalledList({ items }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2.5 rounded-lg border border-memory/30 bg-memory/5">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left"
        aria-expanded={open}
      >
        <MemoryTag>{`Used ${items.length} recalled ${items.length === 1 ? 'experience' : 'experiences'}`}</MemoryTag>
        <ChevronDown size={14} className={`text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul className="space-y-1 border-t border-memory/20 px-3 py-2 text-xs text-muted">
          {items.map((r) => (
            <li key={r.id}>
              <span className="text-ink/85">{r.title}</span> · {formatDate(r.date)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Message({ m }) {
  const isUser = m.role === 'user';
  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${isUser ? 'bg-raised text-muted' : 'bg-brand/15 text-brand'}`}>
        {isUser ? <User size={14} /> : <Sparkles size={14} />}
      </div>
      <div className={`max-w-[85%] ${isUser ? 'text-right' : ''}`}>
        <div
          className={`inline-block whitespace-pre-wrap rounded-xl px-3.5 py-2.5 text-left text-sm leading-relaxed ${
            isUser ? 'bg-brand text-white' : m.failed ? 'border border-bad/30 bg-bad/10' : 'border border-line bg-canvas'
          }`}
        >
          {m.content}
        </div>
        {!isUser && m.recalled?.length > 0 && <RecalledList items={m.recalled} />}
        {!isUser && !m.failed && (
          <div className="mt-1 -ml-2.5">
            <CopyButton text={m.content} label="Copy response" />
          </div>
        )}
      </div>
    </div>
  );
}

export default function ChatInterface({ analysisId, errorTitle }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  const listRef = useRef(null);

  // Keep the newest message in view by scrolling the list only, never the page.
  useEffect(() => {
    const el = listRef.current;
    if (el && (messages.length > 0 || loading)) el.scrollTop = el.scrollHeight;
  }, [messages, loading]);

  const send = async (text) => {
    const content = text.trim();
    if (!content || loading) return;
    const next = [...messages, { role: 'user', content }];
    setMessages(next);
    setInput('');
    setLoading(true);
    try {
      const res = await getChatResponse({
        analysisId,
        message: content,
        history: next.map(({ role, content: c }) => ({ role, content: c })),
      });
      setIsDemo(res.isDemo);
      setMessages((m) => [...m, { role: 'assistant', content: res.data.content, recalled: res.data.recalled ?? [] }]);
    } catch (err) {
      setMessages((m) => [...m, { role: 'assistant', content: getErrorMessage(err), failed: true }]);
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  return (
    <Card>
      <CardHeader
        title="Ask a follow-up"
        subtitle={errorTitle ? `About: ${errorTitle}` : 'Ask about the error above'}
        action={<DemoBadge show={isDemo} />}
      />
      <div ref={listRef} className="max-h-[420px] min-h-[160px] space-y-4 overflow-y-auto p-5" aria-live="polite">
        {messages.length === 0 && (
          <div className="py-4 text-center">
            <BrainCircuit size={22} className="mx-auto mb-2 text-memory" />
            <p className="text-sm text-muted">Replies that use earlier experiences are marked with a memory label.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {chatSuggestions.map((s) => (
                <button key={s} type="button" onClick={() => send(s)} className="btn-ghost py-1.5 text-xs">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <Message key={i} m={m} />
        ))}
        {loading && (
          <div className="flex items-center gap-3 text-sm text-muted" role="status">
            <div className="grid h-7 w-7 place-items-center rounded-full bg-brand/15 text-brand">
              <Loader2 size={14} className="animate-spin" />
            </div>
            Thinking
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-end gap-2 border-t border-line p-3"
      >
        <label htmlFor="chat-input" className="sr-only">
          Message
        </label>
        <textarea
          id="chat-input"
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          className="field max-h-32 min-h-[40px] resize-none"
          placeholder="Ask a follow-up question"
        />
        <button type="submit" className="btn-primary h-10 shrink-0" disabled={loading || !input.trim()} aria-label="Send message">
          <SendHorizontal size={16} />
        </button>
      </form>
    </Card>
  );
}
