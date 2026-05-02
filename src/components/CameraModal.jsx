import { useState, useRef, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { captureFromCamera, extractFormulasFromText } from '../services/ocrService'
import { findMolecule } from '../services/knowledgeService'
import { X, Camera, Upload, Zap, Box, Brain, RotateCcw, ScanLine, AlertTriangle, Search, FolderOpen } from 'lucide-react'
import './CameraModal.css'

export default function CameraModal({ isOpen, onClose, onAskAI }) {
  const [tab, setTab] = useState('camera') // 'camera' | 'upload'
  const [cameraActive, setCameraActive] = useState(false)
  const [capturedImage, setCapturedImage] = useState(null)
  const [uploadedImage, setUploadedImage] = useState(null)
  const [processing, setProcessing] = useState(false)
  const [results, setResults] = useState([])
  const [manualInput, setManualInput] = useState('')
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState(null)

  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const navigate = useNavigate()

  // Cleanup camera on unmount or close
  useEffect(() => {
    return () => stopCamera()
  }, [])

  useEffect(() => {
    if (!isOpen) {
      stopCamera()
      setCapturedImage(null)
      setUploadedImage(null)
      setResults([])
      setProcessing(false)
      setManualInput('')
      setError(null)
    }
  }, [isOpen])

  // Auto-start camera when switching to camera tab
  useEffect(() => {
    if (isOpen && tab === 'camera' && !capturedImage) {
      startCamera()
    } else if (tab === 'upload') {
      stopCamera()
    }
  }, [tab, isOpen, capturedImage])

  const startCamera = async () => {
    try {
      setError(null)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play()
      }
      setCameraActive(true)
    } catch (err) {
      console.error('Camera error:', err)
      setError('Không thể truy cập camera. Hãy kiểm tra quyền truy cập.')
      setCameraActive(false)
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    setCameraActive(false)
  }

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0)

    const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
    setCapturedImage(dataUrl)
    stopCamera()
  }

  const handleRetake = () => {
    setCapturedImage(null)
    setResults([])
    setError(null)
    startCamera()
  }

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    processFile(file)
  }

  const processFile = (file) => {
    if (!file.type.startsWith('image/')) {
      setError('Vui lòng chọn file ảnh (JPG, PNG, etc.)')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setUploadedImage(reader.result)
      setResults([])
      setError(null)
    }
    reader.readAsDataURL(file)
  }

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setDragging(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) processFile(file)
  }, [])

  const handleProcess = async () => {
    setProcessing(true)
    setError(null)

    try {
      // For MVP, we simulate OCR + LLM extraction
      // In production, this would send the image to Tesseract.js then LLM
      const extracted = await extractFormulasFromText(
        'Ảnh chụp có chứa công thức hóa học. Hãy phân tích và trích xuất.'
      )

      if (extracted && extracted.length > 0) {
        // Enrich results with knowledge base data
        const enriched = extracted.map(item => {
          const known = findMolecule(item.formula)
          return {
            ...item,
            inDatabase: !!known,
            name_vi: known?.name_vi || item.name_vi || '',
            molecular_weight: known?.molecular_weight || null
          }
        })
        setResults(enriched)
      } else {
        setResults([])
      }
    } catch (err) {
      console.error('Processing error:', err)
      setError('Lỗi xử lý ảnh. Đảm bảo Ollama đang chạy.')
    } finally {
      setProcessing(false)
    }
  }

  const handleManualSearch = () => {
    const formula = manualInput.trim()
    if (!formula) return

    const found = findMolecule(formula)
    if (found) {
      setResults([{
        formula: found.formula,
        name_vi: found.name_vi,
        type: 'chemical',
        inDatabase: true,
        molecular_weight: found.molecular_weight
      }])
    } else {
      setResults([{
        formula: formula,
        name_vi: '',
        type: 'chemical',
        inDatabase: false
      }])
    }
    setManualInput('')
  }

  const handleView3D = (formula) => {
    onClose()
    navigate(`/phong-lab?formula=${encodeURIComponent(formula)}`)
  }

  const handleAskAbout = (formula) => {
    onClose()
    if (onAskAI) {
      onAskAI(`Phân tích chi tiết công thức ${formula}`)
    }
  }

  if (!isOpen) return null

  return (
    <div className="camera-overlay" id="camera-modal">
      <div className="camera-overlay-bg" onClick={onClose} />
      <div className="camera-modal">
        {/* Header */}
        <div className="camera-header">
          <h3>
            <Camera size={20} />
            Quét Công thức
          </h3>
          <button className="camera-close-btn" onClick={onClose} id="camera-close">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="camera-body">
          {/* Tabs */}
          <div className="camera-tabs">
            <button
              className={`camera-tab ${tab === 'camera' ? 'active' : ''}`}
              onClick={() => setTab('camera')}
            >
              <Camera size={16} />
              Camera
            </button>
            <button
              className={`camera-tab ${tab === 'upload' ? 'active' : ''}`}
              onClick={() => setTab('upload')}
            >
              <Upload size={16} />
              Tải ảnh lên
            </button>
          </div>

          {/* Camera Tab */}
          {tab === 'camera' && (
            <>
              <div className="camera-preview-area">
                {capturedImage ? (
                  <img src={capturedImage} alt="Captured" />
                ) : cameraActive ? (
                  <>
                    <video ref={videoRef} autoPlay playsInline muted />
                    <div className="viewfinder-corners" />
                    <div className="viewfinder-corners viewfinder-bottom" />
                    <div className="scanner-line" />
                  </>
                ) : (
                  <div className="camera-preview-placeholder">
                    <div className="placeholder-icon"><Camera size={36} /></div>
                    <p>{error || 'Đang khởi động camera...'}</p>
                  </div>
                )}
                <canvas ref={canvasRef} style={{ display: 'none' }} />
              </div>

              <div className="camera-actions">
                {capturedImage ? (
                  <>
                    <button className="retake-btn" onClick={handleRetake}>
                      <RotateCcw size={18} />
                    </button>
                    <button
                      className="capture-btn"
                      onClick={handleProcess}
                      disabled={processing}
                    >
                      {processing ? (
                        <>
                          <div className="spinner" />
                          Đang xử lý...
                        </>
                      ) : (
                        <>
                          <Zap size={18} />
                          Phân tích ảnh
                        </>
                      )}
                    </button>
                  </>
                ) : (
                  <button
                    className="capture-btn"
                    onClick={handleCapture}
                    disabled={!cameraActive}
                  >
                    <Camera size={18} />
                    Chụp ảnh
                  </button>
                )}
              </div>
            </>
          )}

          {/* Upload Tab */}
          {tab === 'upload' && (
            <>
              {uploadedImage ? (
                <div className="camera-preview-area">
                  <div className="upload-preview">
                    <img src={uploadedImage} alt="Uploaded" />
                  </div>
                </div>
              ) : (
                <div
                  className={`upload-area ${dragging ? 'dragging' : ''}`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <div className="upload-icon"><FolderOpen size={36} /></div>
                  <div className="upload-text">
                    Kéo thả ảnh vào đây hoặc click để chọn
                  </div>
                  <div className="upload-hint">
                    Hỗ trợ: JPG, PNG, WebP (tối đa 10MB)
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    id="file-upload"
                  />
                </div>
              )}

              {uploadedImage && (
                <div className="camera-actions">
                  <button
                    className="retake-btn"
                    onClick={() => { setUploadedImage(null); setResults([]); }}
                  >
                    <RotateCcw size={18} />
                  </button>
                  <button
                    className="capture-btn"
                    onClick={handleProcess}
                    disabled={processing}
                  >
                    {processing ? (
                      <>
                        <div className="spinner" />
                        Đang xử lý...
                      </>
                    ) : (
                      <>
                        <Zap size={18} />
                        Phân tích ảnh
                      </>
                    )}
                  </button>
                </div>
              )}
            </>
          )}

          {/* Manual Input (always visible) */}
          <div className="manual-input-section">
            <div className="manual-input-row">
              <input
                type="text"
                className="manual-input"
                placeholder="Hoặc nhập công thức thủ công... (VD: H2SO4)"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleManualSearch()}
                id="manual-formula-input"
              />
              <button
                className="capture-btn"
                onClick={handleManualSearch}
                disabled={!manualInput.trim()}
                style={{ flex: 'none', padding: '10px 16px' }}
              >
                <ScanLine size={16} />
              </button>
            </div>
          </div>

          {/* Processing State */}
          {processing && (
            <div className="processing-state">
              <div className="spinner spinner-lg" />
              <p className="processing-text">Đang phân tích công thức...</p>
            </div>
          )}

          {/* Error */}
          {error && tab !== 'camera' && (
            <div className="no-results">
              <div className="no-results-icon"><AlertTriangle size={28} /></div>
              <p>{error}</p>
            </div>
          )}

          {/* Results */}
          {results.length > 0 && !processing && (
            <div className="camera-results">
              <div className="results-header">
                <Zap size={16} />
                Công thức được tìm thấy ({results.length})
              </div>
              <div className="results-list">
                {results.map((item, i) => (
                  <div key={i} className="result-item">
                    <div className="result-info">
                      <span className="result-formula">{item.formula}</span>
                      {item.name_vi && (
                        <span className="result-name">{item.name_vi}</span>
                      )}
                    </div>
                    <div className="result-actions">
                      {item.inDatabase && (
                        <button
                          className="result-action-btn view-3d"
                          onClick={() => handleView3D(item.formula)}
                        >
                          <Box size={14} />
                          Xem 3D
                        </button>
                      )}
                      <button
                        className="result-action-btn ask-ai"
                        onClick={() => handleAskAbout(item.formula)}
                      >
                        <Brain size={14} />
                        Hỏi AI
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* No results after processing */}
          {results.length === 0 && !processing && (capturedImage || uploadedImage) && (
            <div className="no-results">
              <div className="no-results-icon"><Search size={28} /></div>
              <p>Không tìm thấy công thức. Hãy thử nhập thủ công ở trên.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
