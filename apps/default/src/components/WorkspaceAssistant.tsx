/**
 * WorkspaceAssistant
 * Full-page dedicated panel for the Workspace Assistant agent.
 * Trained on all 6 workspace projects — answers questions, guides navigation,
 * and suggests next actions across the entire Phoenix BH portal.
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
import { Message, MessageContent } from '@/components/ai-elements/message';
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
import {
  Sparkles, BookOpen, Route, FileText, BarChart3,
  Users, Zap, Globe, ChevronRight, Loader2,
} from 'lucide-react';
import { PhoenixLogo } from './PhoenixLogo';
import { NavAwareResponse } from './NavLink';
import { NavTrail } from './NavTrail';
import { cn } from '@/lib/utils';

// ─── Constants ─────────────────────────────────────────────────────────────

const AGENT_ID = '01KQGGNEJMBHCX1FR4GVBV0MC1';

const KNOWLEDGE_SOURCES = [
  { icon: BookOpen,  label: 'Medical Records Intake',       color: 'text-blue-400',   bg: 'bg-blue-500/10',   border: 'border-blue-500/20',   count: 'Active Records'  },
  { icon: Route,     label: 'Routing Rules & Logic',        color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20', count: 'Payer Rules'     },
  { icon: FileText,  label: 'BH Denial & Audit Management', color: 'text-rose-400',   bg: 'bg-rose-500/10',   border: 'border-rose-500/20',   count: 'Denial Cases'    },
  { icon: BookOpen,  label: 'Document Repository',          color: 'text-green-400',  bg: 'bg-green-500/10',  border: 'border-green-500/20',  count: 'Templates'       },
  { icon: BarChart3, label: 'Analytics & Metrics',          color: 'text-amber-400',  bg: 'bg-amber-500/10',  border: 'border-amber-500/20',  count: 'Dashboards'      },
  { icon: Users,     label: 'Team Directory',               color: 'text-cyan-400',   bg: 'bg-cyan-500/10',   border: 'border-cyan-500/20',   count: 'Staff Records'   },
];

const QUICK_PROMPTS = [
  { label: '🗺️ Portal tour',           prompt: 'Give me a quick tour of the portal — what is in each section and where should I go for common tasks?' },
  { label: '📊 Workspace overview',    prompt: 'Give me a high-level overview of all the projects and workflows in this workspace.' },
  { label: '⚡ Active automations',    prompt: 'What automation workflows are active in this workspace and what does each one do?' },
  { label: '🤖 Available agents',      prompt: 'What AI agents are available in this workspace and which one should I use for my task?' },
  { label: '📋 Record statuses',       prompt: 'Explain the record status workflow from intake to resolution.' },
  { label: '⏱️ SLA guide',            prompt: 'How do SLA timers work? When do they pause, what triggers a breach?' },
  { label: '🔀 Routing rules',         prompt: 'How does automatic record routing work? What are the rules by payer?' },
  { label: '📁 Find a template',       prompt: 'What document templates are available and where can I find them?' },
];

// ─── Message Parts ──────────────────────────────────────────────────────────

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
            <NavAwareResponse key={key} text={part.text} />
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

// ─── Active Chat ────────────────────────────────────────────────────────────

function ActiveChat({
  chat,
  onSend,
}: {
  chat: ReturnType<typeof createAgentChat>;
  onSend?: (text: string) => void;
}) {
  const { messages, status, addToolApprovalResponse } = useChat({ chat, id: chat.id });
  const isSending = status === 'submitted' || status === 'streaming';
  const hasMessages = messages.length > 0;

  const handleSend = async (text: string) => {
    if (!text.trim()) return;
    onSend?.(text);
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
          {/* Greeting bubble */}
          {!hasMessages && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="max-w-[85%] rounded-2xl rounded-tl-sm px-4 py-3 bg-white/5 border border-white/10">
                <p className="text-sm text-slate-300 leading-relaxed">
                  👋 Hi! I'm your <span className="text-amber-400 font-semibold">Workspace Assistant</span>, trained on every project in this workspace.
                  Ask me anything about records, routing, denials, teams, documents, or automations — or ask me where to navigate.
                </p>
              </div>
            </motion.div>
          )}

          {messages.map((msg) => (
            <Message key={msg.id} from={msg.role}>
              <MessageContent>
                <MessageParts message={msg} onApprove={addToolApprovalResponse} />
              </MessageContent>
            </Message>
          ))}

          {isSending && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-tl-sm px-4 py-3 bg-white/5 border border-white/10">
                <Shimmer>Searching workspace knowledge…</Shimmer>
              </div>
            </div>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      {/* Quick prompts — show before first message */}
      <AnimatePresence>
        {!hasMessages && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Suggestions className="px-4 pb-2 flex-wrap gap-1.5">
              {QUICK_PROMPTS.slice(0, 4).map((q) => (
                <Suggestion key={q.label} suggestion={q.label} onClick={() => handleSend(q.prompt)} />
              ))}
            </Suggestions>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="border-t border-white/10 p-4">
        <PromptInput onSubmit={({ text }) => handleSend(text)}>
          <PromptInputTextarea placeholder="Ask about anything in this workspace…" />
          <PromptInputFooter>
            <PromptInputSubmit status={status} />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}

// ─── Knowledge Card ─────────────────────────────────────────────────────────

function KnowledgeCard({
  icon: Icon,
  label,
  color,
  bg,
  border,
}: typeof KNOWLEDGE_SOURCES[number]) {
  return (
    <div className={cn('flex items-center gap-2.5 px-3 py-2.5 rounded-xl border', bg, border)}>
      <div className={cn('p-1.5 rounded-lg', bg)}>
        <Icon className={cn('w-3.5 h-3.5', color)} />
      </div>
      <span className="text-xs text-slate-300 font-medium leading-tight">{label}</span>
    </div>
  );
}

// ─── Root Component ─────────────────────────────────────────────────────────

export function WorkspaceAssistant() {
  const [chat, setChat] = useState<ReturnType<typeof createAgentChat> | null>(null);
  const [isInitializing, setIsInitializing] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  const handleStart = async (promptOverride?: string) => {
    if (chat) return;
    setIsInitializing(true);
    if (promptOverride) setPendingPrompt(promptOverride);
    try {
      const { conversationId } = await createConversation(AGENT_ID);
      const newChat = createAgentChat(AGENT_ID, conversationId);
      setChat(newChat);
      // Auto-send the quick-prompt once chat is created
      if (promptOverride) {
        await newChat.sendMessage({
          id: ulid(),
          role: 'user',
          parts: [{ type: 'text', text: promptOverride }],
        });
        setPendingPrompt(null);
      }
    } catch (err) {
      console.error('Failed to start conversation:', err);
    } finally {
      setIsInitializing(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full min-h-[calc(100vh-180px)]">

      {/* ── Left column: info panel ── */}
      <div className="lg:w-80 xl:w-96 flex flex-col gap-5 shrink-0">

        {/* Hero card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative rounded-2xl bg-gradient-to-br from-amber-950/40 via-slate-900/60 to-slate-900/80 border border-amber-500/20 p-6 overflow-hidden"
        >
          {/* Glow */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <PhoenixLogo variant="icon" size="w-12 h-12" />
              <div>
                <h2 className="text-lg font-bold text-white">Workspace Assistant</h2>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-xs text-green-400 font-medium">Ready · 6 projects loaded</span>
                </div>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Trained on every project in this workspace. Ask anything — records, routing, denials, teams, documents, or where to navigate.
            </p>
            {!chat && !isInitializing && (
              <button
                onClick={() => handleStart()}
                className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-white font-semibold text-sm hover:shadow-lg hover:shadow-amber-500/30 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                Start Conversation
              </button>
            )}
            {isInitializing && (
              <div className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-300 text-sm">
                <Loader2 className="w-4 h-4 animate-spin" />
                {pendingPrompt ? 'Loading & asking…' : 'Starting…'}
              </div>
            )}
          </div>
        </motion.div>

        {/* Knowledge sources */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="rounded-2xl bg-slate-900/60 border border-white/8 p-5"
        >
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-white">Knowledge Sources</h3>
          </div>
          <div className="flex flex-col gap-2">
            {KNOWLEDGE_SOURCES.map((src) => (
              <KnowledgeCard key={src.label} {...src} />
            ))}
          </div>
        </motion.div>

        {/* Quick-start prompts */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="rounded-2xl bg-slate-900/60 border border-white/8 p-5"
        >
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-white">Quick Questions</h3>
          </div>
          <div className="flex flex-col gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q.label}
                onClick={() => chat ? null : handleStart(q.prompt)}
                disabled={isInitializing}
                className={cn(
                  'flex items-center justify-between w-full text-left px-3 py-2.5 rounded-xl text-xs text-slate-300',
                  'bg-white/4 border border-white/6 hover:bg-white/8 hover:border-amber-500/30 hover:text-white',
                  'transition-all group disabled:opacity-50 disabled:cursor-not-allowed'
                )}
              >
                <span>{q.label}</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 transition-colors shrink-0" />
              </button>
            ))}
          </div>
        </motion.div>

        {/* Session Trail — live breadcrumb of navigated destinations */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <NavTrail />
        </motion.div>
      </div>

      {/* ── Right column: chat area ── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="flex-1 flex flex-col rounded-2xl bg-slate-950/80 border border-white/10 overflow-hidden min-h-[500px]"
      >
        {/* Chat header */}
        <div className="shrink-0 flex items-center gap-3 px-5 py-3.5 border-b border-white/10 bg-black/20">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-semibold text-white">Workspace Assistant</span>
          </div>
          <div className="flex items-center gap-1.5 ml-auto">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-[11px] text-green-400">6 knowledge sources active</span>
          </div>
        </div>

        {/* Body */}
        {chat ? (
          <ActiveChat chat={chat} />
        ) : isInitializing ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
            <p className="text-sm">
              {pendingPrompt ? 'Starting conversation & asking your question…' : 'Connecting to workspace knowledge…'}
            </p>
          </div>
        ) : (
          /* Idle splash */
          <div className="flex-1 flex flex-col items-center justify-center gap-8 px-6 py-12">
            <div className="text-center space-y-3 max-w-md">
              <div className="flex justify-center">
                <div className="relative">
                  <div className="absolute inset-0 bg-amber-500/20 rounded-2xl blur-2xl" />
                  <div className="relative p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
                    <Sparkles className="w-10 h-10 text-amber-400" />
                  </div>
                </div>
              </div>
              <h3 className="text-xl font-bold text-white">Ready to assist</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Ask me anything about your workspace — records, routing, denials, staff, documents, or automations. I'll answer, guide you to the right place, and suggest next steps.
              </p>
            </div>

            {/* Feature highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-xl">
              {[
                { icon: '🗺️', title: 'Navigate',  desc: 'Tell me where to go' },
                { icon: '💡', title: 'Answer',    desc: 'Ask anything about data' },
                { icon: '⚡', title: 'Suggest',   desc: 'Get next-action guidance' },
              ].map(({ icon, title, desc }) => (
                <div key={title} className="flex flex-col items-center gap-1.5 p-4 rounded-xl bg-white/4 border border-white/8 text-center">
                  <span className="text-2xl">{icon}</span>
                  <span className="text-sm font-semibold text-white">{title}</span>
                  <span className="text-xs text-slate-500">{desc}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => handleStart()}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-white font-semibold text-sm hover:shadow-lg hover:shadow-amber-500/30 hover:scale-[1.02] transition-all"
            >
              <Sparkles className="w-4 h-4" />
              Start Conversation
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
