import { useEffect, useMemo, useState, useCallback } from 'react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import useEmblaCarousel from 'embla-carousel-react'
import {
  Box, Breadcrumbs, Button, Chip, Container, Dialog, IconButton, Link, Stack, Tab, Tabs, Tooltip, Typography,
} from '@mui/material'
import WhatsAppIcon from '@mui/icons-material/WhatsApp'
import ZoomInRoundedIcon from '@mui/icons-material/ZoomInRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded'
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded'
import ChatRoundedIcon from '@mui/icons-material/ChatRounded'
import StraightenRoundedIcon from '@mui/icons-material/StraightenRounded'
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded'
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined'
import ProductCard from '../components/ProductCard'
import Carousel from '../components/Carousel'
import { useCatalog } from '../data/CatalogContext'
import { img, money, SHOW_PRICES, BRAND } from '../config'
import { whatsappLink } from '../utils/whatsapp'
import NotFound from './NotFound'

function Gallery({ p }) {
  const [main, api] = useEmblaCarousel({ loop: true })
  const [sel, setSel] = useState(0)
  const [zoom, setZoom] = useState(false)
  const [thumbStart, setThumbStart] = useState(0)
  const VISIBLE = 5

  const onSelect = useCallback(() => api && setSel(api.selectedScrollSnap()), [api])
  useEffect(() => {
    if (!api) return
    api.on('select', onSelect)
    return () => api.off('select', onSelect)
  }, [api, onSelect])
  useEffect(() => {
    api?.scrollTo(0, true)
    setSel(0)
    setThumbStart(0)
  }, [p.id, api])
  useEffect(() => {
    if (sel < thumbStart) setThumbStart(sel)
    else if (sel >= thumbStart + VISIBLE) setThumbStart(sel - VISIBLE + 1)
  }, [sel, thumbStart])

  const thumbs = p.img.slice(thumbStart, thumbStart + VISIBLE)

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '88px 1fr' }, gap: 2 }}>
      <Stack spacing={1.25} sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center' }}>
        {p.img.length > VISIBLE && (
          <IconButton size="small" disabled={thumbStart === 0} onClick={() => api?.scrollTo(Math.max(0, sel - 1))} aria-label="Foto anterior" sx={{ border: '1px solid', borderColor: 'divider' }}>
            <KeyboardArrowUpRoundedIcon fontSize="small" />
          </IconButton>
        )}
        {thumbs.map((src, i) => {
          const idx = thumbStart + i
          return (
            <Box
              key={src}
              component="button"
              onClick={() => api?.scrollTo(idx)}
              aria-label={`Ver foto ${idx + 1}`}
              sx={{ width: 88, aspectRatio: '4/5', p: 0, cursor: 'pointer', borderRadius: 2, overflow: 'hidden', bgcolor: 'grey.100', border: '1.5px solid', borderColor: idx === sel ? 'text.primary' : 'transparent', transition: 'border-color .2s' }}
            >
              <Box component="img" className="blend" src={img(src, 180)} alt="" sx={{ width: '100%', height: '100%', objectFit: 'contain', p: 0.75 }} />
            </Box>
          )
        })}
        {p.img.length > VISIBLE && (
          <IconButton size="small" disabled={thumbStart + VISIBLE >= p.img.length} onClick={() => api?.scrollTo(Math.min(p.img.length - 1, sel + 1))} aria-label="Foto siguiente" sx={{ border: '1px solid', borderColor: 'divider' }}>
            <KeyboardArrowDownRoundedIcon fontSize="small" />
          </IconButton>
        )}
      </Stack>

      <Box sx={{ position: 'relative', borderRadius: 4, overflow: 'hidden', bgcolor: 'grey.100' }}>
        <Box className="embla" ref={main}>
          <Box className="embla__container">
            {p.img.map((src, i) => (
              <Box key={src} sx={{ flex: '0 0 100%', aspectRatio: '4/5', position: 'relative', bgcolor: 'grey.100' }}>
                <Box component="img" className="blend" src={img(src, 1000)} loading={i ? 'lazy' : 'eager'} alt={`${p.name} — foto ${i + 1}`} sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', p: { xs: 2, md: 4 } }} />
              </Box>
            ))}
          </Box>
        </Box>
        <Tooltip title="Ampliar">
          <IconButton onClick={() => setZoom(true)} aria-label="Ampliar foto" sx={{ position: 'absolute', right: 16, bottom: 16, bgcolor: '#fff', boxShadow: 1, '&:hover': { bgcolor: '#fff' } }}>
            <ZoomInRoundedIcon />
          </IconButton>
        </Tooltip>
        <Stack direction="row" spacing={0.75} sx={{ position: 'absolute', left: 0, right: 0, bottom: 18, justifyContent: 'center', display: { sm: 'none' } }}>
          {p.img.map((_, i) => (
            <Box key={i} sx={{ width: i === sel ? 18 : 6, height: 6, borderRadius: 3, bgcolor: i === sel ? 'text.primary' : 'rgba(0,0,0,.2)', transition: 'all .3s' }} />
          ))}
        </Stack>
      </Box>

      <Dialog open={zoom} onClose={() => setZoom(false)} fullScreen>
        <IconButton onClick={() => setZoom(false)} aria-label="Cerrar" sx={{ position: 'fixed', top: 16, right: 16, zIndex: 2, bgcolor: '#fff', boxShadow: 1 }}>
          <CloseRoundedIcon />
        </IconButton>
        <Box sx={{ height: '100%', display: 'grid', placeItems: 'center', bgcolor: '#fff', p: 2 }} onClick={() => setZoom(false)}>
          <Box component="img" src={img(p.img[sel], 1600)} alt={p.name} sx={{ maxWidth: '100%', maxHeight: '92vh', objectFit: 'contain' }} />
        </Box>
      </Dialog>
    </Box>
  )
}

