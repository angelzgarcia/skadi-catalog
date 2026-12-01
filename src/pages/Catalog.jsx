import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Box, Button, Chip, Container, Drawer, FormControlLabel, IconButton, InputAdornment, MenuItem, Radio, RadioGroup,
  Stack, Switch, TextField, Typography, Divider, Breadcrumbs, Link,
} from '@mui/material'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import TuneRoundedIcon from '@mui/icons-material/TuneRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import { Link as RouterLink } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useCatalog } from '../data/CatalogContext'
import { search } from '../utils/search'
import { SHOW_PRICES } from '../config'

const PAGE = 24
const SECTION_ORDER = ['Dama', 'Caballero', 'Juniors', 'Teens', 'Niña', 'Niño', 'Beba', 'Bebe', 'Unisex', 'Hogar']
const SORTS = [
  ['relevancia', 'Relevancia'],
  ['nuevos', 'Novedades'],
  ...(SHOW_PRICES ? [['precio-asc', 'Precio: menor a mayor'], ['precio-desc', 'Precio: mayor a menor']] : []),
  ['nombre', 'Nombre A–Z'],
]

function Filters({ groups, sections, cat, sec, offers, set, counts }) {
  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>Categoría</Typography>
        <RadioGroup value={cat || ''} onChange={(e) => set({ cat: e.target.value || null })}>
          <FormControlLabel value="" control={<Radio size="small" />} label={<Typography variant="body2">Todas</Typography>} />
          {groups.map((g) => (
            <FormControlLabel
              key={g.id}
              value={g.id}
              control={<Radio size="small" />}
              label={
                <Typography variant="body2">
                  {g.label} <Typography component="span" variant="caption" color="text.secondary">({g.count})</Typography>
                </Typography>
              }
            />
          ))}
        </RadioGroup>
      </Box>
      <Divider />
      <Box>
        <Typography variant="subtitle2" sx={{ mb: 1.5 }}>Para</Typography>
        <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1}>
          <Chip label="Todos" onClick={() => set({ sec: null })} variant={!sec ? 'filled' : 'outlined'} color={!sec ? 'primary' : 'default'} />
          {sections.map((s) => (
            <Chip
              key={s}
              label={`${s}${counts[s] ? ` · ${counts[s]}` : ''}`}
              onClick={() => set({ sec: sec === s ? null : s })}
              variant={sec === s ? 'filled' : 'outlined'}
              color={sec === s ? 'primary' : 'default'}
              disabled={!counts[s] && sec !== s}
            />
          ))}
        </Stack>
      </Box>
      {SHOW_PRICES && (
        <>
          <Divider />
          <FormControlLabel control={<Switch checked={offers} onChange={(e) => set({ ofertas: e.target.checked ? '1' : null })} />} label={<Typography variant="body2" sx={{ fontWeight: 600 }}>Solo ofertas</Typography>} />
        </>
      )}
    </Stack>
  )
}

