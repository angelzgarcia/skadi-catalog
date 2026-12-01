import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { buildIndex } from '../utils/search'

const CatalogContext = createContext(null)

export function CatalogProvider({ children }) {
  const [state, setState] = useState({ loading: true, error: null, products: [], groups: [] })

  useEffect(() => {
    let alive = true
    // eslint-disable-next-line no-undef
    fetch(`${import.meta.env.BASE_URL}data/products.json?v=${__DATA_VERSION__}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((d) => alive && setState({ loading: false, error: null, products: d.products, groups: d.groups }))
      .catch((e) => alive && setState((s) => ({ ...s, loading: false, error: e.message })))
    return () => {
      alive = false
    }
  }, [])

  const value = useMemo(() => {
    const byId = new Map(state.products.map((p) => [p.id, p]))
    const sections = [...new Set(state.products.map((p) => p.section))]
    return { ...state, byId, sections, index: buildIndex(state.products) }
  }, [state])

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export const useCatalog = () => useContext(CatalogContext)

// Selección "destacada": prioriza novedades, catálogos vigentes y más fotos.
const rank = (p) => (p.isNew ? 4 : 0) + (p.catalogs ? 2 : 0) + Math.min(p.img.length, 6) / 3 + Number(p.id) / 1e7

export function featured(products, { group, section, offers, limit = 16 } = {}) {
  return products
    .filter((p) => (!group || p.group === group) && (!section || p.section === section) && (!offers || p.old))
    .sort((a, b) => rank(b) - rank(a))
    .slice(0, limit)
}
