export const normalize = (s = '') =>
  s
    .toString()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9ñ/ ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

// Sinónimos para que el buscador entienda cómo la gente escribe.
const SYNONYMS = {
  chamara: 'chamarra',
  chaqueta: 'chamarra',
  jacket: 'chamarra',
  sueter: 'sweater',
  sweter: 'sweater',
  sueteres: 'sweater',
  hoodie: 'sudadera',
  capucha: 'sudadera',
  pijamas: 'pijama',
  piyama: 'pijama',
  botas: 'bota',
  botines: 'botin',
  abrigos: 'abrigo',
  capas: 'capa',
  gorros: 'gorro',
  guante: 'guantes',
  cobija: 'cobija',
  mujer: 'dama',
  hombre: 'caballero',
  nino: 'nino',
  nina: 'nina',
}

export function buildIndex(products) {
  return products.map((p) => ({
    p,
    name: normalize(p.name),
    hay: normalize(
      [p.name, p.brand, p.section, p.category, p.sub, p.color, p.id, p.kw, p.group, p.desc?.slice(0, 160)].join(' '),
    ),
  }))
}

export function search(index, query, limit = Infinity) {
  const q = normalize(query)
  if (!q) return []
  const terms = q.split(' ').map((t) => SYNONYMS[t] || t)
  const out = []
  for (const row of index) {
    let score = 0
    let ok = true
    for (const t of terms) {
      const inName = row.name.indexOf(t)
      if (inName >= 0) score += inName === 0 ? 6 : 4
      else if (row.hay.includes(t)) score += 1
      else if (t.length > 3 && row.hay.includes(t.slice(0, -1))) score += 0.5
      else {
        ok = false
        break
      }
    }
    if (ok) out.push({ p: row.p, score })
  }
  out.sort((a, b) => b.score - a.score)
  return (limit === Infinity ? out : out.slice(0, limit)).map((r) => r.p)
}
