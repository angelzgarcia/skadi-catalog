// Buscador local: sin acentos, tolerante a plurales, sinónimos y errores de dedo.

export const normalize = (s = '') =>
  s
    .toString()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9/ ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

// Palabras que no aportan al buscar
const STOP = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'para', 'con', 'y', 'en', 'un', 'una', 'a', 'por', 'sin'])

// Sinónimos → términos alternativos (cualquiera cuenta como coincidencia)
const SYNONYMS = {
  chamara: ['chamarra'],
  chaqueta: ['chamarra'],
  jacket: ['chamarra', 'jacket'],
  campera: ['chamarra'],
  parka: ['parka', 'chamarra'],
  sueter: ['sueter', 'sweater'],
  sweter: ['sueter', 'sweater'],
  sweater: ['sueter', 'sweater'],
  sueters: ['sueter', 'sweater'],
  hoodie: ['sudadera', 'hoodie'],
  capucha: ['sudadera', 'capucha'],
  buzo: ['sudadera'],
  piyama: ['pijama'],
  pijama: ['pijama'],
  wabi: ['wabi'],
  wabis: ['wabi'],
  guabi: ['wabi'],
  guabis: ['wabi'],
  bata: ['bata', 'wabi'],
  cobija: ['cobija', 'frazada', 'cobertor', 'wabi'],
  manta: ['cobija', 'frazada'],
  frazada: ['frazada', 'cobija'],
  capa: ['capa', 'poncho'],
  poncho: ['poncho', 'capa'],
  gorro: ['gorro', 'boina', 'beanie'],
  beanie: ['gorro', 'beanie'],
  guante: ['guantes'],
  bufanda: ['bufanda', 'coordinado'],
  bota: ['bota', 'botin'],
  botin: ['botin', 'bota'],
  pantunfla: ['pantufla'],
  pantufla: ['pantufla'],
  chaleco: ['chaleco'],
  abrigo: ['abrigo', 'gabardina'],
  gabardina: ['gabardina', 'abrigo'],
  mujer: ['dama'],
  mujeres: ['dama'],
  senora: ['dama'],
  hombre: ['caballero'],
  hombres: ['caballero'],
  caballeros: ['caballero'],
  damas: ['dama'],
  nino: ['nino'],
  ninos: ['nino'],
  nina: ['nina'],
  ninas: ['nina'],
  infantil: ['nino', 'nina'],
  bebe: ['bebe', 'beba'],
  bebes: ['bebe', 'beba'],
  peluche: ['peluche', 'borrega', 'borrego', 'sherpa'],
  borrega: ['borrega', 'borrego', 'sherpa', 'peluche'],
  termica: ['termic'],
  bolsa: ['bolsa', 'bolso', 'tote', 'crossbody', 'cangurera'],
  bolso: ['bolsa', 'bolso'],
  cartera: ['bolsa', 'cartera'],
  mochila: ['mochila', 'backpack'],
  backpack: ['mochila', 'backpack'],
  morral: ['mochila', 'morral', 'messenger'],
  maleta: ['maleta', 'ruedas'],
  cangurera: ['cangurera'],
  termico: ['termic'],
}

// Plural → singular aproximado
function stems(t) {
  const out = new Set([t])
  if (t.length > 4 && t.endsWith('es')) out.add(t.slice(0, -2))
  if (t.length > 3 && t.endsWith('s')) out.add(t.slice(0, -1))
  return [...out]
}

function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let best = i
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (cur[j] < best) best = cur[j]
    }
    if (best > max) return max + 1
    prev = cur
  }
  return prev[b.length]
}

export function buildIndex(products) {
  const rows = products.map((p) => {
    const name = normalize(p.name)
    const hay = normalize(
      [p.name, p.brand, p.section, p.category, p.sub, p.color, p.id, p.kw, p.group, p.desc?.slice(0, 220), p.specs?.map((s) => s[1]).join(' ')].join(' '),
    )
    return { p, name, cat: normalize(`${p.sub} ${p.group} ${p.section}`), hay }
  })
  const vocab = new Map()
  rows.forEach((r) => r.hay.split(' ').forEach((w) => w.length > 2 && !/^\d+$/.test(w) && vocab.set(w, (vocab.get(w) || 0) + 1)))
  rows.vocab = vocab
  rows.words = [...vocab.keys()]
  return rows
}

// Corrige un término desconocido con la palabra más parecida del vocabulario
function correct(index, t) {
  if (t.length < 4 || /^\d+$/.test(t)) return []
  const max = t.length >= 7 ? 2 : 1
  let best = []
  let bestD = max + 1
  for (const [w, freq] of index.vocab) {
    const d = lev(t, w, max)
    if (d < bestD) {
      bestD = d
      best = [[w, freq]]
    } else if (d === bestD && d <= max) best.push([w, freq])
  }
  return bestD <= max ? best.sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]) : []
}

function expand(index, raw) {
  const terms = normalize(raw).split(' ').filter((t) => t && !STOP.has(t))
  return terms.map((t) => {
    const alts = new Set()
    stems(t).forEach((s) => {
      alts.add(s)
      ;(SYNONYMS[s] || []).forEach((x) => alts.add(x))
    })
    // ¿Existe en el catálogo? Si no, intenta corregir el error de dedo
    const known = [...alts].some((a) => index.words.some((w) => w.includes(a)) || /^\d+$/.test(a))
    if (!known) correct(index, t).forEach((c) => alts.add(c))
    return [...alts]
  })
}

export function search(index, query, limit = Infinity) {
  if (!normalize(query)) return []
  const groups = expand(index, query)
  if (!groups.length) return []
  const out = []
  for (const row of index) {
    let score = 0
    let ok = true
    for (const alts of groups) {
      let best = 0
      for (const a of alts) {
        const n = row.name.indexOf(a)
        let s = 0
        if (n === 0) s = 8
        else if (n > 0) s = row.name[n - 1] === ' ' ? 6 : 3
        else if (row.cat.includes(a)) s = 5
        else if (row.hay.includes(a)) s = 1
        if (s > best) best = s
      }
      if (!best) {
        ok = false
        break
      }
      score += best
    }
    if (ok) out.push({ p: row.p, score })
  }
  out.sort((a, b) => b.score - a.score || (b.p.isNew ? 1 : 0) - (a.p.isNew ? 1 : 0))
  return (limit === Infinity ? out : out.slice(0, limit)).map((r) => r.p)
}

// Sugerencias "¿Quisiste decir?" cuando no hay resultados
export function suggest(index, query) {
  const terms = normalize(query).split(' ').filter((t) => t && !STOP.has(t))
  const fixed = terms.map((t) => correct(index, t)[0] || t)
  const s = fixed.join(' ')
  return s && s !== terms.join(' ') && search(index, s, 1).length ? [s] : []
}
