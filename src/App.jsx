import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Box, CircularProgress, Fab, Stack, Typography, Zoom, Button } from '@mui/material'
import WhatsAppIcon from '@mui/icons-material/WhatsApp'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import Catalog from './pages/Catalog'
import Product from './pages/Product'
import NotFound from './pages/NotFound'
import { useCatalog } from './data/CatalogContext'
import { whatsappGeneral } from './utils/whatsapp'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

export default function App() {
  const { loading, error } = useCatalog()
  const { pathname } = useLocation()

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <ScrollToTop />
      <Header />
      <Box component="main" sx={{ flex: 1 }}>
        {error ? (
          <Stack alignItems="center" spacing={2} sx={{ py: 16, px: 2, textAlign: 'center' }}>
            <Typography variant="h5">No pudimos cargar el catálogo</Typography>
            <Typography color="text.secondary">{error}</Typography>
            <Button variant="contained" onClick={() => window.location.reload()}>Reintentar</Button>
          </Stack>
        ) : loading ? (
          <Stack alignItems="center" spacing={2} sx={{ py: 20 }}>
            <CircularProgress color="inherit" size={28} thickness={5} />
            <Typography variant="body2" color="text.secondary">Cargando catálogo…</Typography>
          </Stack>
        ) : (
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalogo" element={<Catalog />} />
            <Route path="/producto/:id" element={<Product />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        )}
      </Box>
      <Footer />
      <Zoom in={!pathname.startsWith('/producto')}>
        <Fab
          href={whatsappGeneral()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Escríbenos por WhatsApp"
          sx={{ position: 'fixed', right: { xs: 16, md: 28 }, bottom: { xs: 16, md: 28 }, bgcolor: 'success.main', color: '#fff', '&:hover': { bgcolor: '#1ebe5b' }, boxShadow: '0 10px 30px -8px rgba(37,211,102,.6)' }}
        >
          <WhatsAppIcon />
        </Fab>
      </Zoom>
    </Box>
  )
}
