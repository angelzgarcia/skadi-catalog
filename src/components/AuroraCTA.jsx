import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Box, Button, Container, Stack, Typography } from '@mui/material'
import WhatsAppIcon from '@mui/icons-material/WhatsApp'
import EastRoundedIcon from '@mui/icons-material/EastRounded'
import { whatsappGeneral } from '../utils/whatsapp'

const AuroraScene = lazy(() => import('./three/AuroraScene'))

export default function AuroraCTA() {
  const ref = useRef(null)
  const mouse = useRef({ x: 0.5, y: 0.5 })
  const [visible, setVisible] = useState(false)
  const [mounted, setMounted] = useState(false)

  // Solo renderiza la escena cuando la sección está en pantalla
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting)
      if (e.isIntersecting) setMounted(true)
    }, { rootMargin: '200px' })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect()
    const p = e.touches ? e.touches[0] : e
    mouse.current = { x: (p.clientX - r.left) / r.width, y: 1 - (p.clientY - r.top) / r.height }
  }

  return (
    <Box
      ref={ref}
      onPointerMove={onMove}
      onTouchMove={onMove}
      sx={{ position: 'relative', overflow: 'hidden', borderRadius: { xs: 3, md: 5 }, minHeight: { xs: 420, md: 460 }, display: 'flex', alignItems: 'center', bgcolor: '#05070d', color: '#fff' }}
    >
      {mounted && (
        <Suspense fallback={null}>
          <AuroraScene mouse={mouse} active={visible} />
        </Suspense>
      )}
      <Container maxWidth="md" sx={{ position: 'relative', textAlign: 'center', py: { xs: 7, md: 9 } }}>
        <Typography variant="overline" sx={{ color: 'rgba(255,255,255,.7)' }}>Atención personalizada</Typography>
        <Typography variant="h2" sx={{ fontSize: { xs: 32, md: 52 }, mt: 1, textShadow: '0 4px 30px rgba(0,0,0,.4)' }}>
          ¿Encontraste lo que buscabas?
        </Typography>
        <Typography sx={{ mt: 2, color: 'rgba(255,255,255,.78)', maxWidth: 520, mx: 'auto' }}>
          Mándanos el artículo por WhatsApp y te respondemos con precio, tallas y disponibilidad.
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="center" sx={{ mt: 4 }}>
          <Button href={whatsappGeneral()} target="_blank" rel="noopener noreferrer" size="large" variant="contained" startIcon={<WhatsAppIcon />} sx={{ bgcolor: '#fff', color: '#0a0a0a', '&:hover': { bgcolor: '#25D366', color: '#fff' } }}>
            Cotizar por WhatsApp
          </Button>
          <Button component={RouterLink} to="/catalogo" size="large" variant="outlined" endIcon={<EastRoundedIcon />} sx={{ color: '#fff', borderColor: 'rgba(255,255,255,.4)', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,.06)' } }}>
            Ver catálogo
          </Button>
        </Stack>
      </Container>
    </Box>
  )
}
