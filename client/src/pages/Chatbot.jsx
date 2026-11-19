import { useState, useRef, useEffect } from 'react'
import { askChatbot, streamChatbot, trainChatbot } from '../services/chatbot.service.js'
import {
  Bot, SendHorizontal, Sparkles, User, Trash2, Copy, Check,
  Cpu, ShieldCheck, Laptop, HelpCircle, ChevronDown, ChevronUp, Database
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { motion, AnimatePresence } from 'framer-motion'
import { fadeSlideUp, EASE_PREMIUM } from '../utils/motion.js'

const QUICK_PROMPTS = [
  { label: 'Tư vấn PC Gaming 20 triệu', icon: Cpu, query: 'Tư vấn cấu hình PC gaming khoảng 20 triệu chơi mượt GTA V, Valorant, Cyberpunk' },
  { label: 'Laptop sinh viên IT dưới 18 triệu', icon: Laptop, query: 'Gợi ý laptop phù hợp cho sinh viên Công nghệ thông tin tầm giá 15 - 18 triệu' },
  { label: 'Chính sách bảo hành & 1 đổi 1', icon: ShieldCheck, query: 'Chính sách bảo hành và điều kiện 1 đổi 1 tại TechShop như thế nào?' },
  { label: 'Cấu hình đồ họa & Render 3D', icon: Sparkles, query: 'Tư vấn cấu hình máy tính làm thiết kế đồ họa 3D, Premiere và Blender tầm 30 triệu' },
]

export default function Chatbot() {
  const { user } = useAuth()
  const { addToast } = useToast()
  const isAdmin = user?.role === 'admin'

  const [question, setQuestion] = useState('')
  const [training, setTraining] = useState('')
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: 'Xin chào! Tôi là Trợ lý AI của LAPTOPAI. Tôi có thể giúp bạn tư vấn cấu hình PC tối ưu chi phí, gợi ý laptop phù hợp nhu cầu, tra cứu chính sách bảo hành hoặc giải đáp kỹ thuật phần cứng.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ])
  const [loading, setLoading] = useState(false)
  const [copiedIndex, setCopiedIndex] = useState(null)
  const [showAdminRag, setShowAdminRag] = useState(false)
  const [trainStatus, setTrainStatus] = useState('')
  const [trainLoading, setTrainLoading] = useState(false)

  const messagesEndRef = useRef(null)
  const textareaRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, loading])

  const handleSend = async (queryText) => {
    const textToSend = queryText || question
    if (!textToSend.trim() || loading) return

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    setMessages(prev => [...prev, { role: 'user', text: textToSend.trim(), timestamp: timeStr }])
    setQuestion('')
    setLoading(true)

    try {
      let accumulated = ''
      // Add empty bot placeholder
      setMessages(prev => [...prev, { role: 'bot', text: '', timestamp: timeStr }])

      await streamChatbot(textToSend.trim(), (chunk) => {
        accumulated += chunk
        setMessages(prev => {
          const next = [...prev]
          next[next.length - 1] = {
            role: 'bot',
            text: accumulated,
            timestamp: timeStr
          }
          return next
        })
      })

      // Fallback if stream was empty
      if (!accumulated) {
        const res = await askChatbot(textToSend.trim())
        setMessages(prev => {
          const next = [...prev]
          next[next.length - 1] = {
            role: 'bot',
            text: res.answer || 'Xin lỗi, tôi chưa tìm thấy câu trả lời phù hợp.',
            timestamp: timeStr
          }
          return next
        })
      }
    } catch (err) {
      setMessages(prev => [
        ...prev.slice(0, -1),
        {
          role: 'bot',
          text: 'Rất tiếc, đã có lỗi kết nối đến máy chủ AI. Vui lòng thử lại sau ít giây.',
          timestamp: timeStr,
          isError: true
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text)
    setCopiedIndex(idx)
    addToast('Đã sao chép câu trả lời vào clipboard', 'success')
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  const handleClearHistory = () => {
    setMessages([
      {
        role: 'bot',
        text: 'Lịch sử trò chuyện đã được làm mới. Bạn cần hỗ trợ gì tiếp theo?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ])
    addToast('Đã xóa lịch sử trò chuyện', 'info')
  }

  const handleTrain = async () => {
    const lines = training
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean)
    if (lines.length === 0) return
    setTrainLoading(true)
    setTrainStatus('')
    try {
      await trainChatbot(lines)
      setTraining('')
      setTrainStatus(`Đã nạp thành công ${lines.length} đoạn kiến thức mới vào AI Vector DB!`)
      addToast('Nạp kiến thức mới vào Chatbot thành công', 'success')
    } catch (err) {
      setTrainStatus('Không thể nạp dữ liệu. Vui lòng kiểm tra quyền Admin hoặc kết nối server.')
      addToast('Lỗi nạp kiến thức', 'error')
    } finally {
      setTrainLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="page-container py-8 max-w-5xl mx-auto space-y-6">
      {/* Header bar */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_PREMIUM }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-surface-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card transition-colors"
      >
        <div className="flex items-center gap-3.5">
          <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-brand text-white shadow-brand-md">
            <Bot className="h-6 w-6" />
            <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white dark:border-slate-900 bg-emerald-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-ink dark:text-white">TechShop AI Copilot</h1>
              <span className="badge badge-success text-[10px]">Trực tuyến 24/7</span>
            </div>
            <p className="text-xs text-ink-muted dark:text-slate-400">Trí tuệ nhân tạo tư vấn phần cứng, tương thích và chính sách bán hàng</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isAdmin && (
            <button
              onClick={() => setShowAdminRag(prev => !prev)}
              className={`btn btn-sm ${showAdminRag ? 'btn-primary' : 'btn-outline'} text-xs`}
            >
              <Database className="h-3.5 w-3.5" />
              <span>Nạp dữ liệu RAG</span>
              {showAdminRag ? <ChevronUp className="h-3.5 w-3.5 ml-1" /> : <ChevronDown className="h-3.5 w-3.5 ml-1" />}
            </button>
          )}

          <button
            onClick={handleClearHistory}
            className="btn btn-outline btn-sm text-xs text-ink-muted dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400"
            title="Làm mới hội thoại"
          >
            <Trash2 className="h-3.5 w-3.5" /> Xóa hội thoại
          </button>
        </div>
      </motion.div>

      {/* Admin RAG Knowledge Accordion */}
      <AnimatePresence>
        {isAdmin && showAdminRag && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden rounded-2xl border border-brand-200 dark:border-brand-900 bg-brand-50/30 dark:bg-brand-950/30 p-5 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-brand dark:text-brand-300">
                <Sparkles className="h-5 w-5" />
                <h3 className="font-bold text-sm">Quản trị viên: Nạp dữ liệu Vector RAG</h3>
              </div>
              <span className="text-[11px] text-brand-600 dark:text-brand-400 font-medium">Chỉ tài khoản Admin mới có quyền</span>
            </div>
            <p className="text-xs text-ink-muted dark:text-slate-400 leading-relaxed">
              Mỗi dòng là một đoạn tri thức mới (ví dụ: chính sách khuyến mãi tuần này, thông tin dòng CPU mới ra mắt...). Chatbot sẽ lập tức nhúng vào cơ sở tri thức để trả lời khách hàng.
            </p>
            <textarea
              className="input text-xs font-mono"
              rows={4}
              value={training}
              onChange={e => setTraining(e.target.value)}
              placeholder="VD: TechShop tặng balo chống sốc cho tất cả đơn hàng laptop Gaming từ ngày 20/10.&#10;Bảo hành pin laptop 12 tháng, thay thế miễn phí trong 30 ngày đầu."
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-positive-700 dark:text-emerald-400 font-semibold">{trainStatus}</span>
              <button
                onClick={handleTrain}
                disabled={trainLoading || !training.trim()}
                className="btn btn-primary btn-sm text-xs"
              >
                {trainLoading ? 'Đang nạp...' : 'Nạp tri thức mới'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Conversation Box */}
      <div className="rounded-2xl border border-surface-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-card flex flex-col min-h-[520px] max-h-[680px] transition-colors">
        {/* Messages scroll area */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {messages.map((msg, index) => {
            const isUser = msg.role === 'user'
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={`flex gap-3 items-start ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {/* Avatar */}
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold shadow-sm ${
                    isUser
                      ? 'bg-brand text-white'
                      : 'bg-gradient-to-br from-cyan-500 to-indigo-600 text-white'
                  }`}
                >
                  {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>

                {/* Bubble Container */}
                <div className={`flex flex-col max-w-[82%] sm:max-w-[75%] ${isUser ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm relative group ${
                      isUser
                        ? 'bg-brand text-white rounded-tr-none'
                        : msg.isError
                        ? 'bg-red-50 dark:bg-red-950/60 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800 rounded-tl-none'
                        : 'bg-surface-50 dark:bg-slate-800 text-ink dark:text-slate-100 border border-surface-200/80 dark:border-slate-700 rounded-tl-none'
                    }`}
                  >
                    <p className="whitespace-pre-line select-text font-normal">{msg.text}</p>

                    {/* Copy button for bot response */}
                    {!isUser && msg.text && (
                      <button
                        onClick={() => handleCopy(msg.text, index)}
                        className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md bg-white/80 dark:bg-slate-700/80 hover:bg-white dark:hover:bg-slate-700 text-ink-muted dark:text-slate-300 hover:text-brand dark:hover:text-cyan-400 shadow-xs"
                        title="Sao chép nội dung"
                      >
                        {copiedIndex === index ? <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" /> : <Copy className="h-3 w-3" />}
                      </button>
                    )}
                  </div>

                  {/* Timestamp */}
                  <span className="text-[10px] text-ink-faint dark:text-slate-400 mt-1 px-1">
                    {msg.timestamp || ''}
                  </span>
                </div>
              </motion.div>
            )
          })}

          {/* Typing Indicator */}
          {loading && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 text-white shadow-sm">
                <Bot className="h-4 w-4" />
              </div>
              <div className="rounded-2xl rounded-tl-none bg-surface-100 dark:bg-slate-800 border border-surface-200 dark:border-slate-700 px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-cyan-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="h-2 w-2 rounded-full bg-cyan-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="h-2 w-2 rounded-full bg-cyan-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                  <span className="text-xs text-ink-muted dark:text-slate-300 ml-2 font-medium">AI đang xử lý thông tin...</span>
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick prompt suggestions */}
        <div className="px-5 py-3 border-t border-surface-100 dark:border-slate-800 bg-surface-50/50 dark:bg-slate-900/60 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-bold text-ink-muted dark:text-slate-400 shrink-0 flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-brand dark:text-cyan-400" /> Gợi ý:
          </span>
          {QUICK_PROMPTS.map((prompt, idx) => {
            const PromptIcon = prompt.icon
            return (
              <button
                key={idx}
                onClick={() => handleSend(prompt.query)}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-full border border-surface-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1 text-xs text-ink dark:text-slate-200 font-medium hover:border-brand hover:text-brand dark:hover:border-cyan-400 dark:hover:text-cyan-400 hover:shadow-xs transition-all shrink-0 cursor-pointer disabled:opacity-50"
              >
                <PromptIcon className="h-3 w-3 text-brand dark:text-cyan-400" />
                <span>{prompt.label}</span>
              </button>
            )
          })}
        </div>

        {/* Chat input box */}
        <div className="p-4 border-t border-surface-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
            className="flex items-center gap-3 relative"
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={question}
              onChange={e => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Nhập câu hỏi hoặc yêu cầu tư vấn... (Nhấn Enter để gửi)"
              className="input pr-14 py-3 resize-none text-sm leading-normal max-h-32"
            />

            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="absolute right-2 flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white shadow-brand-md hover:bg-brand-700 disabled:opacity-40 disabled:hover:bg-brand transition-all cursor-pointer"
              title="Gửi câu hỏi"
            >
              <SendHorizontal className="h-4 w-4" />
            </button>
          </form>
          <div className="flex items-center justify-between text-[11px] text-ink-faint dark:text-slate-400 mt-2 px-1">
            <span>Mẹo: Nhấn Enter để gửi câu hỏi, Shift + Enter để xuống dòng</span>
            <span>LAPTOPAI Engine v2.0</span>
          </div>
        </div>
      </div>
    </div>
  )
}
