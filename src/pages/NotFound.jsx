import { Link as RouterLink } from 'react-router-dom'
import { Button, Container, Typography } from '@mui/material'

export default function NotFound() {
  return (
    <Container maxWidth="sm" sx={{ py: { xs: 10, md: 16 }, textAlign: 'center' }}>
      <Typography variant="overline" color="text.secondary">Error 404</Typography>
      <Typography variant="h3" sx={{ mt: 1 }}>No encontramos esta página</Typography>
      <Typography color="text.secondary" sx={{ mt: 2, mb: 4 }}>Puede que el artículo ya no esté disponible. Explora el resto del catálogo.</Typography>
      <Button component={RouterLink} to="/catalogo" variant="contained" size="large">Ir al catálogo</Button>
    </Container>
  )
}
