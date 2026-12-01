import { lazy, Suspense, useEffect, useRef } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Box, Button, Container, Stack, Typography, useMediaQuery } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import EastRoundedIcon from '@mui/icons-material/EastRounded'
import WhatsAppIcon from '@mui/icons-material/WhatsApp'
import { useCatalog } from '../data/CatalogContext'
import { whatsappGeneral } from '../utils/whatsapp'

const OwlScene = lazy(() => import('./three/OwlScene'))

export default function Hero() {
  const theme = useTheme()
  const mdUp = useMediaQuery(theme.breakpoints.up('md'))
  const { products, groups } = useCatalog()
  const section = useRef(null)
  // Entrada compartida con la escena 3D (sin re-renders de React)
  const input = useRef({ px: 0.45, py: 0, scroll: 0, lastMove: 0, touch: typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches })

  useEffect(() => {
    const t0 = performance.now()
    const onMove = (e) => {
      const p = e.touches ? e.touches[0] : e
      input.current.px = (p.clientX / window.innerWidth) * 2 - 1
      input.current.py = -((p.clientY / window.innerHeight) * 2 - 1)
      input.current.lastMove = (performance.now() - t0) / 1000
    }
    const onScroll = () => {
      const h = section.current?.offsetHeight || window.innerHeight
      input.current.scroll = Math.min(1, Math.max(0, window.scrollY / (h * 0.9)))
      input.current.lastMove = (performance.now() - t0) / 1000
    }
    onScroll()
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <Box
      ref={section}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: { xs: 900, sm: 820, md: 'min(82vh, 760px)' },
        display: 'flex',
        alignItems: { xs: 'flex-end', md: 'center' },
        background: 'radial-gradient(1100px 620px at 74% 42%, #eef1f4 0%, #ffffff 62%)',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Box aria-hidden sx={{ position: 'absolute', inset: 0 }}>
        <Suspense fallback={null}>
          <OwlScene compact={!mdUp} input={input} />
        </Suspense>
      </Box>

      <Container maxWidth="xl" sx={{ position: 'relative', py: { xs: 6, md: 10 }, pointerEvents: 'none' }}>
        <Box sx={{ maxWidth: 620, pointerEvents: 'auto' }} className="fade-up">
          <Typography variant="overline" color="text.secondary">Colección Otoño–Invierno</Typography>
          <Typography variant="h1" sx={{ fontSize: { xs: 46, sm: 64, md: 84 }, mt: 1.5 }}>
            Abrígate
            <br />
            con estilo.
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 3, fontSize: { xs: 16, md: 18 }, maxWidth: 480 }}>
            Chamarras, abrigos, wabis, capas, suéteres, pijamas, botas y accesorios para enfrentar el frío. Elige tu favorito y cotízalo al instante por WhatsApp.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 4 }}>
            <Button component={RouterLink} to="/catalogo" variant="contained" size="large" endIcon={<EastRoundedIcon />}>
              Explorar catálogo
            </Button>
            <Button href={whatsappGeneral()} target="_blank" rel="noopener noreferrer" variant="outlined" color="inherit" size="large" startIcon={<WhatsAppIcon />} sx={{ bgcolor: 'rgba(255,255,255,.75)' }}>
              Hablar con un asesor
            </Button>
          </Stack>
          {products.length > 0 && (
            <Stack direction="row" spacing={{ xs: 3, sm: 5 }} sx={{ mt: 6 }}>
              {[
                [products.length.toLocaleString('es-MX'), 'artículos'],
                [groups.length, 'categorías'],
                ['24/7', 'cotiza online'],
              ].map(([n, l]) => (
                <Box key={l}>
                  <Typography sx={{ fontWeight: 800, fontSize: { xs: 22, md: 28 }, letterSpacing: '-0.02em' }}>{n}</Typography>
                  <Typography variant="caption" color="text.secondary">{l}</Typography>
                </Box>
              ))}
            </Stack>
          )}
        </Box>
      </Container>
      <Typography variant="caption" color="text.secondary" sx={{ position: 'absolute', right: 24, bottom: 16, display: { xs: 'none', md: 'block' }, pointerEvents: 'none' }}>
        Mueve el cursor, haz scroll o toca al búho
      </Typography>
    </Box>
  )
}
