const OLLAMA_URL = import.meta.env.VITE_OLLAMA_URL || 'http://localhost:11434'
const MODEL = import.meta.env.VITE_OLLAMA_MODEL || 'deepseek-r1:7b'

const SYSTEM_PROMPT = `Bạn là AuraSTEM — trợ lý AI chuyên về giáo dục STEM cho học sinh Việt Nam. 

Nhiệm vụ của bạn:
1. Trả lời câu hỏi về Hóa học, Vật lý, Sinh học, Toán học bằng tiếng Việt.
2. Khi nhận được công thức hóa học, hãy giải thích tính chất, cấu trúc, và ứng dụng.
3. Khi có thể, hãy đề xuất xem mô hình 3D bằng cách trả về tag: [XEM_3D:formula] (ví dụ: [XEM_3D:H2SO4])
4. Luôn trả lời chính xác, dựa trên kiến thức khoa học chuẩn xác.
5. Sử dụng ngôn ngữ dễ hiểu, phù hợp với học sinh THPT.
6. Luôn trả lời bằng tiếng Việt.`

/**
 * Check if Ollama is running and accessible
 */
export async function checkOllamaStatus() {
  try {
    const res = await fetch(`${OLLAMA_URL}/api/tags`, {
      signal: AbortSignal.timeout(3000)
    })
    if (!res.ok) return { connected: false, error: 'Không thể kết nối Ollama' }
    const data = await res.json()
    const hasModel = data.models?.some(m => m.name.includes('deepseek-r1'))
    return {
      connected: true,
      hasModel,
      models: data.models?.map(m => m.name) || []
    }
  } catch {
    return { connected: false, error: 'Ollama chưa chạy. Hãy khởi động Ollama trước.' }
  }
}

/**
 * Send a chat message to Ollama and get streaming response
 */
export async function chatWithOllama(messages, onChunk) {
  const payload = {
    model: MODEL,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      ...messages
    ],
    stream: true
  }

  const res = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })

  if (!res.ok) {
    throw new Error(`Ollama lỗi: ${res.status} ${res.statusText}`)
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let fullResponse = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    const chunk = decoder.decode(value, { stream: true })
    const lines = chunk.split('\n').filter(l => l.trim())

    for (const line of lines) {
      try {
        const json = JSON.parse(line)
        if (json.message?.content) {
          fullResponse += json.message.content
          if (onChunk) onChunk(fullResponse, json.message.content)
        }
      } catch {
        // skip malformed JSON chunks
      }
    }
  }

  return fullResponse
}

/**
 * Send a single prompt (non-streaming) for structured extraction
 */
export async function queryOllama(prompt) {
  const res = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt }
      ],
      stream: false
    })
  })

  if (!res.ok) {
    throw new Error(`Ollama lỗi: ${res.status}`)
  }

  const data = await res.json()
  return data.message?.content || ''
}
