import { Link as RouterLink } from 'react-router-dom'
import { Box, Container, Grid, Stack, Typography, Button, Divider } from '@mui/material'
import WhatsAppIcon from '@mui/icons-material/WhatsApp'
import { BRAND } from '../config'
import { useCatalog } from '../data/CatalogContext'
import { whatsappGeneral } from '../utils/whatsapp'
import { Wordmark } from './Header'

export default function Footer() {
  const { groups } = useCatalog()
  const half = Math.ceil(groups.length / 2)
  const col = (list) => (
    <Stack spacing={1.1}>
      {list.map((g) => (
        <Typography key={g.id} component={RouterLink} to={`/catalogo?cat=${g.id}`} variant="body2" color="text.secondary" sx={{ '&:hover': { color: 'text.primary' } }}>
          {g.label}
        </Typography>
      ))}
    </Stack>
  )

  return (
    <Box component="footer" sx={{ borderTop: '1px solid', borderColor: 'divider', mt: { xs: 8, md: 12 }, bgcolor: 'grey.50' }}>
      <Container maxWidth="xl" sx={{ py: { xs: 6, md: 8 } }}>
        <Grid container spacing={{ xs: 4, md: 6 }}>
          <Grid size={{ xs: 12, md: 5 }}>
            <Wordmark size={24} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2, maxWidth: 360 }}>
              Ropa, calzado y accesorios para el frío. Elige lo que te guste y cotízalo al instante por WhatsApp.
            </Typography>
            <Button variant="contained" startIcon={<WhatsAppIcon />} href={whatsappGeneral()} target="_blank" rel="noopener noreferrer" sx={{ mt: 3 }}>
              Escríbenos
            </Button>
          </Grid>
          <Grid size={{ xs: 6, md: 2.5 }}>
            <Typography variant="subtitle2" sx={{ mb: 2 }}>Categorías</Typography>
            {col(groups.slice(0, half))}
          </Grid>
          <Grid size={{ xs: 6, md: 2.5 }}>
            <Typography variant="subtitle2" sx={{ mb: 2, visibility: { xs: 'hidden', md: 'visible' } }}>&nbsp;</Typography>
            {col(groups.slice(half))}
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 2 }}>Ayuda</Typography>
            <Stack spacing={1.1}>
              <Typography component="a" href={whatsappGeneral(`Hola ${BRAND} 👋, necesito ayuda con mi talla.`)} target="_blank" rel="noopener noreferrer" variant="body2" color="text.secondary">Asesoría de tallas</Typography>
              <Typography component="a" href={whatsappGeneral(`Hola ${BRAND} 👋, ¿hacen envíos a mi ciudad?`)} target="_blank" rel="noopener noreferrer" variant="body2" color="text.secondary">Envíos y entregas</Typography>
              <Typography component={RouterLink} to="/catalogo" variant="body2" color="text.secondary">Ver catálogo</Typography>
            </Stack>
          </Grid>
        </Grid>
        <Divider sx={{ my: 4 }} />
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={1}>
          <Typography variant="caption" color="text.secondary">© {new Date().getFullYear()} {BRAND}. Todos los derechos reservados.</Typography>
          <Typography variant="caption" color="text.secondary">Precios e inventario sujetos a cambio. Confirma disponibilidad por WhatsApp.</Typography>
        </Stack>
      </Container>
    </Box>
  )
}
