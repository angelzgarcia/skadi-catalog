import { memo, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Box, Chip, IconButton, Stack, Tooltip, Typography } from '@mui/material'
import WhatsAppIcon from '@mui/icons-material/WhatsApp'
import { img, money, SHOW_PRICES } from '../config'
import { whatsappLink } from '../utils/whatsapp'

function ProductCard({ product: p, dense = false }) {
  const [hover, setHover] = useState(false)
  const discount = p.old ? Math.round((1 - p.price / p.old) * 100) : 0
  const second = p.img[1]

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
        sx={{ position: 'relative', display: 'block', aspectRatio: '4 / 5', bgcolor: 'grey.100', overflow: 'hidden' }}
      >
        <Box
          component="img"
          className="blend"
          loading="lazy"
          decoding="async"
          src={img(p.img[0], 480)}
          alt={p.name}
          sx={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            p: { xs: 1.5, sm: 2 },
            transition: 'opacity .45s, transform .6s',
            opacity: hover && second ? 0 : 1,
            transform: hover ? 'scale(1.03)' : 'none',
          }}
        />
        {second && hover && (
          <Box
            component="img"
            className="blend"
            src={img(second, 480)}
            alt=""
            sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', p: { xs: 1.5, sm: 2 } }}
          />
        )}
        <Stack direction="row" spacing={0.75} sx={{ position: 'absolute', top: 10, left: 10 }}>
          {p.isNew && <Chip size="small" label="Nuevo" sx={{ bgcolor: '#fff', height: 22, fontSize: 11 }} />}
          {SHOW_PRICES && discount > 0 && (
            <Chip size="small" label={`-${discount}%`} sx={{ bgcolor: 'primary.main', color: '#fff', height: 22, fontSize: 11 }} />
          )}
        </Stack>
      </Box>

      <Stack spacing={0.4} sx={{ p: dense ? 1.25 : 1.75, flex: 1 }}>
        <Typography variant="caption" color="text.secondary" noWrap sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.04em', fontSize: 10.5 }}>
          {p.brand} · {p.section}
        </Typography>
        <Typography
          component={RouterLink}
          to={`/producto/${p.id}`}
          variant="body2"
          sx={{ fontWeight: 700, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', minHeight: '2.6em' }}
        >
          {p.name}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          ID: {p.id}
        </Typography>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ pt: 0.75, mt: 'auto' }}>
          {SHOW_PRICES ? (
            <Stack direction="row" spacing={0.75} alignItems="baseline">
              <Typography sx={{ fontWeight: 800 }}>{money(p.price)}</Typography>
              {p.old && (
                <Typography variant="caption" color="text.secondary" sx={{ textDecoration: 'line-through' }}>
                  {money(p.old)}
                </Typography>
              )}
            </Stack>
          ) : (
            <Typography variant="body2" sx={{ fontWeight: 700 }}>Consultar precio</Typography>
          )}
          <Tooltip title="Cotizar por WhatsApp">
            <IconButton
              component="a"
              href={whatsappLink(p)}
              target="_blank"
              rel="noopener noreferrer"
              size="small"
              aria-label={`Cotizar ${p.name} por WhatsApp`}
              sx={{ border: '1px solid', borderColor: 'divider', '&:hover': { bgcolor: 'success.main', color: '#fff', borderColor: 'success.main' } }}
            >
              <WhatsAppIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>
    </Box>
  )
}

export default memo(ProductCard)
