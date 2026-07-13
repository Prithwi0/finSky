import { useState, useRef, useEffect } from 'react'
import { Sparkles, Send } from 'lucide-react'
import ChatBubble from '@/components/ChatBubble'
import { api } from '@/lib/api'

const suggestions = [
  "Where am I overspending?",
  "How much did I spend on UPI this month?",
  "Compare my spending vs last month",
  "Show my top 5 merchants"
]

export default function AskFinSight() {
  const [messages, setMessages] = useState([
    { text: "Hi! I'm FinSight, your personal finance assistant. I've analyzed your June transactions. What would you like to know?", isUser: false }
  ])
  const [conversationHistory, setConversationHistory] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async (text) => {
    if (!text.trim() || isLoading) return
    const userMsg = { text, isUser: true }
    setMessages(prev => [...prev, userMsg])
    setInputValue('')
    setIsLoading(true)
    try {
      const data = await api.sendChatMessage({
        message: text,
        conversationHistory
      })
      const reply = data.reply || data.response
      setMessages(prev => [...prev, { text: reply, isUser: false }])
      setConversationHistory(prev => [
        ...prev,
        { role: "user", content: text },
        { role: "model", content: reply }
      ])
    } catch (error) {
      setMessages(prev => [...prev, {
        text: "Sorry, I'm unable to connect to the backend right now.",
        isUser: false
      }])
    }
    setIsLoading(false)
  }

  return (
    <div className="flex flex-col h-screen max-h-screen">
      {/* Header */}
      <header className="px-8 py-5 border-b border-[#e5e7eb] bg-white flex items-center gap-3 shrink-0">
        <div className="w-10 h-10 rounded-xl bg-[#e1f5ee] flex items-center justify-center">
          <Sparkles size={20} className="text-[#0a8c60]" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[#0f1117]">Ask FinSight</h1>
          <p className="text-xs text-[#6b7280] font-medium mt-0.5">AI-powered finance assistant</p>
        </div>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-8 flex flex-col max-w-4xl mx-auto w-full">
        <div className="flex-1">
          {messages.map((msg, idx) => (
            <ChatBubble key={idx} message={msg.text} isUser={msg.isUser} />
          ))}
          {isLoading && (
            <div className="flex gap-3 mb-4 flex-row">
              <div className="w-8 h-8 rounded-full bg-[#f3f4f6] flex items-center justify-center shrink-0">
                <Sparkles size={16} className="text-[#0a8c60]" />
              </div>
              <div className="bg-[#f3f4f6] rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5 h-11">
                <div className="w-2 h-2 bg-[#9ca3af] rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-2 h-2 bg-[#9ca3af] rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-[#9ca3af] rounded-full animate-bounce"></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="mt-4 pt-4 border-t border-[rgba(0,0,0,0.05)] shrink-0">
          <div className="flex flex-wrap gap-2 mb-4">
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(s)}
                className="text-xs bg-white border border-[#e5e7eb] px-3 py-1.5 rounded-full text-[#374151] hover:border-[#0a8c60] hover:text-[#0a8c60] transition-colors"
              >
                {s}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(inputValue) }}
            className="flex items-center gap-2 bg-white border border-[#e5e7eb] rounded-xl p-2 focus-within:border-[#0a8c60] focus-within:ring-1 focus-within:ring-[#0a8c60] transition-shadow"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask anything about your finances..."
              className="flex-1 bg-transparent px-3 py-2 text-sm focus:outline-none"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className="bg-[#0a8c60] text-white p-2 rounded-lg hover:bg-[#08734f] disabled:opacity-50 transition-colors"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
