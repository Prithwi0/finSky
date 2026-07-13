import { Sparkles, UserCircle } from 'lucide-react'

export default function ChatBubble({ message, isUser, timestamp }) {
  return (
    <div className={`flex gap-3 mb-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      {isUser ? (
        <div className="w-8 h-8 rounded-full bg-[#e1f5ee] flex items-center justify-center shrink-0">
          <UserCircle size={20} className="text-[#0a8c60]" />
        </div>
      ) : (
        <div className="w-8 h-8 rounded-full bg-[#f3f4f6] flex items-center justify-center shrink-0">
          <Sparkles size={16} className="text-[#0a8c60]" />
        </div>
      )}

      {/* Bubble */}
      <div
        className={`max-w-[80%] px-4 py-3 ${
          isUser
            ? 'bg-[#0a8c60] text-white rounded-2xl rounded-tr-sm'
            : 'bg-[#f3f4f6] text-[#0f1117] rounded-2xl rounded-tl-sm'
        }`}
      >
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message}</p>
        {timestamp && (
          <p className={`text-xs mt-1 ${isUser ? 'text-[rgba(255,255,255,0.7)]' : 'text-[#6b7280]'}`}>
            {timestamp}
          </p>
        )}
      </div>
    </div>
  )
}
