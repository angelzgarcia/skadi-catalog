import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { Link as RouterLink, useSearchParams } from 'react-router-dom'
import {
  Box, Button, Chip, Container, Drawer, FormControlLabel, IconButton, InputAdornment, MenuItem, Pagination, Radio, RadioGroup,
  Stack, TextField, Typography, Divider, Breadcrumbs, Link, useMediaQuery,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import TuneRoundedIcon from '@mui/icons-material/TuneRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import ProductCard from '../components/ProductCard'
import { useCatalog } from '../data/CatalogContext'
import { search, suggest } from '../utils/search'

const PER_PAGE = 24
const SECTION_ORDER = ['Dama', 'Caballero', 'Juniors', 'Teens', 'Niña', 'Niño', 'Beba', 'Bebe', 'Unisex', 'Hogar']
const SORTS = [
  ['relevancia', 'Relevancia'],
  ['nuevos', 'Novedades'],
  ['nombre', 'Nombre A–Z'],
  ['nombre-desc', 'Nombre Z–A'],
]

function Filters({ groups, sections, cat, sec, set, counts }) {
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
    </Stack>
  )
}

export default function Catalog() {
  const { products, groups, sections: rawSections, index } = useCatalog()
  const theme = useTheme()
  const mobile = useMediaQuery(theme.breakpoints.down('sm'))
  const [params, setParams] = useSearchParams()
  const cat = params.get('cat')
  const sec = params.get('sec')
  const sort = params.get('sort') || 'relevancia'
  const urlQ = params.get('q') || ''
  const page = Math.max(1, Number(params.get('page')) || 1)

  const [q, setQ] = useState(urlQ)
  const dq = useDeferredValue(q)
  const [drawer, setDrawer] = useState(false)
  const lastWritten = useRef(urlQ)
  const gridTop = useRef(null)

  const sections = useMemo(() => SECTION_ORDER.filter((s) => rawSections.includes(s)), [rawSections])

  // Cualquier cambio de filtros regresa a la página 1
  const set = (patch, { keepPage = false } = {}) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
        if (!keepPage && !('page' in patch)) next.delete('page')
        return next
      },
      { replace: true },
    )
  }

  // Escribe la búsqueda en la URL con un pequeño retraso (no crea historial por tecla)
  useEffect(() => {
    const t = setTimeout(() => {
      const v = q.trim()
      if (v !== (lastWritten.current || '').trim()) {
        lastWritten.current = v
        set({ q: v || null })
      }
    }, 250)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  // Si la URL cambia desde fuera (buscador global, links), sincroniza el campo
  useEffect(() => {
    if (urlQ.trim() !== (lastWritten.current || '').trim()) {
      lastWritten.current = urlQ
      setQ(urlQ)
    }
  }, [urlQ])

  const base = useMemo(() => (dq.trim() ? search(index, dq) : products), [dq, index, products])
  const preSection = useMemo(() => (cat ? base.filter((p) => p.group === cat) : base), [base, cat])

  const counts = useMemo(() => {
    const c = {}
    preSection.forEach((p) => (c[p.section] = (c[p.section] || 0) + 1))
    return c
  }, [preSection])

  const list = useMemo(() => {
    const l = sec ? preSection.filter((p) => p.section === sec) : [...preSection]
    if (sort === 'nombre') l.sort((a, b) => a.name.localeCompare(b.name, 'es'))
    else if (sort === 'nombre-desc') l.sort((a, b) => b.name.localeCompare(a.name, 'es'))
    else if (sort === 'nuevos') l.sort((a, b) => Number(b.isNew || 0) - Number(a.isNew || 0) || Number(b.id) - Number(a.id))
    return l
  }, [preSection, sec, sort])

  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE))
  const current = Math.min(page, pages)
  const pageItems = list.slice((current - 1) * PER_PAGE, current * PER_PAGE)
  const suggestions = useMemo(() => (dq.trim() && list.length === 0 ? suggest(index, dq) : []), [dq, list.length, index])

  const goPage = (n) => {
    set({ page: n > 1 ? String(n) : null }, { keepPage: true })
    requestAnimationFrame(() => {
      const top = gridTop.current?.getBoundingClientRect().top ?? 0
      window.scrollTo({ top: window.scrollY + top - 100, behavior: 'smooth' })
    })
  }

  const group = groups.find((g) => g.id === cat)
  const title = group ? group.label : 'Catálogo de invierno'
  const activeCount = [cat, sec].filter(Boolean).length
  const filterProps = { groups, sections, cat, sec, set, counts }
  const from = list.length ? (current - 1) * PER_PAGE + 1 : 0
  const to = Math.min(current * PER_PAGE, list.length)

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
            {dq.trim() && <> para “{dq.trim()}”</>}
          </Typography>
        </Box>
        <TextField
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar: chamarra, wabi, capa, bota…"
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
            htmlInput: { 'aria-label': 'Buscar en el catálogo', enterKeyHint: 'search' },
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

        <Box ref={gridTop}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2, gap: 1 }}>
            <Button onClick={() => setDrawer(true)} startIcon={<TuneRoundedIcon />} variant="outlined" color="inherit" sx={{ display: { md: 'none' } }}>
              Filtros{activeCount ? ` (${activeCount})` : ''}
            </Button>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ display: { xs: 'none', md: 'flex' } }} flexWrap="wrap" useFlexGap>
              {list.length > 0 && <Typography variant="body2" color="text.secondary">Mostrando {from}–{to} de {list.length.toLocaleString('es-MX')}</Typography>}
              {group && <Chip size="small" label={group.label} onDelete={() => set({ cat: null })} />}
              {sec && <Chip size="small" label={sec} onDelete={() => set({ sec: null })} />}
            </Stack>
            <TextField select size="small" value={sort} onChange={(e) => set({ sort: e.target.value === 'relevancia' ? null : e.target.value })} sx={{ minWidth: 180 }} slotProps={{ htmlInput: { 'aria-label': 'Ordenar por' } }}>
              {SORTS.map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
            </TextField>
          </Stack>

          {list.length === 0 ? (
            <Box sx={{ py: 10, px: 2, textAlign: 'center', border: '1px dashed', borderColor: 'divider', borderRadius: 4 }}>
              <Typography variant="h6">No encontramos artículos</Typography>
              <Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>Prueba con otra búsqueda o quita algunos filtros.</Typography>
              {suggestions.length > 0 && (
                <Stack direction="row" spacing={1} justifyContent="center" flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                  <Typography variant="body2" sx={{ alignSelf: 'center' }}>¿Quisiste decir?</Typography>
                  {suggestions.map((s) => <Chip key={s} label={s} onClick={() => setQ(s)} variant="outlined" />)}
                </Stack>
              )}
              <Button variant="contained" onClick={() => { setQ(''); setParams({}, { replace: true }) }}>Limpiar filtros</Button>
            </Box>
          ) : (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0,1fr))', sm: 'repeat(3, minmax(0,1fr))', lg: 'repeat(4, minmax(0,1fr))' }, gap: { xs: 1.25, sm: 2 } }}>
              {pageItems.map((p) => <ProductCard key={p.id} product={p} />)}
            </Box>
          )}

          {pages > 1 && (
            <Stack alignItems="center" spacing={1.5} sx={{ mt: { xs: 4, md: 6 } }}>
              <Pagination
                count={pages}
                page={current}
                onChange={(_, n) => goPage(n)}
                shape="rounded"
                color="primary"
                siblingCount={mobile ? 0 : 1}
                boundaryCount={1}
                size={mobile ? 'medium' : 'large'}
                showFirstButton={!mobile}
                showLastButton={!mobile}
              />
              <Typography variant="caption" color="text.secondary">Página {current} de {pages}</Typography>
            </Stack>
          )}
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
