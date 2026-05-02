import { useState, useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getAllMolecules, findMolecule, getCategories, searchMolecules } from '../services/knowledgeService'
import MoleculeViewer from '../three/MoleculeViewer'
import { FlaskConical, Search, RotateCcw, Microscope, MousePointer } from 'lucide-react'
import './Lab.css'

export default function Lab() {
  const [searchParams] = useSearchParams()
  const [selectedMolecule, setSelectedMolecule] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const allMolecules = getAllMolecules()
  const categories = getCategories()

  // Auto-select molecule from URL param
  useEffect(() => {
    const formula = searchParams.get('formula')
    if (formula) {
      const found = findMolecule(formula)
      if (found) setSelectedMolecule(found)
    }
  }, [searchParams])

  const filteredMolecules = useMemo(() => {
    if (!searchQuery.trim()) return allMolecules
    return searchMolecules(searchQuery)
  }, [searchQuery, allMolecules])

  const groupedMolecules = useMemo(() => {
    const groups = {}
    filteredMolecules.forEach(m => {
      if (!groups[m.category]) groups[m.category] = []
      groups[m.category].push(m)
    })
    return groups
  }, [filteredMolecules])

  return (
    <div className="lab-page">
      <div className="lab-content">
        {/* Sidebar */}
        <aside className="lab-sidebar">
          <div className="lab-sidebar-header">
            <h2>
              <FlaskConical size={20} />
              Phòng Lab Ảo
            </h2>
            <input
              type="text"
              className="lab-search"
              placeholder="Tìm công thức... (VD: H2O)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              id="lab-search"
            />
          </div>

          <div className="molecule-list">
            {Object.entries(groupedMolecules).map(([category, mols]) => (
              <div key={category}>
                <div className="category-label">{category}</div>
                {mols.map(mol => (
                  <button
                    key={mol.id}
                    className={`molecule-item ${selectedMolecule?.id === mol.id ? 'active' : ''}`}
                    onClick={() => setSelectedMolecule(mol)}
                  >
                    <span className="molecule-item-formula">{mol.formula}</span>
                    <span className="molecule-item-name">{mol.name_vi}</span>
                  </button>
                ))}
              </div>
            ))}
            {filteredMolecules.length === 0 && (
              <p style={{ padding: '16px', color: 'var(--text-tertiary)', textAlign: 'center', fontSize: 'var(--font-sm)' }}>
                Không tìm thấy phân tử phù hợp
              </p>
            )}
          </div>
        </aside>

        {/* Main */}
        <main className="lab-main">
          <div className="viewer-container">
            {selectedMolecule ? (
              <>
                <div className="viewer-molecule-label">
                  <span className="formula">{selectedMolecule.formula}</span>
                  <span className="name">{selectedMolecule.name_vi}</span>
                </div>
                <MoleculeViewer molecule={selectedMolecule} />
                <div className="viewer-controls-hint">
                  <MousePointer size={14} className="inline" /> Keo de xoay / Cuon de zoom / Shift+keo de di chuyen
                </div>
              </>
            ) : (
              <div className="viewer-empty">
                <div className="viewer-empty-icon"><Microscope size={48} /></div>
                <h3>Chọn một phân tử để xem</h3>
                <p>Chọn phân tử từ danh sách bên trái hoặc tìm kiếm công thức hóa học</p>
              </div>
            )}
          </div>

          {/* Properties Panel */}
          {selectedMolecule && (
            <div className="properties-panel">
              <div className="properties-grid">
                <div className="property-item">
                  <span className="property-label">Công thức</span>
                  <span className="property-value">{selectedMolecule.formula}</span>
                </div>
                <div className="property-item">
                  <span className="property-label">Tên tiếng Anh</span>
                  <span className="property-value">{selectedMolecule.name_en}</span>
                </div>
                <div className="property-item">
                  <span className="property-label">Khối lượng phân tử</span>
                  <span className="property-value">{selectedMolecule.molecular_weight} g/mol</span>
                </div>
                <div className="property-item">
                  <span className="property-label">Nhiệt độ sôi</span>
                  <span className="property-value">{selectedMolecule.boiling_point}°C</span>
                </div>
                <div className="property-item">
                  <span className="property-label">Nhiệt độ nóng chảy</span>
                  <span className="property-value">{selectedMolecule.melting_point}°C</span>
                </div>
                <div className="property-item">
                  <span className="property-label">Phân loại</span>
                  <span className="property-value">{selectedMolecule.category}</span>
                </div>
                <p className="property-description">{selectedMolecule.description_vi}</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
