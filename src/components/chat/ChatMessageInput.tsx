import React from 'react';
import { Headphones, Send } from 'lucide-react';

interface ChatMessageInputProps {
  value: string;
  onChange: (val: string) => void;
  onSend: () => void;
  onRequestHuman: () => void;
  sending: boolean;
  disabled?: boolean;
  waitingHuman?: boolean;
  humanAssigned?: boolean;
  errorMsg?: string | null;
}

export const ChatMessageInput: React.FC<ChatMessageInputProps> = ({
  value,
  onChange,
  onSend,
  onRequestHuman,
  sending,
  disabled,
  waitingHuman,
  humanAssigned,
  errorMsg,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!sending && !disabled && value.trim()) {
        onSend();
      }
    }
  };

  return (
    <div className="border-t border-[#E5D5B8] bg-white px-3 py-2.5 space-y-2 shrink-0">
      {errorMsg && (
        <div className="px-2.5 py-1.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-[11px] text-[#991B1B]">
          {errorMsg}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 text-[11px] text-[#6B5E54]">
        <button
          type="button"
          onClick={onRequestHuman}
          disabled={sending || disabled || humanAssigned}
          className="inline-flex items-center gap-1 font-medium text-[#641E16] hover:text-[#D35400] disabled:opacity-50 transition-colors"
        >
          <Headphones className="w-3.5 h-3.5" />
          <span>
            {humanAssigned
              ? 'Connected with human support'
              : waitingHuman
              ? 'Human support requested'
              : 'Request human support'}
          </span>
        </button>
        <span className="text-[10px] text-[#8B7867]">Zero-AI Verified Support</span>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          maxLength={1500}
          placeholder="Ask about Kundli, marriage, pricing..."
          aria-label="Type your support message"
          className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-[#D4C3A8] bg-[#FFFDF9] text-sm text-[#29231F] placeholder:text-[#9C8B7A] focus:outline-none focus:border-[#D35400]"
        />
        <button
          type="button"
          onClick={onSend}
          disabled={sending || disabled || !value.trim()}
          aria-label="Send message"
          className="h-9 px-3.5 rounded-lg bg-[#D35400] hover:bg-[#641E16] text-white inline-flex items-center justify-center transition-colors disabled:opacity-50 shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
