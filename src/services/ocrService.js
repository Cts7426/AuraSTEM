/**
 * OCR Service — uses the browser camera and processes text with LLM
 * For MVP, we use image upload + LLM-based formula extraction
 * (Tesseract.js can be added later for full browser-based OCR)
 */

import { queryOllama } from './ollamaService'

const EXTRACT_PROMPT = `Phân tích văn bản sau được trích xuất từ ảnh. 
Tìm và trả về tất cả các công thức hóa học, phương trình, hoặc khái niệm STEM.
Trả về dưới dạng JSON array:
[{"formula": "H2SO4", "type": "chemical", "name_vi": "Axit Sulfuric"}]
Chỉ trả về JSON, không giải thích thêm.

Văn bản: `

/**
 * Open camera and capture image (returns base64 data URL)
 */
export async function captureFromCamera() {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video')
    const canvas = document.createElement('canvas')

    navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
    })
    .then(stream => {
      video.srcObject = stream
      video.play()

      // Wait for video to be ready
      video.onloadedmetadata = () => {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight

        // Capture after brief delay for focus
        setTimeout(() => {
          const ctx = canvas.getContext('2d')
          ctx.drawImage(video, 0, 0)

          // Stop camera
          stream.getTracks().forEach(t => t.stop())

          const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
          resolve(dataUrl)
        }, 500)
      }
    })
    .catch(reject)
  })
}

/**
 * Process captured/uploaded image text through LLM for formula extraction
 */
export async function extractFormulasFromText(text) {
  try {
    const response = await queryOllama(EXTRACT_PROMPT + text)
    // Try to parse JSON from response
    const jsonMatch = response.match(/\[[\s\S]*?\]/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
    return []
  } catch (err) {
    console.error('Lỗi trích xuất công thức:', err)
    return []
  }
}

/**
 * Read file as data URL
 */
export function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
