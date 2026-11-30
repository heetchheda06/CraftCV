import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Check,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  User,
} from 'lucide-react';
import { COPY } from '../../content/copy';
import {
  generateChatbotReply,
  type ChatAction,
  type ChatMessage,
} from '../../features/ai/resumeChatbot';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { SectionKey } from '../../types/resume';
import { Drawer } from '../ui';

interface AiAnalyzerPanelProps {
  open: boolean;
  onClose: () => void;
}

const VALID_SECTIONS = new Set<SectionKey>([
  'personalInfo',
  'summary',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'awards',
  'languages',
  'volunteering',
  'publications',
  'references',
  'hobbies',
  'customSections',
]);

const STARTER_PROMPTS = [
  'Review my resume & ATS score',
  'Write a summary for my resume',
  'Improve my work bullet points',
  'What skills should I add?',
];

function createWelcomeMessage(): ChatMessage {
  return {
    id: 'welcome',
    role: 'assistant',
    text: "Hi! I'm your CraftCV writing assistant. Ask me anything about your resume — wording, summary, bullet points, skills, or ATS score.",
    timestamp: new Date().toISOString(),
  };
}

export function AiAnalyzerPanel({ open, onClose }: AiAnalyzerPanelProps) {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const setActiveStep = useResumeStore((s) => s.setActiveStep);

  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage()]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [appliedActionKeys, setAppliedActionKeys] = useState<Set<string>>(new Set());
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking, open]);

  const sendQuery = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || thinking) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now().toString(36)}`,
      role: 'user',
      text,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setThinking(true);

    try {
      const reply = await generateChatbotReply(text, nextHistory, activeResume);
      setMessages((prev) => [...prev, reply]);
    } finally {
      setThinking(false);
    }
  };

  const handleAction = (msgId: string, idx: number, action: ChatAction) => {
    const key = `${msgId}-${idx}`;
    if (action.type === 'apply-summary') {
      updateSectionData('summary', action.payload);
      setAppliedActionKeys((prev) => new Set(prev).add(key));
      return;
    }

    if (action.type === 'add-skill') {
      const skill = action.payload;
      const currentSkills = activeResume.data.skills;
      const alreadyExists = currentSkills.some((g) =>
        g.items.some((i) => i.toLowerCase() === skill.toLowerCase())
      );
      if (!alreadyExists) {
        if (currentSkills.length === 0) {
          updateSectionData('skills', [
            { id: `sk-${Date.now().toString(36)}`, category: 'Core Skills', items: [skill] },
          ]);
        } else {
          updateSectionData(
            'skills',
            currentSkills.map((grp, i) =>
              i === 0 ? { ...grp, items: [...grp.items, skill] } : grp
            )
          );
        }
      }
      setAppliedActionKeys((prev) => new Set(prev).add(key));
      return;
    }

    if (action.type === 'jump-section') {
      const target = VALID_SECTIONS.has(action.payload as SectionKey)
        ? (action.payload as SectionKey)
        : 'experience';
      setActiveStep(target);
      onClose();
    }
  };

  const handleResetChat = () => {
    setMessages([createWelcomeMessage()]);
    setAppliedActionKeys(new Set());
    setInput('');
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={COPY.aiCoach.title}
      subtitle="Ask any question about your resume and get instant help."
      widthClass="w-full max-w-[440px]"
    >
      <div className="flex h-[calc(100vh-140px)] flex-col justify-between gap-3">
        {/* Top bar: Quick starter prompts + Reset */}
        <div className="space-y-2 border-b border-hairline pb-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
              <Sparkles size={12} className="text-indigo-500" />
              Try asking:
            </span>
            {messages.length > 1 && (
              <button
                type="button"
                onClick={handleResetChat}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
              >
                <RotateCcw size={11} />
                New chat
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void sendQuery(prompt)}
                disabled={thinking}
                className="ui-transition rounded-full border border-hairline bg-canvas-subtle/70 px-2.5 py-1 text-[11px] font-medium text-ink-secondary hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 disabled:opacity-50 cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Message Feed */}
        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                    isUser
                      ? 'bg-indigo-600 text-white'
                      : 'border border-indigo-200/80 bg-indigo-50 text-indigo-600 dark:border-indigo-500/30 dark:bg-indigo-950/50 dark:text-indigo-300'
                  }`}
                >
                  {isUser ? <User size={13} /> : <Bot size={14} />}
                </div>

                <div
                  className={`max-w-[85%] space-y-2 rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed ${
                    isUser
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white'
                      : 'border border-hairline bg-canvas-subtle/70 text-ink-primary'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {msg.actions && msg.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {msg.actions.map((action, idx) => {
                        const key = `${msg.id}-${idx}`;
                        const applied = appliedActionKeys.has(key);
                        return (
                          <button
                            key={key}
                            type="button"
                            disabled={applied}
                            onClick={() => handleAction(msg.id, idx, action)}
                            className={`ui-transition inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                              applied
                                ? 'bg-teal-500/15 text-teal-700 dark:text-teal-300'
                                : 'bg-indigo-500/10 text-indigo-600 hover:bg-indigo-600 hover:text-white dark:text-indigo-300'
                            }`}
                          >
                            {applied ? (
                              <>
                                <Check size={11} />
                                Applied
                              </>
                            ) : (
                              <>
                                {action.label}
                                {action.type === 'jump-section' && <ArrowRight size={11} />}
                              </>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {thinking && (
            <div className="flex items-start gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-indigo-200/80 bg-indigo-50 text-indigo-600 dark:border-indigo-500/30 dark:bg-indigo-950/50 dark:text-indigo-300">
                <Bot size={14} />
              </div>
              <div className="inline-flex items-center gap-2 rounded-2xl border border-hairline bg-canvas-subtle/70 px-3.5 py-2.5 text-[12px] text-ink-muted">
                <Loader2 size={13} className="animate-spin text-indigo-500" />
                Thinking...
              </div>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Sticky Chat Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendQuery(input);
          }}
          className="flex items-end gap-2 border-t border-hairline pt-3"
        >
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void sendQuery(input);
              }
            }}
            placeholder="Ask a question or paste a bullet to improve..."
            className="ui-transition flex-1 resize-none rounded-xl border border-hairline bg-canvas-surface px-3 py-2 text-[13px] text-ink-primary placeholder:text-ink-subtle focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-400/20"
          />
          <button
            type="submit"
            disabled={!input.trim() || thinking}
            aria-label="Send message"
            className="ui-transition inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm hover:opacity-95 disabled:opacity-40 cursor-pointer"
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    </Drawer>
  );
}
