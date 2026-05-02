import molecules from '../data/molecules'

/** Normalize formula text for matching */
function normalize(str) {
  return str
    .replace(/[\s₂₃₄₅₆₇₈₉₀₁]/g, (ch) => {
      const map = { '₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9' }
      return map[ch] || ch
    })
    .replace(/\s+/g, '')
    .toLowerCase()
}

/** Look up molecule by formula (supports subscript and plain text) */
export function findMolecule(query) {
  const q = normalize(query)
  return molecules.find(m =>
    normalize(m.formula) === q ||
    normalize(m.formulaRaw) === q ||
    normalize(m.name_vi) === q ||
    normalize(m.name_en) === q ||
    m.id === q
  )
}

/** Get all molecules */
export function getAllMolecules() {
  return molecules
}

/** Get molecules by category */
export function getMoleculesByCategory(category) {
  return molecules.filter(m => m.category === category)
}

/** Get all unique categories */
export function getCategories() {
  return [...new Set(molecules.map(m => m.category))]
}

/** Search molecules by partial match */
export function searchMolecules(query) {
  const q = normalize(query)
  return molecules.filter(m =>
    normalize(m.formula).includes(q) ||
    normalize(m.formulaRaw).includes(q) ||
    normalize(m.name_vi).includes(q) ||
    normalize(m.name_en).includes(q)
  )
}
