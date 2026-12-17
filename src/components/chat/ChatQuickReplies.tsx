import React from 'react';
import { ArrowUpRight, Headphones } from 'lucide-react';
import type { WidgetQuickReply } from './chatFrontendTypes';

interface ChatQuickRepliesProps {
  options: WidgetQuickReply[];
  disabled?: boolean;
  onSelect: (option: WidgetQuickReply) => void;
}

export const ChatQuickReplies: React.FC<ChatQuickRepliesProps> = ({
  options,
  disabled,
  onSelect,
}) => {
  if (!options || options.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5 mt-2">
      {options.map((opt, idx) => {
        const isHuman = opt.action === 'human';
        const isNav = opt.action === 'navigate';
        return (
          <button
            key={`${opt.value}-${idx}`}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(opt)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors text-left disabled:opacity-50 ${
              isHuman
                ? 'bg-[#641E16] text-[#FFF9EF] border-[#641E16] hover:bg-[#4A140E]'
                : isNav
                ? 'bg-[#FFF4E5] text-[#9A3412] border-[#E8C59E] hover:bg-[#FDE9CE]'
                : 'bg-[#FFFDF9] text-[#3B2314] border-[#E5D5B8] hover:border-[#D35400] hover:bg-[#FFF4E5]'
            }`}
          >
            {isHuman && <Headphones className="w-3 h-3 shrink-0" />}
            <span>{opt.label}</span>
            {isNav && <ArrowUpRight className="w-3 h-3 shrink-0" />}
          </button>
        );
      })}
    </div>
  );
};
