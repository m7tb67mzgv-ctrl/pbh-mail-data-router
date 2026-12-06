import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Loader2, Sparkles } from 'lucide-react';
import { useChat } from '@ai-sdk/react';
import { createConversation, createAgentChat } from '@/lib/agent-chat/v2';
import { isToolUIPart } from 'ai';
import type { UIMessage } from 'ai';
import { ulid } from 'ulidx';
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from '@/components/ai-elements/conversation';
import { Message, MessageContent, MessageResponse } from '@/components/ai-elements/message';
import {
  Tool,
  ToolHeader,
  ToolContent,
  ToolInput,
  ToolOutput,
} from '@/components/ai-elements/tool';
import {
  Confirmation,
  ConfirmationTitle,
  ConfirmationRequest,
  ConfirmationAccepted,
  ConfirmationRejected,
  ConfirmationActions,
  ConfirmationAction,
} from '@/components/ai-elements/confirmation';
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from '@/components/ai-elements/prompt-input';
import { Suggestions, Suggestion } from '@/components/ai-elements/suggestion';
import { Shimmer } from '@/components/ai-elements/shimmer';
import { PhoenixLogo } from './PhoenixLogo';

interface AgentChatProps {
  isOpen: boolean;
  onToggle: () => void;
}

const AGENT_ID = '01KQE2NZ6BC3Y10BM5MGVZXJ0E';

const STARTER_SUGGESTIONS = [
  'What records need urgent attention?',
  'How does BH denial appeal work?',
  'Show me SLA breach risks today',
  'Who is on-call for routing?',
];

// ── Message parts renderer ──────────────────────────────────────────────────
function MessageParts({
  message,
  onApprove,
}: {
  message: UIMessage;
  onApprove: ReturnType<typeof useChat>['addToolApprovalResponse'];
}) {
  return (
    <>
      {message.parts.map((part, i) => {
        const key = `${message.id}-${i}`;

        if (part.type === 'text') {
          return message.role === 'user' ? (
            <p key={key} className="text-sm">{part.text}</p>
          ) : (
            <MessageResponse key={key}>{part.text}</MessageResponse>
          );
        }

        if (isToolUIPart(part)) {
          return (
            <Tool key={key}>
              <ToolHeader type={part.type} state={part.state} />
              <ToolContent>
                <ToolInput input={part.input} />
                <Confirmation approval={part.approval} state={part.state}>
                  <ConfirmationRequest>
                    <ConfirmationTitle>Allow this action?</ConfirmationTitle>
                  </ConfirmationRequest>
                  <ConfirmationAccepted>Approved</ConfirmationAccepted>
                  <ConfirmationRejected>Rejected</ConfirmationRejected>
                  <ConfirmationActions>
                    <ConfirmationAction
                      variant="outline"
                      onClick={() =>
                        part.approval != null &&
                        onApprove({ id: part.approval.id, approved: false })
                      }
                    >
                      Deny
                    </ConfirmationAction>
                    <ConfirmationAction
                      onClick={() =>
                        part.approval != null &&
                        onApprove({ id: part.approval.id, approved: true })
                      }
                    >
                      Approve
                    </ConfirmationAction>
                  </ConfirmationActions>
                </Confirmation>
                <ToolOutput output={part.output} errorText={part.errorText} />
              </ToolContent>
            </Tool>
          );
        }

        return null;
      })}
    </>
  );
}

