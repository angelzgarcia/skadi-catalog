import { memo, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Box, Button, Chip, Stack, Typography } from '@mui/material'
import WhatsAppIcon from '@mui/icons-material/WhatsApp'
import { img } from '../config'
import { whatsappLink } from '../utils/whatsapp'

function ProductCard({ product: p }) {
  const [hover, setHover] = useState(false)
  const second = p.img[1]
  const imgSx = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', p: { xs: 1.5, sm: 2 } }

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        overflow: 'hidden',
        bgcolor: 'background.paper',
        transition: 'box-shadow .3s, transform .3s',
        '&:hover': { boxShadow: '0 18px 40px -24px rgba(0,0,0,.35)', transform: 'translateY(-2px)' },
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <Box
        component={RouterLink}
        to={`/producto/${p.id}`}
        aria-label={p.name}
        draggable={false}
        sx={{ position: 'relative', display: 'block', aspectRatio: '4 / 5', bgcolor: 'grey.100', overflow: 'hidden' }}
      >
        <Box
          component="img"
          className="blend"
          loading="lazy"
          decoding="async"
          draggable={false}
          src={img(p.img[0], 480)}
          alt={p.name}
          sx={{ ...imgSx, transition: 'opacity .45s, transform .6s', opacity: hover && second ? 0 : 1, transform: hover ? 'scale(1.03)' : 'none' }}
        />
        {second && hover && <Box component="img" className="blend" draggable={false} src={img(second, 480)} alt="" sx={imgSx} />}
        {p.isNew && <Chip size="small" label="Nuevo" sx={{ position: 'absolute', top: 10, left: 10, bgcolor: '#fff', height: 22, fontSize: 11 }} />}
      </Box>

      <Stack spacing={0.4} sx={{ p: { xs: 1.25, sm: 1.75 }, flex: 1 }}>
        <Typography variant="caption" color="text.secondary" noWrap sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.04em', fontSize: 10.5 }}>
          {p.brand} · {p.section}
        </Typography>
        <Typography
          component={RouterLink}
          to={`/producto/${p.id}`}
          draggable={false}
          variant="body2"
          sx={{ fontWeight: 700, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', minHeight: '2.6em' }}
        >
          {p.name}
        </Typography>
        <Typography variant="caption" color="text.secondary">ID: {p.id}</Typography>
        <Box sx={{ pt: 1, mt: 'auto' }}>
          <Button
            fullWidth
            size="small"
            variant="outlined"
            color="inherit"
            startIcon={<WhatsAppIcon sx={{ fontSize: '16px !important' }} />}
            href={whatsappLink(p)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Cotizar ${p.name} por WhatsApp`}
            sx={{ minHeight: 36, fontSize: 13, '&:hover': { bgcolor: 'success.main', color: '#fff', borderColor: 'success.main' } }}
          >
            Cotizar
          </Button>
        </Box>
      </Stack>
    </Box>
  )
}

export default memo(ProductCard)