export default function Product() {
  const { id } = useParams()
  const { byId, products, groups, loading } = useCatalog()
  const p = byId.get(id)
  const [size, setSize] = useState(null)
  const [tab, setTab] = useState(0)

  useEffect(() => {
    setSize(null)
    setTab(0)
    if (p) document.title = `${p.name} · ${BRAND}`
    return () => {
      document.title = `${BRAND} · Catálogo de invierno`
    }
  }, [p])

  const related = useMemo(() => {
    if (!p) return []
    const same = products.filter((x) => x.id !== p.id && x.group === p.group && x.section === p.section)
    const start = Math.max(0, same.findIndex((x) => Number(x.id) < Number(p.id)))
    return [...same.slice(start), ...same.slice(0, start)].slice(0, 16)
  }, [p, products])

  const complements = useMemo(() => {
    if (!p) return []
    return products.filter((x) => x.group !== p.group && x.section === p.section).filter((_, i) => i % 9 === Number(p.id) % 9).slice(0, 12)
  }, [p, products])

  if (loading) return null
  if (!p) return <NotFound />

  const group = groups.find((g) => g.id === p.group)
  const discount = p.old ? Math.round((1 - p.price / p.old) * 100) : 0
  const tabs = [
    { label: 'Descripción', show: true },
    { label: 'Especificaciones', show: p.specs?.length },
    { label: 'Cuidados', show: !!p.care },
    { label: 'Catálogos', show: p.catalogs?.length },
  ]
  const visibleTabs = tabs.map((t, i) => ({ ...t, i })).filter((t) => t.show)

  return (
    <>
      <Container maxWidth="xl" sx={{ pt: { xs: 2, md: 4 } }}>
        <Breadcrumbs sx={{ mb: { xs: 2, md: 3 }, fontSize: 13 }}>
          <Link component={RouterLink} to="/" underline="hover" color="text.secondary">Inicio</Link>
          {group && <Link component={RouterLink} to={`/catalogo?cat=${group.id}`} underline="hover" color="text.secondary">{group.label}</Link>}
          <Typography color="text.primary" fontSize={13} noWrap sx={{ maxWidth: 220 }}>{p.name}</Typography>
        </Breadcrumbs>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.25fr 1fr' }, gap: { xs: 3, md: 6, lg: 8 }, alignItems: 'start' }}>
          <Gallery p={p} />

          <Box sx={{ position: { md: 'sticky' }, top: { md: 96 } }} className="fade-up" key={p.id}>
            <Stack direction="row" spacing={1} sx={{ mb: 1.5 }}>
              {p.isNew && <Chip size="small" label="Nuevo" sx={{ bgcolor: 'grey.100' }} />}
              <Chip size="small" label={p.sub} sx={{ bgcolor: 'grey.100' }} />
              {SHOW_PRICES && discount > 0 && <Chip size="small" color="primary" label={`${discount}% OFF`} />}
            </Stack>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase' }}>
              {p.brand} · {p.section}
            </Typography>
            <Typography variant="h3" component="h1" sx={{ fontSize: { xs: 30, md: 40 }, mt: 0.5 }}>{p.name}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>ID {p.id}</Typography>

            {SHOW_PRICES && (
              <Stack direction="row" spacing={1.5} alignItems="baseline" sx={{ mt: 2.5 }}>
                <Typography sx={{ fontSize: { xs: 28, md: 32 }, fontWeight: 800, letterSpacing: '-0.02em' }}>{money(p.price)}</Typography>
                {p.old && <Typography color="text.secondary" sx={{ textDecoration: 'line-through' }}>{money(p.old)}</Typography>}
              </Stack>
            )}
            {SHOW_PRICES && <Typography variant="caption" color="text.secondary">Precio de referencia. Confirma precio y disponibilidad por WhatsApp.</Typography>}

            {p.desc && <Typography color="text.secondary" sx={{ mt: 2.5, lineHeight: 1.7 }}>{p.desc}</Typography>}

            <Box sx={{ borderTop: '1px solid', borderColor: 'divider', mt: 3, pt: 3 }}>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 1.5 }}>
                Color: <Typography component="span" variant="body2" color="text.secondary">{p.color}</Typography>
              </Typography>
              <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
                {(p.colors?.length ? p.colors : [{ id: p.id, name: p.color, hex: p.hex }]).map((c) => (
                  <Tooltip key={c.id} title={c.name}>
                    <Box
                      component={RouterLink}
                      to={`/producto/${c.id}`}
                      aria-label={`Color ${c.name}`}
                      sx={{ width: 36, height: 36, borderRadius: '50%', p: '3px', border: '1.5px solid', borderColor: c.id === p.id ? 'text.primary' : 'divider', display: 'block' }}
                    >
                      <Box sx={{ width: '100%', height: '100%', borderRadius: '50%', bgcolor: c.hex || '#ccc', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.12)' }} />
                    </Box>
                  </Tooltip>
                ))}
              </Stack>
            </Box>

            {p.sizes?.length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 1.5 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    Talla: <Typography component="span" variant="body2" color="text.secondary">{size || 'Selecciona una'}</Typography>
                  </Typography>
                  <Link
                    href={whatsappLink(p, { size, closing: '¿Me ayudas a elegir la talla correcta? Gracias.' })}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="body2"
                    color="text.primary"
                    sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontWeight: 600 }}
                  >
                    <StraightenRoundedIcon sx={{ fontSize: 16 }} /> Guía de tallas
                  </Link>
                </Stack>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {p.sizes.map((s) => (
                    <Button
                      key={s}
                      onClick={() => setSize(size === s ? null : s)}
                      variant={size === s ? 'contained' : 'outlined'}
                      color={size === s ? 'primary' : 'inherit'}
                      sx={{ minWidth: 56, minHeight: 42, px: 1.5 }}
                    >
                      {s}
                    </Button>
                  ))}
                </Stack>
              </Box>
            )}

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 3.5 }}>
              <Button
                fullWidth
                size="large"
                variant="contained"
                startIcon={<WhatsAppIcon />}
                href={whatsappLink(p, { size, intent: 'cotizar' })}
                target="_blank"
                rel="noopener noreferrer"
              >
                Cotizar por WhatsApp
              </Button>
              <Button
                fullWidth
                size="large"
                variant="outlined"
                color="inherit"
                startIcon={<LocalOfferOutlinedIcon />}
                href={whatsappLink(p, { size, intent: 'precio' })}
                target="_blank"
                rel="noopener noreferrer"
              >
                Consultar precio
              </Button>
            </Stack>

            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, mt: 3 }}>
              {[
                [ChatRoundedIcon, 'Respuesta rápida', 'por WhatsApp'],
                [StraightenRoundedIcon, 'Asesoría', 'de tallas'],
                [VerifiedRoundedIcon, 'Calidad', 'garantizada'],
              ].map(([Icon, a, b]) => (
                <Stack key={a} direction="row" spacing={1} alignItems="center">
                  <Icon sx={{ fontSize: 20 }} />
                  <Box>
                    <Typography sx={{ fontSize: 11.5, fontWeight: 700, lineHeight: 1.2 }}>{a}</Typography>
                    <Typography sx={{ fontSize: 11, color: 'text.secondary', lineHeight: 1.2 }}>{b}</Typography>
                  </Box>
                </Stack>
              ))}
            </Box>
          </Box>
        </Box>

        {/* Detalle */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: { xs: 3, md: 6 }, mt: { xs: 6, md: 10 }, alignItems: 'start' }}>
          <Box>
            <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons={false} sx={{ borderBottom: '1px solid', borderColor: 'divider', '& .MuiTabs-indicator': { height: 2 } }}>
              {visibleTabs.map((t) => <Tab key={t.label} label={t.label} value={t.i} />)}
            </Tabs>
            <Box sx={{ pt: 3 }}>
              {tab === 0 && (
                <Stack spacing={2}>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.75 }}>{p.desc || `${p.name} de ${p.brand}. ${p.sub} para ${p.section.toLowerCase()}.`}</Typography>
                  <Stack spacing={1}>
                    {[
                      ['Categoría', `${p.category} · ${p.sub}`],
                      ['Para', p.section],
                      ['Marca', p.brand],
                      p.sizes?.length && ['Tallas', p.sizes.join(', ')],
                    ].filter(Boolean).map(([k, v]) => (
                      <Typography key={k} variant="body2"><b>{k}:</b> <Box component="span" sx={{ color: 'text.secondary' }}>{v}</Box></Typography>
                    ))}
                  </Stack>
                </Stack>
              )}
              {tab === 1 && (
                <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: '200px 1fr' } }}>
                  {p.specs.map(([k, v]) => (
                    <Box key={k} sx={{ display: 'contents', '& > *': { py: 1.25, borderBottom: '1px solid', borderColor: 'divider', m: 0 } }}>
                      <Typography component="dt" variant="body2" sx={{ fontWeight: 600 }}>{k}</Typography>
                      <Typography component="dd" variant="body2" color="text.secondary">{v}</Typography>
                    </Box>
                  ))}
                </Box>
              )}
              {tab === 2 && <Typography color="text.secondary" sx={{ whiteSpace: 'pre-line', lineHeight: 1.75 }}>{p.care}</Typography>}
              {tab === 3 && (
                <Stack spacing={1}>
                  <Typography variant="body2" color="text.secondary">Este artículo aparece en {p.catalogs.length} catálogo{p.catalogs.length > 1 ? 's' : ''}:</Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    {p.catalogs.map((c) => <Chip key={c} label={c} variant="outlined" />)}
                  </Stack>
                </Stack>
              )}
            </Box>
          </Box>
          <Box sx={{ borderRadius: 4, overflow: 'hidden', bgcolor: 'grey.100', aspectRatio: { xs: '4/3', md: '5/4' }, position: 'relative' }}>
            <Box component="img" className="blend" loading="lazy" src={img(p.img[p.img.length > 2 ? 2 : p.img.length - 1], 900)} alt={`${p.name} detalle`} sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', p: 3 }} />
          </Box>
        </Box>
      </Container>

      {related.length > 0 && (
        <Container maxWidth="xl" sx={{ mt: { xs: 7, md: 10 } }}>
          <Carousel
            title="También te puede gustar"
            action={{ label: 'Ver todo', to: `/catalogo?cat=${p.group}&sec=${encodeURIComponent(p.section)}` }}
            items={related}
            slide={{ xs: '68%', sm: '42%', md: '30%', lg: '23%', xl: '19%' }}
            renderItem={(x) => <ProductCard product={x} />}
          />
        </Container>
      )}
      <Box sx={{ display: { md: 'none' }, height: 76 }} />
      <Stack
        direction="row"
        spacing={1.5}
        alignItems="center"
        sx={{ display: { md: 'none' }, position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 10, p: 1.5, bgcolor: 'rgba(255,255,255,.94)', backdropFilter: 'blur(12px)', borderTop: '1px solid', borderColor: 'divider' }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant="body2" noWrap sx={{ fontWeight: 700 }}>{p.name}</Typography>
          <Typography variant="caption" color="text.secondary">{SHOW_PRICES ? money(p.price) : `ID ${p.id}`}{size ? ` · Talla ${size}` : ''}</Typography>
        </Box>
        <Button variant="contained" startIcon={<WhatsAppIcon />} href={whatsappLink(p, { size })} target="_blank" rel="noopener noreferrer" sx={{ flexShrink: 0 }}>
          Cotizar
        </Button>
      </Stack>
      {complements.length > 0 && (
        <Container maxWidth="xl" sx={{ mt: { xs: 7, md: 10 } }}>
          <Carousel
            title="Completa tu look"
            items={complements}
            slide={{ xs: '68%', sm: '42%', md: '30%', lg: '23%', xl: '19%' }}
            renderItem={(x) => <ProductCard product={x} />}
          />
        </Container>
      )}
    </>
  )
}