// ── Active chat (v2 SDK) ─────────────────────────────────────────────────────
function ActiveChat({ chat }: { chat: ReturnType<typeof createAgentChat> }) {
  const { messages, status, addToolApprovalResponse } = useChat({ chat, id: chat.id });
  const isSending = status === 'submitted' || status === 'streaming';
  const hasMessages = messages.length > 0;

  const handleSend = async (text: string) => {
    if (!text.trim()) return;
    await chat.sendMessage({
      id: ulid(),
      role: 'user',
      parts: [{ type: 'text', text }],
    });
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Conversation className="flex-1 min-h-0">
        <ConversationContent>
          {/* Greeting */}
          {!hasMessages && (
            <div className="flex justify-start">
              <div className="max-w-[85%] rounded-2xl rounded-tl-sm px-4 py-3 bg-white/5 border border-white/10">
                <p className="text-sm text-slate-300">
                  👋 Hi! I'm your Phoenix Assistant. I can help with records, routing, BH denials, SLA alerts, team assignments, and more. What do you need?
                </p>
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <Message key={msg.id} from={msg.role}>
              <MessageContent>
                <MessageParts message={msg} onApprove={addToolApprovalResponse} />
              </MessageContent>
            </Message>
          ))}

          {isSending && !hasMessages && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-tl-sm px-4 py-3 bg-white/5 border border-white/10">
                <Shimmer>Thinking...</Shimmer>
              </div>
            </div>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      {/* Suggestion pills — only before first message */}
      {!hasMessages && (
        <Suggestions className="px-3 pb-2 flex-wrap gap-1.5">
          {STARTER_SUGGESTIONS.map((s) => (
            <Suggestion key={s} suggestion={s} onClick={handleSend} />
          ))}
        </Suggestions>
      )}

      <div className="border-t border-white/10 p-3">
        <PromptInput onSubmit={({ text }) => handleSend(text)}>
          <PromptInputTextarea placeholder="Ask about records, routing, BH denials…" />
          <PromptInputFooter>
            <PromptInputSubmit status={status} />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}

// ── Welcome / init screen ────────────────────────────────────────────────────
function WelcomeScreen({ onStart }: { onStart: () => void; isLoading: boolean }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center px-6 gap-5">
      <PhoenixLogo variant="icon" size="w-20 h-20" alt="Phoenix" />

      <div className="space-y-2">
        <h4 className="text-lg font-bold text-white">Phoenix Assistant</h4>
        <p className="text-sm text-slate-400 max-w-xs leading-relaxed">
          Your AI guide for records, routing, BH denials, SLA tracking, and HIPAA compliance.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 w-full text-left">
        {[
          { icon: '📋', label: 'Record status & intake' },
          { icon: '🔀', label: 'Routing & payer rules' },
          { icon: '🧠', label: 'BH denial appeals' },
          { icon: '🔔', label: 'SLA breach alerts' },
        ].map(({ icon, label }) => (
          <div
            key={label}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10"
          >
            <span className="text-base">{icon}</span>
            <span className="text-xs text-slate-300">{label}</span>
          </div>
        ))}
      </div>

      <button
        onClick={onStart}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-white font-semibold text-sm hover:shadow-lg hover:shadow-amber-500/40 transition-all"
      >
        <Sparkles className="w-4 h-4" />
        Start Conversation
      </button>
    </div>
  );
}

// ── Root AgentChat ───────────────────────────────────────────────────────────
export function AgentChat({ isOpen, onToggle }: AgentChatProps) {
  const [chat, setChat] = useState<ReturnType<typeof createAgentChat> | null>(null);
  const [isInitializing, setIsInitializing] = useState(false);

  const handleStartChat = async () => {
    setIsInitializing(true);
    try {
      const { conversationId } = await createConversation(AGENT_ID);
      setChat(createAgentChat(AGENT_ID, conversationId));
    } catch (err) {
      console.error('Failed to create conversation:', err);
    } finally {
      setIsInitializing(false);
    }
  };

  return (
    <>
      {/* ── Floating trigger button ── */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            onClick={onToggle}
            className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-r from-amber-500 to-yellow-600 text-white shadow-lg shadow-amber-500/40 hover:shadow-xl hover:shadow-amber-500/60 hover:scale-105 transition-all z-50 flex items-center justify-center"
          >
            <MessageCircle className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── Chat panel ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            className="fixed bottom-6 right-6 w-[92vw] sm:w-[400px] h-[640px] max-h-[90vh] backdrop-blur-2xl bg-slate-950/96 border border-white/10 rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="shrink-0 flex items-center justify-between px-4 py-3 border-b border-white/10 bg-black/20">
              <div className="flex items-center gap-3">
                <PhoenixLogo variant="icon" size="w-9 h-9" alt="Phoenix" />
                <div>
                  <p className="text-sm font-bold text-white leading-tight">Phoenix Assistant</p>
                  <p className="text-[11px] text-amber-400/80 flex items-center gap-1">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                    {chat ? 'Active' : 'Ready'}
                  </p>
                </div>
              </div>
              <button
                onClick={onToggle}
                className="w-8 h-8 rounded-lg hover:bg-white/10 transition-colors flex items-center justify-center text-slate-400 hover:text-white"
                aria-label="Close chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            {chat ? (
              <ActiveChat chat={chat} />
            ) : isInitializing ? (
              <div className="flex-1 flex items-center justify-center gap-3 text-slate-400">
                <Loader2 className="w-5 h-5 animate-spin text-amber-400" />
                <span className="text-sm">Starting conversation…</span>
              </div>
            ) : (
              <WelcomeScreen onStart={handleStartChat} isLoading={isInitializing} />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
