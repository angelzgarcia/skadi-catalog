import { useEffect, useState } from 'react'
import { Link as RouterLink, NavLink, useLocation } from 'react-router-dom'
import { AppBar, Box, Container, Divider, Drawer, IconButton, List, ListItemButton, ListItemText, Stack, Toolbar, Typography, Tooltip } from '@mui/material'
import MenuRoundedIcon from '@mui/icons-material/MenuRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import WhatsAppIcon from '@mui/icons-material/WhatsApp'
import AcUnitRoundedIcon from '@mui/icons-material/AcUnitRounded'
import { BRAND } from '../config'
import { useCatalog } from '../data/CatalogContext'
import { whatsappGeneral } from '../utils/whatsapp'
import SearchDialog from './SearchDialog'

const NAV = [
  { label: 'Inicio', to: '/' },
  { label: 'Catálogo', to: '/catalogo' },
  { label: 'Chamarras', to: '/catalogo?cat=chamarras' },
  { label: 'Abrigos', to: '/catalogo?cat=abrigos' },
  { label: 'Suéteres', to: '/catalogo?cat=sueteres' },
  { label: 'Botas', to: '/catalogo?cat=botas' },
  { label: 'Pijamas', to: '/catalogo?cat=pijamas' },
  { label: 'Bolsas', to: '/catalogo?cat=bolsas' },
  { label: 'Mochilas', to: '/catalogo?cat=mochilas' },
]

export function Wordmark({ size = 26 }) {
  return (
    <Typography component={RouterLink} to="/" sx={{ fontWeight: 800, fontSize: size, letterSpacing: '0.18em', lineHeight: 1, color: 'text.primary' }} aria-label={`${BRAND} inicio`}>
      {BRAND}
    </Typography>
  )
}

export default function Header() {
  const [drawer, setDrawer] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const { groups } = useCatalog()
  const location = useLocation()
  const current = location.pathname + location.search

  useEffect(() => {
    setDrawer(false)
  }, [location])

  useEffect(() => {
    const onKey = (e) => {
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !/input|textarea/i.test(document.activeElement?.tagName))) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <Box sx={{ bgcolor: 'primary.main', color: '#fff', py: 0.9, px: 2, textAlign: 'center' }}>
        <Typography variant="caption" sx={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 1 }}>
          <AcUnitRoundedIcon sx={{ fontSize: 14 }} /> Temporada Otoño–Invierno
          <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>· Cotiza cualquier artículo por WhatsApp</Box>
        </Typography>
      </Box>

      <AppBar position="sticky" elevation={0} color="inherit" sx={{ bgcolor: 'rgba(255,255,255,.86)', backdropFilter: 'saturate(180%) blur(14px)', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ minHeight: { xs: 60, md: 72 }, gap: 2 }}>
            <IconButton edge="start" onClick={() => setDrawer(true)} aria-label="Abrir menú" sx={{ display: { lg: 'none' } }}>
              <MenuRoundedIcon />
            </IconButton>
            <Wordmark />
            <Stack direction="row" spacing={3.5} sx={{ mx: 'auto', display: { xs: 'none', lg: 'flex' } }} component="nav">
              {NAV.map((n) => {
                const active = n.to === '/' ? location.pathname === '/' : current === n.to
                return (
                  <Typography
                    key={n.to}
                    component={NavLink}
                    to={n.to}
                    variant="body2"
                    sx={{
                      fontWeight: 600,
                      position: 'relative',
                      py: 0.5,
                      color: active ? 'text.primary' : 'text.secondary',
                      '&:hover': { color: 'text.primary' },
                      '&::after': { content: '""', position: 'absolute', left: 0, bottom: -2, height: 2, bgcolor: 'text.primary', width: active ? '100%' : 0, transition: 'width .25s' },
                      '&:hover::after': { width: '100%' },
                    }}
                  >
                    {n.label}
                  </Typography>
                )
              })}
            </Stack>
            <Stack direction="row" spacing={0.5} sx={{ ml: { xs: 'auto', lg: 0 } }}>
              <Tooltip title="Buscar (Ctrl + K)">
                <IconButton onClick={() => setSearchOpen(true)} aria-label="Buscar">
                  <SearchRoundedIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Escríbenos por WhatsApp">
                <IconButton component="a" href={whatsappGeneral()} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                  <WhatsAppIcon />
                </IconButton>
              </Tooltip>
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      <Drawer open={drawer} onClose={() => setDrawer(false)} slotProps={{ paper: { sx: { width: 'min(86vw, 340px)' } } }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2.5, py: 2 }}>
          <Wordmark size={22} />
          <IconButton onClick={() => setDrawer(false)} aria-label="Cerrar menú">
            <CloseRoundedIcon />
          </IconButton>
        </Stack>
        <Divider />
        <List sx={{ px: 1 }}>
          <ListItemButton component={RouterLink} to="/" sx={{ borderRadius: 2 }}>
            <ListItemText primary="Inicio" slotProps={{ primary: { fontWeight: 700 } }} />
          </ListItemButton>
          <ListItemButton component={RouterLink} to="/catalogo" sx={{ borderRadius: 2 }}>
            <ListItemText primary="Todo el catálogo" slotProps={{ primary: { fontWeight: 700 } }} />
          </ListItemButton>
        </List>
        <Divider />
        <Typography variant="overline" color="text.secondary" sx={{ px: 3, pt: 2 }}>Categorías</Typography>
        <List sx={{ px: 1 }}>
          {groups.map((g) => (
            <ListItemButton key={g.id} component={RouterLink} to={`/catalogo?cat=${g.id}`} sx={{ borderRadius: 2 }}>
              <ListItemText primary={g.label} slotProps={{ primary: { fontWeight: 600 } }} />
              <Typography variant="caption" color="text.secondary">{g.count}</Typography>
            </ListItemButton>
          ))}
        </List>
      </Drawer>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