export default function Catalog() {
  const { products, groups, sections: rawSections, index } = useCatalog()
  const [params, setParams] = useSearchParams()
  const cat = params.get('cat')
  const sec = params.get('sec')
  const offers = params.get('ofertas') === '1'
  const sort = params.get('sort') || 'relevancia'
  const [q, setQ] = useState(params.get('q') || '')
  const dq = useDeferredValue(q)
  const [limit, setLimit] = useState(PAGE)
  const [drawer, setDrawer] = useState(false)
  const sentinel = useRef(null)

  const sections = useMemo(() => SECTION_ORDER.filter((s) => rawSections.includes(s)), [rawSections])

  const set = (patch) => {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
    setParams(next, { replace: true })
  }

  // Sincroniza la búsqueda con la URL (sin crear entradas de historial por tecla)
  useEffect(() => {
    const cur = params.get('q') || ''
    if (cur !== dq) set({ q: dq.trim() ? dq : null })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dq])

  // Si la URL cambia desde fuera (buscador global), actualiza el campo
  useEffect(() => {
    const cur = params.get('q') || ''
    if (cur !== q && cur !== dq) setQ(cur)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])

  const base = useMemo(() => (dq.trim() ? search(index, dq) : products), [dq, index, products])

  const preSection = useMemo(() => base.filter((p) => (!cat || p.group === cat) && (!offers || p.old)), [base, cat, offers])

  const counts = useMemo(() => {
    const c = {}
    preSection.forEach((p) => (c[p.section] = (c[p.section] || 0) + 1))
    return c
  }, [preSection])

  const list = useMemo(() => {
    const l = sec ? preSection.filter((p) => p.section === sec) : [...preSection]
    if (sort === 'precio-asc') l.sort((a, b) => a.price - b.price)
    else if (sort === 'precio-desc') l.sort((a, b) => b.price - a.price)
    else if (sort === 'nombre') l.sort((a, b) => a.name.localeCompare(b.name, 'es'))
    else if (sort === 'nuevos') l.sort((a, b) => Number(b.isNew || 0) - Number(a.isNew || 0) || Number(b.id) - Number(a.id))
    return l
  }, [preSection, sec, sort])

  useEffect(() => {
    setLimit(PAGE)
  }, [dq, cat, sec, offers, sort])

  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    const io = new IntersectionObserver((e) => e[0].isIntersecting && setLimit((l) => l + PAGE), { rootMargin: '800px' })
    io.observe(el)
    return () => io.disconnect()
  }, [list.length, limit])

  const group = groups.find((g) => g.id === cat)
  const title = group ? group.label : offers ? 'Ofertas de temporada' : 'Catálogo de invierno'
  const activeCount = [cat, sec, offers].filter(Boolean).length

  const filterProps = { groups, sections, cat, sec, offers, set, counts }

  return (
    <Container maxWidth="xl" sx={{ pt: { xs: 3, md: 5 } }}>
      <Breadcrumbs sx={{ mb: 2, fontSize: 13 }}>
        <Link component={RouterLink} to="/" underline="hover" color="text.secondary">Inicio</Link>
        <Link component={RouterLink} to="/catalogo" underline="hover" color={group ? 'text.secondary' : 'text.primary'}>Catálogo</Link>
        {group && <Typography color="text.primary" fontSize={13}>{group.label}</Typography>}
      </Breadcrumbs>

      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'flex-end' }} spacing={2} sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h3" component="h1" sx={{ fontSize: { xs: 30, md: 44 } }}>{title}</Typography>
          <Typography color="text.secondary" variant="body2" sx={{ mt: 0.75 }}>
            {list.length.toLocaleString('es-MX')} artículo{list.length === 1 ? '' : 's'}
            {dq.trim() && <> para “{dq}”</>}
          </Typography>
        </Box>
        <TextField
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar en el catálogo…"
          size="small"
          sx={{ width: { xs: '100%', md: 380 } }}
          slotProps={{
            input: {
              startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" /></InputAdornment>,
              endAdornment: q && (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setQ('')} aria-label="Limpiar búsqueda"><CloseRoundedIcon fontSize="small" /></IconButton>
                </InputAdornment>
              ),
            },
            htmlInput: { 'aria-label': 'Buscar en el catálogo' },
          }}
        />
      </Stack>

      <Box sx={{ display: 'flex', overflowX: 'auto', gap: 1, pb: 2, mb: 1, scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' }, mx: { xs: -2, sm: 0 }, px: { xs: 2, sm: 0 } }}>
        <Chip label="Todo" onClick={() => set({ cat: null })} color={!cat ? 'primary' : 'default'} variant={!cat ? 'filled' : 'outlined'} />
        {groups.map((g) => (
          <Chip key={g.id} label={g.label} onClick={() => set({ cat: cat === g.id ? null : g.id })} color={cat === g.id ? 'primary' : 'default'} variant={cat === g.id ? 'filled' : 'outlined'} sx={{ flexShrink: 0 }} />
        ))}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '240px 1fr' }, gap: { md: 5 } }}>
        <Box component="aside" sx={{ display: { xs: 'none', md: 'block' }, position: 'sticky', top: 96, alignSelf: 'start', maxHeight: 'calc(100vh - 110px)', overflowY: 'auto', pr: 1 }}>
          <Filters {...filterProps} />
        </Box>

        <Box>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2, gap: 1 }}>
            <Button onClick={() => setDrawer(true)} startIcon={<TuneRoundedIcon />} variant="outlined" color="inherit" sx={{ display: { md: 'none' } }}>
              Filtros{activeCount ? ` (${activeCount})` : ''}
            </Button>
            <Stack direction="row" spacing={1} sx={{ display: { xs: 'none', md: 'flex' } }} flexWrap="wrap" useFlexGap>
              {group && <Chip label={group.label} onDelete={() => set({ cat: null })} />}
              {sec && <Chip label={sec} onDelete={() => set({ sec: null })} />}
              {offers && <Chip label="Ofertas" onDelete={() => set({ ofertas: null })} />}
            </Stack>
            <TextField select size="small" value={sort} onChange={(e) => set({ sort: e.target.value === 'relevancia' ? null : e.target.value })} sx={{ minWidth: 200 }} slotProps={{ htmlInput: { 'aria-label': 'Ordenar por' } }}>
              {SORTS.map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
            </TextField>
          </Stack>

          {list.length === 0 ? (
            <Box sx={{ py: 10, textAlign: 'center', border: '1px dashed', borderColor: 'divider', borderRadius: 4 }}>
              <Typography variant="h6">No encontramos artículos</Typography>
              <Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>Prueba con otra búsqueda o quita algunos filtros.</Typography>
              <Button variant="contained" onClick={() => { setQ(''); setParams({}, { replace: true }) }}>Limpiar filtros</Button>
            </Box>
          ) : (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0,1fr))', sm: 'repeat(3, minmax(0,1fr))', lg: 'repeat(4, minmax(0,1fr))' }, gap: { xs: 1.25, sm: 2 } }}>
              {list.slice(0, limit).map((p) => <ProductCard key={p.id} product={p} />)}
            </Box>
          )}
          {limit < list.length && <Box ref={sentinel} sx={{ height: 40 }} />}
        </Box>
      </Box>

      <Drawer anchor="bottom" open={drawer} onClose={() => setDrawer(false)} slotProps={{ paper: { sx: { borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '85vh' } } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h6">Filtros</Typography>
          <IconButton onClick={() => setDrawer(false)} aria-label="Cerrar filtros"><CloseRoundedIcon /></IconButton>
        </Stack>
        <Box sx={{ p: 2.5, overflowY: 'auto' }}>
          <Filters {...filterProps} />
        </Box>
        <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Button fullWidth variant="contained" size="large" onClick={() => setDrawer(false)}>Ver {list.length.toLocaleString('es-MX')} artículos</Button>
        </Box>
      </Drawer>
    </Container>
  )
}
