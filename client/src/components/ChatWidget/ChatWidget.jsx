import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Bot, X, SendHorizontal, Sparkles, RefreshCw, MessageSquare } from 'lucide-react'
import { streamChatbot } from '../../services/chatbot.service.js'
import { chatWindowVariants, chatBubble, staggerContainer } from '../../utils/motion.js'

/* ── 3-dot typing indicator ── */
function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 w-fit">
      <span className="h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-dot1 inline-block" />
      <span className="h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-dot2 inline-block" />
      <span className="h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-dot3 inline-block" />
    </div>
  )
}

/* ── Message bubble ── */
function MessageBubble({ message, isLast, isLoading }) {
  const isUser = message.role === 'user'
  return (
    <motion.div
      variants={chatBubble}
      initial="hidden"
      animate="show"
      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      {!isUser && (
        <div className="h-7 w-7 flex-shrink-0 flex items-center justify-center rounded-full bg-indigo-600 mr-2 mt-auto shadow-xs">
          <Sparkles className="h-3.5 w-3.5 text-white" />
        </div>
      )}
      <div
        className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed
          ${isUser
            ? 'bg-indigo-600 text-white rounded-br-sm shadow-sm'
            : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-sm border border-slate-200/50 dark:border-slate-700/60'
          }`}
      >
        {isLast && isLoading && !message.text
          ? <TypingIndicator />
          : <span className="whitespace-pre-wrap">{message.text}</span>
        }
      </div>
    </motion.div>
  )
}

const QUICK_PROMPTS = [
  'Laptop văn phòng dưới 15 triệu',
  'Build PC gaming 20 triệu',
  'So sánh i5 vs Ryzen 5',
]

export default function ChatWidget() {
  const location = useLocation()
  const [open,     setOpen]     = useState(false)
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Xin chào! Tôi là trợ lý AI của LAPTOPAI 👋\nBạn cần tư vấn laptop, build PC hay linh kiện nào?' }
  ])
  const [loading, setLoading] = useState(false)

  const bottomRef   = useRef(null)
  const inputRef    = useRef(null)
  const scrollRef   = useRef(null)

  /* ── Smooth auto-scroll on new message ── */
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top:      scrollRef.current.scrollHeight,
        behavior: 'smooth',
      })
    }
  }, [messages])

  /* ── Focus input when opened ── */
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 350)
  }, [open])

  /* ── Listen to external trigger ── */
  useEffect(() => {
    const handleOpenChat = () => setOpen(true)
    window.addEventListener('open-chat-widget', handleOpenChat)
    return () => window.removeEventListener('open-chat-widget', handleOpenChat)
  }, [])

  const handleSend = async (text) => {
    const content = (text || question).trim()
    if (!content) return
    setQuestion('')
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: content },
      { role: 'bot', text: '' },
    ])
    setLoading(true)

    let responseText = ''
    try {
      await streamChatbot(content, (chunk) => {
        responseText += chunk
        setMessages((prev) => {
          const copy = [...prev]
          copy[copy.length - 1] = { role: 'bot', text: responseText }
          return copy
        })
      })
    } catch {
      setMessages((prev) => {
        const copy = [...prev]
        copy[copy.length - 1] = {
          role: 'bot',
          text: 'Hiện không thể kết nối chatbot. Vui lòng thử lại sau.',
        }
        return copy
      })
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setMessages([{ role: 'bot', text: 'Xin chào! Tôi là trợ lý AI của LAPTOPAI 👋\nBạn cần tư vấn laptop, build PC hay linh kiện nào?' }])
  }

  // Ẩn popup chat widget khi người dùng đang ở trang chatbot toàn màn hình
  if (location.pathname === '/chatbot') {
    return null
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-7 sm:right-7">

      {/* ── Chat Window ── */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="chat-window"
            id="chat-widget-window"
            variants={chatWindowVariants}
            initial="hidden"
            animate="show"
            exit="exit"
            className="h-[min(520px,calc(100dvh-8rem))] w-[min(calc(100vw-2rem),380px)] overflow-hidden rounded-2xl bg-white dark:bg-slate-900
                       border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col"
            style={{ transformOrigin: 'bottom right' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <div className="h-9 w-9 flex items-center justify-center rounded-xl bg-indigo-600 shadow-brand-md">
                    <Bot className="h-4.5 w-4.5 text-white" />
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">LAPTOPAI Assistant</p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">AI tư vấn phần cứng · Đang trực tuyến</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={handleReset}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                  title="Cuộc trò chuyện mới"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-4 py-4 space-y-3 scroll-smooth bg-slate-50/50 dark:bg-slate-950/40"
            >
              {messages.map((msg, i) => (
                <MessageBubble
                  key={i}
                  message={msg}
                  isLast={i === messages.length - 1}
                  isLoading={loading}
                />
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Quick prompts (shown only at start) */}
            {messages.length <= 1 && (
              <div className="px-4 pb-2 flex flex-wrap gap-1.5 bg-slate-50/50 dark:bg-slate-950/40">
                {QUICK_PROMPTS.map((p) => (
                  <button
                    key={p}
                    onClick={() => handleSend(p)}
                    className="text-[11px] px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400
                               border border-indigo-100 dark:border-indigo-800/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors"
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <form
              onSubmit={(e) => { e.preventDefault(); handleSend() }}
              className="border-t border-slate-100 dark:border-slate-800 p-3 bg-white dark:bg-slate-900"
            >
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700
                              bg-slate-50 dark:bg-slate-800/80 px-3 py-2 focus-within:border-indigo-500 focus-within:ring-2
                              focus-within:ring-indigo-100 dark:focus-within:ring-indigo-950/50 transition-all duration-200">
                <input
                  ref={inputRef}
                  className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 dark:text-white outline-none
                             placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="VD: Laptop gaming dưới 25 triệu..."
                  disabled={loading}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      handleSend()
                    }
                  }}
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{  scale: 0.95 }}
                  type="submit"
                  disabled={loading || !question.trim()}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600
                             text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed
                             hover:bg-indigo-700 flex-shrink-0 shadow-xs"
                >
                  <SendHorizontal className="h-3.5 w-3.5" />
                </motion.button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Launcher Button ── */}
      <div className="relative group">
        {/* Breathing pulse ring */}
        {!open && (
          <motion.div
            animate={{ scale: [1, 1.25, 1.25], opacity: [0.4, 0, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeOut' }}
            className="absolute inset-0 rounded-full bg-brand"
          />
        )}
        <motion.button
          type="button"
          onClick={() => setOpen((v) => !v)}
          animate={!open ? { scale: [1, 1.03, 1] } : { scale: 1 }}
          transition={!open
            ? { duration: 3, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.2 }
          }
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.95 }}
          className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full sm:h-[72px] sm:w-[72px]
                     bg-brand text-white shadow-brand-md transition-colors hover:bg-brand-700"
          title={open ? 'Đóng chat AI' : 'Tư vấn AI'}
          aria-label={open ? 'Đóng chat AI' : 'Mở chat AI'}
          aria-expanded={open}
          aria-controls={open ? 'chat-widget-window' : undefined}
        >
          <AnimatePresence mode="wait">
            {open ? (
              <motion.span key="x"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0,   opacity: 1 }}
                exit={{    rotate: 90,  opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <X aria-hidden="true" className="h-6 w-6 sm:h-8 sm:w-8" />
              </motion.span>
            ) : (
              <motion.span key="bot"
                initial={{ rotate: 90, opacity: 0 }}
                animate={{ rotate: 0,  opacity: 1 }}
                exit={{    rotate: -90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Bot aria-hidden="true" className="h-6 w-6 sm:h-8 sm:w-8" />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  )
}
