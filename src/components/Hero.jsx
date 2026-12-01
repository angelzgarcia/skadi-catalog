import { lazy, Suspense } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Box, Button, Container, Stack, Typography, useMediaQuery } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import EastRoundedIcon from '@mui/icons-material/EastRounded'
import WhatsAppIcon from '@mui/icons-material/WhatsApp'
import { useCatalog } from '../data/CatalogContext'
import { whatsappGeneral } from '../utils/whatsapp'

const WinterScene = lazy(() => import('./three/WinterScene'))

export default function Hero() {
  const theme = useTheme()
  const mdUp = useMediaQuery(theme.breakpoints.up('md'))
  const { products, groups } = useCatalog()

  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: { xs: 560, md: 'min(78vh, 720px)' },
        display: 'flex',
        alignItems: 'center',
        background: 'radial-gradient(1200px 600px at 75% 40%, #eef1f4 0%, #ffffff 60%)',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Box aria-hidden sx={{ position: 'absolute', inset: 0, opacity: { xs: 0.55, md: 1 } }}>
        <Suspense fallback={null}>
          <WinterScene compact={!mdUp} />
        </Suspense>
      </Box>

      <Container maxWidth="xl" sx={{ position: 'relative', py: { xs: 8, md: 10 } }}>
        <Box sx={{ maxWidth: 620 }} className="fade-up">
          <Typography variant="overline" color="text.secondary">Colección Otoño–Invierno</Typography>
          <Typography variant="h1" sx={{ fontSize: { xs: 46, sm: 64, md: 84 }, mt: 1.5 }}>
            Abrígate
            <br />
            con estilo.
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 3, fontSize: { xs: 16, md: 18 }, maxWidth: 480 }}>
            Chamarras, abrigos, suéteres, pijamas, botas y accesorios para enfrentar el frío. Encuentra tu favorito y cotízalo al instante por WhatsApp.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 4 }}>
            <Button component={RouterLink} to="/catalogo" variant="contained" size="large" endIcon={<EastRoundedIcon />}>
              Explorar catálogo
            </Button>
            <Button href={whatsappGeneral()} target="_blank" rel="noopener noreferrer" variant="outlined" color="inherit" size="large" startIcon={<WhatsAppIcon />} sx={{ bgcolor: 'rgba(255,255,255,.7)' }}>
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
    </Box>
  )
}
