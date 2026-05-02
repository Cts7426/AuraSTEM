import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { chatWithOllama, checkOllamaStatus } from '../services/ollamaService'
import CameraModal from '../components/CameraModal'
import { Send, Bot, User, Wifi, WifiOff, FlaskConical, Atom, Zap, BookOpen, Camera, AlertTriangle, Microscope, Dna, Ruler } from 'lucide-react'
import './Dashboard.css'

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [ollamaStatus, setOllamaStatus] = useState({ connected: false })
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const [cameraOpen, setCameraOpen] = useState(false)

  useEffect(() => {
    checkConnection()
    const interval = setInterval(checkConnection, 30000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const checkConnection = async () => {
    const status = await checkOllamaStatus()
    setOllamaStatus(status)
  }

  const handleSend = async (text) => {
    const messageText = text || input.trim()
    if (!messageText || isLoading) return

    const userMessage = { role: 'user', content: messageText }
    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    setInput('')
    setIsLoading(true)

    // Add placeholder for assistant message
    setMessages(prev => [...prev, { role: 'assistant', content: '', loading: true }])

    try {
      const response = await chatWithOllama(
        newMessages.map(m => ({ role: m.role, content: m.content })),
        (fullText) => {
          // Remove thinking tags from response for cleaner display
          const cleanText = fullText.replace(/<think>[\s\S]*?<\/think>/g, '').trim()
          setMessages(prev => {
            const updated = [...prev]
            updated[updated.length - 1] = { role: 'assistant', content: cleanText, loading: false }
            return updated
          })
        }
      )
    } catch (err) {
      setMessages(prev => {
        const updated = [...prev]
        updated[updated.length - 1] = {
          role: 'assistant',
          content: `[LOI] Loi ket noi: ${err.message}\n\nHay dam bao Ollama dang chay voi lenh:\n\`ollama serve\``,
          loading: false,
          error: true
        }
        return updated
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleView3D = (formula) => {
    navigate(`/phong-lab?formula=${encodeURIComponent(formula)}`)
  }

  const renderMessageContent = (content) => {
    // Parse [XEM_3D:formula] tags
    const parts = content.split(/(\[XEM_3D:[^\]]+\])/)
    return parts.map((part, i) => {
      const match = part.match(/\[XEM_3D:([^\]]+)\]/)
      if (match) {
        return (
          <button
            key={i}
            className="view-3d-tag"
            onClick={() => handleView3D(match[1])}
          >
            <Microscope size={14} className="inline" /> Xem mo hinh 3D: {match[1]}
          </button>
        )
      }
      return <span key={i}>{part}</span>
    })
  }

  const quickActions = [
    { icon: <FlaskConical size={20} />, label: 'Hoa hoc', prompt: 'Giai thich ve cau truc phan tu nuoc H2O' },
    { icon: <Zap size={20} />, label: 'Vat ly', prompt: 'Giai thich dinh luat bao toan nang luong' },
    { icon: <Dna size={20} />, label: 'Sinh hoc', prompt: 'Giai thich cau truc DNA' },
    { icon: <Ruler size={20} />, label: 'Toan hoc', prompt: 'Giai thich dinh ly Pytago' },
  ]

  const exampleFormulas = [
    'H₂SO₄', 'NaCl', 'C₂H₅OH', 'CH₄', 'CO₂', 'NH₃', 'HNO₃', 'C₆H₁₂O₆'
  ]

  const suggestions = [
    'Axit Sulfuric H₂SO₄ có cấu trúc thế nào?',
    'So sánh liên kết ion và liên kết cộng hóa trị',
    'Giải thích phản ứng trung hòa axit-bazơ',
    'Tại sao kim cương cứng hơn than chì?',
  ]

  return (
    <div className="dashboard">
      <div className="dashboard-topbar">
        <h2>
          <Bot size={20} />
          Trợ lý AuraSTEM
        </h2>
        <div className={`ollama-status ${ollamaStatus.connected ? 'connected' : 'disconnected'}`}>
          <div className={`status-dot ${ollamaStatus.connected ? 'active' : 'inactive'}`}></div>
          {ollamaStatus.connected ? 'DeepSeek R1 đã kết nối' : 'Chưa kết nối Ollama'}
        </div>
      </div>

      <div className="chat-layout">
        {/* Sidebar */}
        <aside className="chat-sidebar">
          <div className="sidebar-section">
            <h3>Lĩnh vực</h3>
            <div className="quick-actions-list">
              {quickActions.map((action, i) => (
                <button
                  key={i}
                  className="quick-action"
                  onClick={() => handleSend(action.prompt)}
                  disabled={isLoading}
                >
                  <span className="qa-icon">{action.icon}</span>
                  {action.label}
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-section">
            <h3>Công thức mẫu</h3>
            <div className="example-formulas">
              {exampleFormulas.map((f, i) => (
                <button
                  key={i}
                  className="formula-chip"
                  onClick={() => handleSend(`Phân tích công thức ${f}`)}
                  disabled={isLoading}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Chat Main */}
        <main className="chat-main">
          <div className="chat-messages">
            {messages.length === 0 ? (
              <div className="chat-welcome">
                <div className="chat-welcome-icon"><Microscope size={48} /></div>
                <h3>Xin chao, {user?.displayName || 'ban'}!</h3>
                <p>
                  Mình là AuraSTEM — trợ lý AI chuyên về STEM.
                  Hãy hỏi mình bất kỳ câu hỏi nào về Hóa học, Vật lý, Sinh học hoặc Toán học!
                </p>
                <div className="welcome-suggestions">
                  {suggestions.map((s, i) => (
                    <button
                      key={i}
                      className="suggestion-chip"
                      onClick={() => handleSend(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, i) => (
                <div key={i} className={`message ${msg.role}`}>
                  <div className="message-avatar">
                    {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                  </div>
                  <div className="message-content">
                    {msg.loading ? (
                      <div className="typing-indicator">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                    ) : (
                      renderMessageContent(msg.content)
                    )}
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="chat-input-area">
            <div className="chat-input-form">
              <div className="chat-input-wrapper">
                <textarea
                  ref={inputRef}
                  className="chat-input"
                  placeholder="Nhập công thức hoặc câu hỏi STEM..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={1}
                  disabled={isLoading}
                  id="chat-input"
                />
              </div>
              <button
                className="chat-camera-btn"
                onClick={() => setCameraOpen(true)}
                title="Quét công thức bằng camera"
                id="camera-open"
              >
                <Camera size={20} />
              </button>
              <button
                className="chat-send-btn"
                onClick={() => handleSend()}
                disabled={!input.trim() || isLoading}
                id="chat-send"
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        </main>
      </div>

      {/* Camera Modal */}
      <CameraModal
        isOpen={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onAskAI={(text) => handleSend(text)}
      />
    </div>
  )
}
