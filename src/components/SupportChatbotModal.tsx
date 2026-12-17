import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  Copy,
  ImagePlus,
  LayoutPanelLeft,
  MessageSquare,
  RotateCcw,
  Send,
  ShieldAlert,
  User,
  X,
} from 'lucide-react';
import {
  CHATBOT_PERSONAS,
  ChatbotPersonaId,
  ChatbotRouterMode,
} from '../data/chatbotPersonas';
import {
  ChatAttachment,
  EscalationTicket,
  ROUTER_MODE_META,
  SupportChatMessage,
  buildDeterministicSupportReply,
  classifySupportIntent,
  createEscalationTicket,
} from '../utils/chatbotEngine';

interface SupportChatbotModalProps {
  open: boolean;
  onClose: () => void;
}

function formatNow(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function buildInitialGreeting(personaId: ChatbotPersonaId): SupportChatMessage {
  const persona = CHATBOT_PERSONAS[personaId];
  return {
    id: `greet-${personaId}`,
    role: 'assistant',
    text: persona.greeting,
    timestamp: formatNow(),
    meta: {
      intent: 'Welcome & Triage',
      modelRoute: ROUTER_MODE_META['fast-faq'].badge,
      resolutionStatus: 'Ready',
      escalateToHuman: false,
      ticketPriority: 'P3',
      engineSource: 'live-gemini',
    },
    suggestedFollowUps: persona.samplePrompts.slice(0, 2),
  };
}

export const SupportChatbotModal: React.FC<SupportChatbotModalProps> = ({
  open,
  onClose,
}) => {
  const [personaId, setPersonaId] = useState<ChatbotPersonaId>('jasim-desk');
  const [routerMode, setRouterMode] = useState<ChatbotRouterMode>('fast-faq');
  const [viewMode, setViewMode] = useState<'studio' | 'widget'>('studio');
  const [messages, setMessages] = useState<SupportChatMessage[]>(() => [
    buildInitialGreeting('jasim-desk'),
  ]);
  const [input, setInput] = useState('');
  const [attachment, setAttachment] = useState<ChatAttachment | null>(null);
  const [sending, setSending] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [hostModeNotice, setHostModeNotice] = useState<string | null>(null);
  const [ticket, setTicket] = useState<EscalationTicket | null>(null);
  const [copiedTicket, setCopiedTicket] = useState(false);
  const [widgetMinimized, setWidgetMinimized] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const persona = CHATBOT_PERSONAS[personaId];

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, viewMode]);

  const latestAssistantMeta = useMemo(() => {
    const rev = [...messages].reverse();
    return rev.find((m) => m.role === 'assistant')?.meta;
  }, [messages]);

  if (!open) return null;

  const handlePersonaChange = (nextId: ChatbotPersonaId) => {
    setPersonaId(nextId);
    setMessages([buildInitialGreeting(nextId)]);
    setTicket(null);
    setErrorBanner(null);
    setAttachment(null);
  };

  const handleResetChat = () => {
    setMessages([buildInitialGreeting(personaId)]);
    setTicket(null);
    setErrorBanner(null);
    setAttachment(null);
    setInput('');
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorBanner('Please attach a PNG, JPG, or WEBP screenshot/image.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setErrorBanner('Image must be under 4 MB for fast multimodal inspection.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const commaIdx = dataUrl.indexOf(',');
      const base64Data = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : '';
      if (!base64Data) return;
      setErrorBanner(null);
      setAttachment({
        name: file.name,
        mimeType: file.type,
        base64Data,
        previewUrl: dataUrl,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const sendMessage = async (overrideText?: string) => {
    const textToSend = (overrideText ?? input).trim();
    const pendingAttachment = attachment;
    if ((!textToSend && !pendingAttachment) || sending) return;

    const userMsg: SupportChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: textToSend || 'Attached image for support inspection',
      timestamp: formatNow(),
      attachment: pendingAttachment ?? undefined,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!overrideText) setInput('');
    setAttachment(null);
    setSending(true);
    setErrorBanner(null);

    const applyStaticKnowledgeFallback = (notice: string) => {
      const localPayload = buildDeterministicSupportReply(
        personaId,
        routerMode,
        textToSend || 'Image attachment review',
        Boolean(pendingAttachment)
      );
      setHostModeNotice(notice);
      const assistantMsg: SupportChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: localPayload.reply,
        timestamp: formatNow(),
        meta: {
          intent: localPayload.intent,
          modelRoute: localPayload.modelRoute,
          resolutionStatus: localPayload.resolutionStatus,
          escalateToHuman: localPayload.escalateToHuman,
          ticketPriority: localPayload.ticketPriority,
          engineSource: 'static-kb',
        },
        suggestedFollowUps: localPayload.suggestedFollowUps,
      };
      const updated = [...nextHistory, assistantMsg];
      setMessages(updated);
      if (localPayload.escalateToHuman) {
        setTicket(
          createEscalationTicket(persona, updated, {
            intent: localPayload.intent,
            priority: localPayload.ticketPriority,
            summary: localPayload.ticketSummary,
            escalated: true,
          })
        );
      }
    };

    const controller = new AbortController();
    const abortTimer = window.setTimeout(() => controller.abort(), 14000);

    try {
      const res = await fetch('/api/support-chat', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          personaId,
          routerMode,
          history: messages.slice(-6).map((m) => ({
            role: m.role,
            text: m.text,
          })),
          attachment: pendingAttachment
            ? {
                mimeType: pendingAttachment.mimeType,
                base64Data: pendingAttachment.base64Data,
              }
            : undefined,
        }),
      });

      const contentType = res.headers.get('content-type') || '';

      // Static hosting (e.g. GitHub Pages) returns 404 HTML when no Node backend exists
      if (res.status === 404 || !contentType.includes('application/json')) {
        applyStaticKnowledgeFallback(
          'Static hosting detected (GitHub Pages): running deterministic Knowledge-Base & Routing Engine. Full live Gemini 4 API + multimodal vision runs on the Express backend.'
        );
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 429 || res.status === 503 || res.status >= 500) {
          applyStaticKnowledgeFallback(
            res.status === 429
              ? 'Live Gemini free-tier daily quota reached — switched cleanly to the deterministic Knowledge-Base & SLA Routing Engine so replies stay instant.'
              : 'Live AI server is temporarily busy or missing API key — running deterministic Knowledge-Base & SLA Routing Engine.'
          );
          return;
        }
        setErrorBanner(
          data?.error ||
            `Support API returned status ${res.status}. Please check your request.`
        );
        return;
      }

      setHostModeNotice(null);
      const assistantMsg: SupportChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        timestamp: formatNow(),
        meta: {
          intent: data.intent,
          modelRoute: data.modelRoute,
          resolutionStatus: data.resolutionStatus,
          escalateToHuman: Boolean(data.escalateToHuman),
          ticketPriority: data.ticketPriority || 'P3',
          engineSource: 'live-gemini',
        },
        suggestedFollowUps: Array.isArray(data.suggestedFollowUps)
          ? data.suggestedFollowUps
          : [],
      };

      const updated = [...nextHistory, assistantMsg];
      setMessages(updated);

      if (data.escalateToHuman) {
        setTicket(
          createEscalationTicket(persona, updated, {
            intent: data.intent,
            priority: data.ticketPriority || 'P2',
            summary: data.ticketSummary || textToSend,
            escalated: true,
          })
        );
      }
    } catch {
      applyStaticKnowledgeFallback(
        'Offline / static environment active: switched to deterministic Knowledge-Base & SLA Routing Engine.'
      );
    } finally {
      window.clearTimeout(abortTimer);
      setSending(false);
    }
  };

  const handleManualEscalate = () => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    const classified = classifySupportIntent(
      lastUser?.text || persona.name,
      Boolean(lastUser?.attachment)
    );
    const created = createEscalationTicket(persona, messages, {
      intent: latestAssistantMeta?.intent || classified.intent,
      priority: latestAssistantMeta?.ticketPriority || 'P2',
      summary:
        lastUser?.text ||
        `Manual escalation requested in ${persona.name}.`,
      escalated: true,
    });
    setTicket(created);
  };

  const handleCopyTicketJson = async () => {
    if (!ticket) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(ticket, null, 2));
      setCopiedTicket(true);
      window.setTimeout(() => setCopiedTicket(false), 2000);
    } catch {
      setErrorBanner('Clipboard permission unavailable in this browser context.');
    }
  };

  const activePriority = ticket?.priority || latestAssistantMeta?.ticketPriority || 'P3';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="chatbot-studio-title"
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs overflow-y-auto p-3 sm:p-5 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl bg-[#0F172A] border border-slate-700/80 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[min(860px,92vh)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Studio Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-[#0B1221] border-b border-slate-800">
          <div>
            <h2
              id="chatbot-studio-title"
              className="font-display text-base sm:text-lg font-bold text-slate-100 tracking-tight"
            >
              Multi-Model Customer Support Website Chatbot
            </h2>
            <p className="text-xs text-slate-400">
              Intent routing · Context memory · Multimodal image inspection · CRM ticket handoff
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Segmented View Toggle */}
            <div
              role="group"
              aria-label="Chatbot workspace view mode"
              className="inline-flex items-center p-0.5 bg-slate-900 border border-slate-800 rounded-lg"
            >
              <button
                type="button"
                onClick={() => setViewMode('studio')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'studio'
                    ? 'bg-teal-300 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <LayoutPanelLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Support Studio</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode('widget');
                  setWidgetMinimized(false);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'widget'
                    ? 'bg-teal-300 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Website Widget View</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleResetChat}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close chatbot studio"
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Persona + Routing Toolbar */}
        <div className="px-5 py-3 bg-slate-900/60 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-slate-400 mr-1">Business KB:</span>
            {(Object.keys(CHATBOT_PERSONAS) as ChatbotPersonaId[]).map((id) => {
              const item = CHATBOT_PERSONAS[id];
              const active = id === personaId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handlePersonaChange(id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-teal-300/15 border-teal-300/60 text-teal-200'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="router-mode-select"
              className="text-xs font-mono text-slate-400 whitespace-nowrap"
            >
              Model Route:
            </label>
            <select
              id="router-mode-select"
              value={routerMode}
              onChange={(e) => setRouterMode(e.target.value as ChatbotRouterMode)}
              className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-teal-300"
            >
              {(Object.keys(ROUTER_MODE_META) as ChatbotRouterMode[]).map((mode) => (
                <option key={mode} value={mode}>
                  {ROUTER_MODE_META[mode].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Main Body */}
        {viewMode === 'studio' ? (
          <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] overflow-hidden">
            {/* LEFT: Interactive Conversation Stream */}
            <div className="min-w-0 min-h-0 flex flex-col overflow-hidden">
              {/* Sample Prompts Strip */}
              <div className="w-full min-w-0 px-5 py-2.5 border-b border-slate-800/70 bg-slate-900/30 flex items-center gap-2 overflow-x-auto">
                <span className="text-[11px] font-mono text-slate-500 whitespace-nowrap shrink-0">
                  Test Prompts:
                </span>
                {persona.samplePrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={sending}
                    onClick={() => sendMessage(prompt)}
                    className="px-2.5 py-1 text-xs text-slate-300 hover:text-teal-200 bg-slate-800/70 hover:bg-slate-800 border border-slate-700/70 rounded-md transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Alerts */}
              {hostModeNotice && (
                <div className="mx-5 mt-3 px-3.5 py-2 rounded-lg bg-slate-800/80 border border-slate-700 text-xs text-slate-300">
                  {hostModeNotice}
                </div>
              )}

              {errorBanner && (
                <div
                  role="alert"
                  className="mx-5 mt-3 px-3.5 py-2 rounded-lg bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200 flex items-center gap-2"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-300" aria-hidden="true" />
                  <span>{errorBanner}</span>
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex gap-3 ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {msg.role === 'assistant' && (
                      <div className="w-8 h-8 rounded-lg bg-teal-300/15 border border-teal-300/35 flex items-center justify-center text-teal-300 shrink-0 mt-0.5">
                        <Bot className="w-4 h-4" aria-hidden="true" />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed break-words ${
                        msg.role === 'user'
                          ? 'bg-teal-300 text-slate-950 font-medium'
                          : 'bg-slate-900/90 border border-slate-800 text-slate-200'
                      }`}
                    >
                      {msg.attachment && (
                        <div className="mb-2.5 rounded-lg overflow-hidden border border-slate-900/20 max-w-[220px]">
                          <img
                            src={msg.attachment.previewUrl}
                            alt={msg.attachment.name}
                            className="w-full h-28 object-cover"
                          />
                        </div>
                      )}

                      <p className="whitespace-pre-line">{msg.text}</p>

                      {msg.meta && (
                        <div className="mt-2.5 pt-2 border-t border-slate-800/90 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                          <span className="text-teal-300 font-medium">
                            {msg.meta.intent}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{msg.meta.modelRoute}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {msg.meta.engineSource === 'live-gemini'
                              ? 'Live Gemini 4 Server'
                              : 'Static KB Mode'}
                          </span>
                        </div>
                      )}

                      {msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {msg.suggestedFollowUps.map((followUp) => (
                            <button
                              key={followUp}
                              type="button"
                              disabled={sending}
                              onClick={() => sendMessage(followUp)}
                              className="px-2 py-1 text-[11px] text-teal-200 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 rounded-md transition-colors text-left"
                            >
                              {followUp}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {msg.role === 'user' && (
                      <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0 mt-0.5">
                        <User className="w-4 h-4" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                ))}

                {sending && (
                  <div className="flex gap-3 items-center text-xs text-slate-400">
                    <div className="w-8 h-8 rounded-lg bg-teal-300/15 border border-teal-300/35 flex items-center justify-center text-teal-300 shrink-0">
                      <Bot className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <span>
                      Routing request via {ROUTER_MODE_META[routerMode].label}...
                    </span>
                  </div>
                )}
                <div ref={scrollEndRef} />
              </div>

              {/* Composer */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
                className="p-4 border-t border-slate-800 bg-[#0B1221] space-y-2.5"
              >
                {attachment && (
                  <div className="flex items-center justify-between gap-3 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={attachment.previewUrl}
                        alt={attachment.name}
                        className="w-8 h-8 rounded object-cover shrink-0"
                      />
                      <span className="truncate">{attachment.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAttachment(null)}
                      className="text-slate-400 hover:text-white shrink-0"
                      aria-label="Remove attached image"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title="Attach screenshot or product photo"
                    aria-label="Attach screenshot or image"
                    className="p-2.5 text-slate-300 hover:text-teal-300 bg-slate-900 border border-slate-700 hover:border-teal-300/50 rounded-lg transition-colors shrink-0"
                  >
                    <ImagePlus className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={`Ask ${persona.assistantName}...`}
                    aria-label="Support chat message"
                    className="min-w-0 flex-1 bg-slate-900 border border-slate-700 focus:border-teal-300 rounded-lg px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
                  />

                  <button
                    type="button"
                    onClick={handleManualEscalate}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-amber-200 bg-amber-950/40 hover:bg-amber-950/70 border border-amber-500/40 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Escalate</span>
                  </button>

                  <button
                    type="submit"
                    disabled={sending || (!input.trim() && !attachment)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-teal-300 hover:bg-teal-200 rounded-lg transition-colors disabled:opacity-45 whitespace-nowrap shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Send</span>
                  </button>
                </div>
              </form>
            </div>

            {/* RIGHT: Routing Telemetry & Structured CRM Handoff Inspector */}
            <aside className="min-w-0 border-t lg:border-t-0 lg:border-l border-slate-800 bg-[#0B1221]/80 p-5 overflow-y-auto space-y-6">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Live Intent & Model Routing
                </h3>
                <dl className="mt-3 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
                    <dt className="text-slate-400">Detected Intent</dt>
                    <dd className="font-medium text-teal-300 text-right">
                      {latestAssistantMeta?.intent || 'Welcome & Triage'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
                    <dt className="text-slate-400">Model Route</dt>
                    <dd className="font-mono text-slate-200 text-right">
                      {ROUTER_MODE_META[routerMode].badge}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
                    <dt className="text-slate-400">Resolution</dt>
                    <dd className="text-slate-200 text-right">
                      {latestAssistantMeta?.resolutionStatus || 'Ready'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-400">SLA Priority</dt>
                    <dd
                      className={`font-mono font-semibold ${
                        activePriority === 'P1'
                          ? 'text-rose-300'
                          : activePriority === 'P2'
                          ? 'text-amber-300'
                          : 'text-teal-300'
                      }`}
                    >
                      {activePriority}{' '}
                      {activePriority === 'P1'
                        ? '(Urgent)'
                        : activePriority === 'P2'
                        ? '(Priority)'
                        : '(Standard)'}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Structured CRM Escalation Ticket */}
              <div className="pt-4 border-t border-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Human Escalation Payload
                  </h3>
                  {ticket && (
                    <button
                      type="button"
                      onClick={handleCopyTicketJson}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-300 hover:text-teal-200"
                    >
                      {copiedTicket ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy JSON</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {ticket ? (
                  <pre className="mt-2.5 p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-teal-200/90 overflow-x-auto leading-relaxed">
                    {JSON.stringify(ticket, null, 2)}
                  </pre>
                ) : (
                  <div className="mt-2.5 p-3.5 rounded-lg bg-slate-900/70 border border-slate-800 space-y-2.5">
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Automated human escalation triggers on urgent billing, medical, or hiring handoff intents—or click below to preview the CRM webhook payload.
                    </p>
                    <button
                      type="button"
                      onClick={handleManualEscalate}
                      className="w-full py-1.5 px-3 text-xs font-medium text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-md transition-colors"
                    >
                      Generate Handoff Ticket
                    </button>
                  </div>
                )}
              </div>

              {/* Grounded Knowledge Base Policies */}
              <div className="pt-4 border-t border-slate-800">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Active Knowledge Grounding
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-400 leading-relaxed">
                  {persona.policySummary.map((rule, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-teal-300 font-mono">0{idx + 1}.</span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        ) : (
          /* Embeddable Client Website Floating Widget View */
          <div className="flex-1 min-h-[480px] bg-slate-950 p-6 relative overflow-hidden flex flex-col justify-between">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-mono text-teal-300">
                Embeddable Customer Website Preview · {persona.name}
              </p>
              <h3 className="font-display text-2xl font-bold text-slate-100">
                How This Chatbot Runs Inside a Client Website
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                This preview shows the lightweight embeddable widget synced to the exact same multi-model API & escalation state. Visitors get instant answers without leaving the page.
              </p>
            </div>

            <div className="mt-8 flex justify-end">
              {widgetMinimized ? (
                <button
                  type="button"
                  onClick={() => setWidgetMinimized(false)}
                  className="inline-flex items-center gap-2 px-4 py-3 bg-teal-300 text-slate-950 font-semibold text-sm rounded-full shadow-xl hover:bg-teal-200 transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Open Support Chat</span>
                </button>
              ) : (
                <div className="w-full max-w-[380px] bg-[#0F172A] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
                  <div className="px-4 py-3 bg-[#0B1221] border-b border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-teal-300 text-slate-950 flex items-center justify-center">
                        <Bot className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-100">
                          {persona.assistantName}
                        </p>
                        <p className="text-[11px] text-teal-300">
                          {ROUTER_MODE_META[routerMode].label}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setWidgetMinimized(true)}
                      aria-label="Minimize support widget"
                      className="text-xs text-slate-400 hover:text-white px-2 py-1"
                    >
                      Minimize
                    </button>
                  </div>

                  <div className="h-64 overflow-y-auto p-3.5 space-y-3 text-xs">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={`flex ${
                          m.role === 'user' ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <div
                          className={`max-w-[85%] px-3 py-2 rounded-xl leading-relaxed ${
                            m.role === 'user'
                              ? 'bg-teal-300 text-slate-950 font-medium'
                              : 'bg-slate-800 text-slate-200'
                          }`}
                        >
                          {m.text}
                        </div>
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      sendMessage();
                    }}
                    className="p-2.5 border-t border-slate-800 bg-[#0B1221] flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Write a message..."
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-teal-300"
                    />
                    <button
                      type="submit"
                      disabled={sending || !input.trim()}
                      className="px-3 py-1.5 bg-teal-300 text-slate-950 font-semibold text-xs rounded-lg disabled:opacity-50"
                    >
                      Send
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
