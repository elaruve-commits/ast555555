import React, { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import {
  MessageCircle,
  Minimize2,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { authFetch, getActiveBearerToken } from '../../lib/authClient';
import { ChatMessageInput } from './ChatMessageInput';
import { ChatMessageList } from './ChatMessageList';
import type {
  WidgetChatMessage,
  WidgetConversationSummary,
  WidgetPublicSettings,
  WidgetQuickReply,
} from './chatFrontendTypes';

const VISITOR_TOKEN_KEY = 'dashamarg_chat_visitor_token';
const CHAT_OPEN_PREF_KEY = 'dashamarg_chat_open';

interface SupportChatWidgetProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const SupportChatWidget: React.FC<SupportChatWidgetProps> = ({
  currentPath,
  navigate,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.sessionStorage.getItem(CHAT_OPEN_PREF_KEY) === '1';
  });
  const [isMinimized, setIsMinimized] = useState(false);
  const [visitorToken, setVisitorToken] = useState<string | null>(() =>
    typeof window !== 'undefined' ? window.localStorage.getItem(VISITOR_TOKEN_KEY) : null,
  );
  const [conversation, setConversation] = useState<WidgetConversationSummary | null>(null);
  const [messages, setMessages] = useState<WidgetChatMessage[]>([]);
  const [settings, setSettings] = useState<WidgetPublicSettings>({
    assistantName: 'Dasha Marg Guide',
    isSupportOnline: true,
    businessHours: 'Mon–Sun · 8:00 AM – 10:00 PM IST',
    suggestedQuestions: [],
  });
  const [inputText, setInputText] = useState('');
  const [loadingInit, setLoadingInit] = useState(false);
  const [sending, setSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingLabel, setTypingLabel] = useState<string | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const isOpenRef = useRef(isOpen);
  const isMinRef = useRef(isMinimized);

  useEffect(() => {
    isOpenRef.current = isOpen;
    isMinRef.current = isMinimized;
    if (isOpen && !isMinimized) {
      setUnreadCount(0);
    }
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(CHAT_OPEN_PREF_KEY, isOpen ? '1' : '0');
    }
  }, [isOpen, isMinimized]);

  const chatHeaders = useCallback(
    (tokenOverride?: string | null) => {
      const tok = tokenOverride ?? visitorToken;
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (tok) headers['X-Chat-Visitor-Token'] = tok;
      return headers;
    },
    [visitorToken],
  );

  const initSession = useCallback(async () => {
    setLoadingInit(true);
    setErrorMsg(null);
    try {
      const storedTok =
        typeof window !== 'undefined' ? window.localStorage.getItem(VISITOR_TOKEN_KEY) : null;
      const res = await authFetch('/api/support-chat/session', {
        method: 'POST',
        headers: chatHeaders(storedTok),
        body: JSON.stringify(storedTok ? { visitorToken: storedTok } : {}),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Could not start support chat.');
      }
      if (data.visitorToken) {
        setVisitorToken(data.visitorToken);
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(VISITOR_TOKEN_KEY, data.visitorToken);
        }
      }
      setConversation(data.conversation);
      setMessages(Array.isArray(data.messages) ? data.messages : []);
      if (data.settings) setSettings(data.settings);
      setHasMore(Array.isArray(data.messages) && data.messages.length >= 60);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to connect to support.');
    } finally {
      setLoadingInit(false);
    }
  }, [chatHeaders]);

  // Initialize chat when opened for the first time OR if user already had a visitor token
  useEffect(() => {
    if ((isOpen || visitorToken) && !conversation && !loadingInit) {
      void initSession();
    }
  }, [isOpen, visitorToken, conversation, loadingInit, initSession]);

  // Live Socket.IO connection for real-time agent replies & status updates
  useEffect(() => {
    if (!conversation?.id || !visitorToken) return;
    let active = true;

    const connectSocket = async () => {
      const bearer = await getActiveBearerToken();
      if (!active) return;
      const socket = io({
        auth: bearer ? { token: bearer } : { visitorToken },
        transports: ['websocket', 'polling'],
      });
      socketRef.current = socket;

      socket.on('connect', () => {
        socket.emit('support:join', { conversationId: conversation.id });
      });

      socket.on('support:message', (incoming: WidgetChatMessage) => {
        if (!incoming || incoming.conversationId !== conversation.id) return;
        if (incoming.messageType === 'internal_note') return;
        setMessages((prev) => {
          if (prev.some((m) => m.id === incoming.id)) return prev;
          return [...prev, incoming];
        });
        if (
          incoming.senderType !== 'visitor' &&
          (!isOpenRef.current || isMinRef.current)
        ) {
          setUnreadCount((c) => c + 1);
        }
        setIsTyping(false);
      });

      socket.on(
        'support:status',
        (payload: {
          conversationId: string;
          status: WidgetConversationSummary['status'];
          automationEnabled: boolean;
          assignedAgentId?: string | null;
        }) => {
          if (payload.conversationId !== conversation.id) return;
          setConversation((prev) =>
            prev
              ? {
                  ...prev,
                  status: payload.status,
                  automationEnabled: payload.automationEnabled,
                  assignedAgentId: payload.assignedAgentId,
                }
              : prev,
          );
        },
      );

      socket.on(
        'support:typing',
        (payload: { senderType: string; senderName?: string; isTyping: boolean }) => {
          if (payload.senderType === 'agent') {
            setIsTyping(Boolean(payload.isTyping));
            setTypingLabel(payload.senderName ? `${payload.senderName} is typing...` : undefined);
          }
        },
      );

      socket.on('support:config_updated', (cfg: Partial<WidgetPublicSettings>) => {
        setSettings((prev) => ({ ...prev, ...cfg }));
      });
    };

    void connectSocket();

    return () => {
      active = false;
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [conversation?.id, visitorToken]);

  // Hide widget inside Admin dashboard and live consultation rooms
  if (currentPath.startsWith('/admin') || currentPath.startsWith('/session/')) {
    return null;
  }

  const sendMessageText = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || !conversation?.id) return;
    setErrorMsg(null);
    setSending(true);
    setIsTyping(true);
    setTypingLabel(
      conversation.automationEnabled ? `${settings.assistantName} is replying...` : undefined,
    );
    const clientMessageId = `cli-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    try {
      const res = await authFetch(
        `/api/support-chat/conversations/${conversation.id}/messages`,
        {
          method: 'POST',
          headers: chatHeaders(),
          body: JSON.stringify({ message: text, clientMessageId }),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Could not send message.');
      }

      setMessages((prev) => {
        const next = [...prev];
        const addIfMissing = (m?: WidgetChatMessage) => {
          if (m && !next.some((x) => x.id === m.id)) next.push(m);
        };
        addIfMissing(data.visitorMessage);
        if (Array.isArray(data.assistantMessages)) {
          for (const am of data.assistantMessages) addIfMissing(am);
        }
        return next;
      });
      if (data.conversation) {
        setConversation((prev) => (prev ? { ...prev, ...data.conversation } : data.conversation));
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Message failed to send.');
    } finally {
      setSending(false);
      setIsTyping(false);
    }
  };

  const handleSendInput = () => {
    const txt = inputText.trim();
    if (!txt) return;
    setInputText('');
    void sendMessageText(txt);
  };

  const handleQuickReply = (opt: WidgetQuickReply) => {
    if (opt.action === 'navigate' && opt.path) {
      navigate(opt.path);
      if (window.innerWidth < 640) setIsMinimized(true);
      return;
    }
    if (opt.action === 'human') {
      void handleRequestHuman();
      return;
    }
    void sendMessageText(opt.value);
  };

  const handleRequestHuman = async () => {
    if (!conversation?.id) return;
    setSending(true);
    setErrorMsg(null);
    try {
      const res = await authFetch(`/api/support-chat/conversations/${conversation.id}/human`, {
        method: 'POST',
        headers: chatHeaders(),
        body: JSON.stringify({ reason: 'Visitor requested human assistance via widget button' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Could not request human support.');
      if (data.noticeMessage) {
        setMessages((prev) =>
          prev.some((m) => m.id === data.noticeMessage.id) ? prev : [...prev, data.noticeMessage],
        );
      }
      if (data.conversation) {
        setConversation((prev) => (prev ? { ...prev, ...data.conversation } : data.conversation));
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to request human support.');
    } finally {
      setSending(false);
    }
  };

  const handleRestartConversation = async () => {
    setConfirmReset(false);
    setSending(true);
    setErrorMsg(null);
    try {
      const res = await authFetch('/api/support-chat/conversations', {
        method: 'POST',
        headers: chatHeaders(),
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Could not restart conversation.');
      setConversation(data.conversation);
      setMessages(Array.isArray(data.messages) ? data.messages : []);
      setHasMore(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not restart conversation.');
    } finally {
      setSending(false);
    }
  };

  const handleDeleteChatData = async () => {
    if (!conversation?.id) return;
    setConfirmDelete(false);
    setSending(true);
    try {
      const res = await authFetch(`/api/support-chat/conversations/${conversation.id}/data`, {
        method: 'DELETE',
        headers: chatHeaders(),
      });
      if (res.ok) {
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem(VISITOR_TOKEN_KEY);
        }
        setVisitorToken(null);
        setConversation(null);
        setMessages([]);
        void initSession();
      }
    } finally {
      setSending(false);
    }
  };

  const handleLoadMore = async () => {
    if (!conversation?.id || messages.length === 0 || loadingMore) return;
    setLoadingMore(true);
    try {
      const oldestId = messages[0].id;
      const res = await authFetch(
        `/api/support-chat/conversations/${conversation.id}/messages?limit=40&before=${encodeURIComponent(oldestId)}`,
        { headers: chatHeaders() },
      );
      const data = await res.json();
      if (res.ok && Array.isArray(data.messages)) {
        setMessages((prev) => {
          const existing = new Set(prev.map((m) => m.id));
          const older = (data.messages as WidgetChatMessage[]).filter((m) => !existing.has(m.id));
          return [...older, ...prev];
        });
        setHasMore(Boolean(data.hasMore));
      }
    } finally {
      setLoadingMore(false);
    }
  };

  // Closed floating launcher button
  if (!isOpen) {
    return (
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
        <button
          type="button"
          onClick={() => {
            setIsOpen(true);
            setIsMinimized(false);
          }}
          aria-label="Open Astrology Support Chat"
          className="group flex items-center gap-2.5 pl-4 pr-4 py-3 rounded-full bg-[#641E16] hover:bg-[#4A140E] text-[#FFF9EF] border border-[#D4AF37]/50 shadow-xl transition-all"
        >
          <span className="relative flex items-center justify-center">
            <MessageCircle className="w-5 h-5 text-[#FDE68A]" />
            <span
              className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-[#641E16] ${
                settings.isSupportOnline ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
          </span>
          <span className="text-sm font-semibold tracking-tight hidden sm:inline">
            Astrology Support
          </span>
          {unreadCount > 0 && (
            <span className="ml-1 min-w-[20px] h-5 px-1.5 rounded-full bg-[#D35400] text-white text-[11px] font-bold inline-flex items-center justify-center tabular-nums">
              {unreadCount}
            </span>
          )}
        </button>
      </div>
    );
  }

  // Minimized bar
  if (isMinimized) {
    return (
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 w-72">
        <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#641E16] text-[#FFF9EF] border border-[#D4AF37]/50 shadow-xl">
          <button
            type="button"
            onClick={() => setIsMinimized(false)}
            className="flex items-center gap-2 text-left flex-1 min-w-0"
          >
            <Sparkles className="w-4 h-4 text-[#FDE68A] shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">{settings.assistantName}</div>
              <div className="text-[10px] text-[#FDE68A]/80">
                {conversation?.status === 'human_assigned'
                  ? 'Human Specialist Active'
                  : settings.isSupportOnline
                  ? 'Online · Click to expand'
                  : 'Support Desk · Click to expand'}
              </div>
            </div>
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#D35400] text-white text-[10px] font-bold tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close support chat"
            className="p-1 rounded hover:bg-white/10 text-[#FFF9EF]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <aside
      aria-label="Astrology Customer Support Chat"
      className="fixed bottom-3 right-3 left-3 sm:left-auto sm:bottom-5 sm:right-5 z-40 sm:w-[395px] h-[min(600px,calc(100dvh-5rem))] flex flex-col rounded-2xl bg-[#FFF9EF] border border-[#D4C3A8] shadow-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 py-3 bg-[#641E16] text-[#FFF9EF] flex items-center justify-between gap-2 shrink-0 border-b border-[#D4AF37]/30">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-full bg-[#FFF9EF]/15 border border-[#D4AF37]/50 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-[#FDE68A]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="font-sans text-sm font-semibold tracking-tight truncate">
                {settings.assistantName}
              </h2>
              <span
                title={settings.isSupportOnline ? 'Online' : 'Offline'}
                className={`w-2 h-2 rounded-full shrink-0 ${
                  settings.isSupportOnline ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
            </div>
            <p className="text-[11px] text-[#FDE68A]/85 truncate">
              {conversation?.status === 'human_assigned'
                ? 'Live Human Specialist Joined'
                : conversation?.status === 'waiting_human'
                ? 'Waiting for Support Representative...'
                : settings.isSupportOnline
                ? `Online · ${settings.businessHours}`
                : `Offline · ${settings.businessHours}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              setConfirmDelete(false);
              setConfirmReset((v) => !v);
            }}
            title="Restart conversation"
            aria-label="Restart conversation"
            className="p-1.5 rounded-lg hover:bg-white/10 text-[#FFF9EF]/85 hover:text-white transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirmReset(false);
              setConfirmDelete((v) => !v);
            }}
            title="Erase my chat history"
            aria-label="Erase my chat history"
            className="p-1.5 rounded-lg hover:bg-white/10 text-[#FFF9EF]/85 hover:text-white transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsMinimized(true)}
            title="Minimize chat"
            aria-label="Minimize chat"
            className="p-1.5 rounded-lg hover:bg-white/10 text-[#FFF9EF]/85 hover:text-white transition-colors"
          >
            <Minimize2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            title="Close chat"
            aria-label="Close chat"
            className="p-1.5 rounded-lg hover:bg-white/10 text-[#FFF9EF]/85 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Confirmation banners for Restart / Privacy Delete */}
      {confirmReset && (
        <div className="px-3.5 py-2 bg-[#FFF4E5] border-b border-[#E5D5B8] flex items-center justify-between gap-2 text-xs text-[#3B2314]">
          <span>Start a fresh conversation?</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleRestartConversation}
              className="px-2.5 py-1 rounded bg-[#D35400] text-white font-semibold"
            >
              Restart
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-2 py-1 rounded border border-[#D4C3A8] bg-white"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="px-3.5 py-2 bg-[#FEF2F2] border-b border-[#FECACA] flex items-center justify-between gap-2 text-xs text-[#7F1D1D]">
          <span>Erase this chat history &amp; personal data?</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleDeleteChatData}
              className="px-2.5 py-1 rounded bg-[#991B1B] text-white font-semibold"
            >
              Erase
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="px-2 py-1 rounded border border-[#FECACA] bg-white text-[#7F1D1D]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Messages area */}
      {loadingInit && messages.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-2 text-sm text-[#6B5E54] px-6 text-center">
          <Sparkles className="w-6 h-6 text-[#D35400] animate-pulse" />
          <span>Connecting you with {settings.assistantName}...</span>
        </div>
      ) : (
        <ChatMessageList
          messages={messages}
          isTyping={isTyping}
          typingLabel={typingLabel}
          sending={sending}
          hasMore={hasMore}
          loadingMore={loadingMore}
          onLoadMore={handleLoadMore}
          onQuickReply={handleQuickReply}
        />
      )}

      {/* Composer */}
      <ChatMessageInput
        value={inputText}
        onChange={setInputText}
        onSend={handleSendInput}
        onRequestHuman={handleRequestHuman}
        sending={sending}
        disabled={loadingInit || !conversation}
        waitingHuman={conversation?.status === 'waiting_human'}
        humanAssigned={conversation?.status === 'human_assigned'}
        errorMsg={errorMsg}
      />
    </aside>
  );
};
