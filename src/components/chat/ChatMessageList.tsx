import React, { useEffect, useRef } from 'react';
import { CheckCircle2, Sparkles, UserCheck } from 'lucide-react';
import type { WidgetChatMessage, WidgetQuickReply } from './chatFrontendTypes';
import { ChatQuickReplies } from './ChatQuickReplies';

interface ChatMessageListProps {
  messages: WidgetChatMessage[];
  isTyping: boolean;
  typingLabel?: string;
  sending: boolean;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
  onQuickReply: (opt: WidgetQuickReply) => void;
}

function formatMessageTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export const ChatMessageList: React.FC<ChatMessageListProps> = ({
  messages,
  isTyping,
  typingLabel,
  sending,
  hasMore,
  loadingMore,
  onLoadMore,
  onQuickReply,
}) => {
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const lastMsgId = messages[messages.length - 1]?.id;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [lastMsgId, isTyping]);

  return (
    <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 bg-[#FFF9EF]">
      {hasMore && (
        <div className="flex justify-center">
          <button
            type="button"
            disabled={loadingMore}
            onClick={onLoadMore}
            className="px-3 py-1 rounded-md border border-[#E5D5B8] bg-white text-[11px] font-medium text-[#6B5E54] hover:text-[#641E16] hover:border-[#D35400] disabled:opacity-50"
          >
            {loadingMore ? 'Loading earlier messages...' : 'Load earlier messages'}
          </button>
        </div>
      )}

      {messages.map((msg, idx) => {
        if (msg.messageType === 'internal_note') return null;

        const isVisitor = msg.senderType === 'visitor';
        const isSystem = msg.senderType === 'system';
        const isAgent = msg.senderType === 'agent';
        const isConfirmation = msg.messageType === 'confirmation';
        const isLatestMessage = idx === messages.length - 1;
        const quickReplies = Array.isArray(msg.metadata?.quickReplies)
          ? msg.metadata.quickReplies
          : [];

        if (isSystem) {
          return (
            <div key={msg.id} className="flex justify-center my-1">
              <div className="px-3 py-1.5 rounded-lg bg-[#FAF1E2] border border-[#E5D5B8] text-[11px] text-[#5C4A3B] text-center max-w-[90%]">
                {msg.messageText}
              </div>
            </div>
          );
        }

        return (
          <div
            key={msg.id}
            className={`flex flex-col ${isVisitor ? 'items-end' : 'items-start'}`}
          >
            {!isVisitor && (
              <div className="flex items-center gap-1.5 mb-1 px-1">
                {isAgent ? (
                  <UserCheck className="w-3 h-3 text-[#0F766E]" />
                ) : (
                  <Sparkles className="w-3 h-3 text-[#D35400]" />
                )}
                <span className="text-[11px] font-semibold text-[#5C4A3B]">
                  {msg.metadata?.senderName || (isAgent ? 'Support Specialist' : 'Dasha Marg Guide')}
                </span>
              </div>
            )}

            <div
              className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-xs whitespace-pre-line ${
                isVisitor
                  ? 'bg-[#641E16] text-[#FFF9EF] rounded-br-xs'
                  : isConfirmation
                  ? 'bg-[#F0FDF4] text-[#14532D] border border-[#86EFAC] rounded-bl-xs'
                  : isAgent
                  ? 'bg-white text-[#29231F] border border-[#99F6E4] rounded-bl-xs'
                  : 'bg-white text-[#29231F] border border-[#E5D5B8] rounded-bl-xs'
              }`}
            >
              {isConfirmation && (
                <div className="flex items-center gap-1.5 font-semibold text-xs text-[#15803D] mb-1">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Enquiry Confirmed</span>
                </div>
              )}
              <div>{msg.messageText}</div>
            </div>

            {!isVisitor && quickReplies.length > 0 && isLatestMessage && (
              <div className="max-w-[94%]">
                <ChatQuickReplies
                  options={quickReplies}
                  disabled={sending}
                  onSelect={onQuickReply}
                />
              </div>
            )}

            <span className="text-[10px] text-[#8B7867] mt-1 px-1 tabular-nums">
              {formatMessageTime(msg.createdAt)}
            </span>
          </div>
        );
      })}

      {isTyping && (
        <div className="flex flex-col items-start">
          <span className="text-[11px] font-medium text-[#6B5E54] mb-1 px-1">
            {typingLabel || 'Assistant is typing...'}
          </span>
          <div className="bg-white border border-[#E5D5B8] rounded-xl rounded-bl-xs px-3.5 py-2.5 inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D35400] animate-bounce [animation-delay:-0.3s]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D35400] animate-bounce [animation-delay:-0.15s]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#D35400] animate-bounce" />
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
};
