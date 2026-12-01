import { useCallback, useEffect, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import Autoplay from 'embla-carousel-autoplay'
import { Box, IconButton, Stack, Typography, Button } from '@mui/material'
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded'
import ArrowForwardIosRoundedIcon from '@mui/icons-material/ArrowForwardIosRounded'
import EastRoundedIcon from '@mui/icons-material/EastRounded'
import { Link as RouterLink } from 'react-router-dom'

/**
 * Carrusel horizontal genérico (Embla).
 * slide: ancho de cada slide por breakpoint (ej. { xs: '72%', sm: '40%', md: '25%' })
 */
export default function Carousel({ title, subtitle, action, items, renderItem, slide, autoplay = false, gap = 2, loop = false, dots = false }) {
  const [ref, api] = useEmblaCarousel(
    { align: 'start', loop, dragFree: !loop, containScroll: 'trimSnaps' },
    autoplay ? [Autoplay({ delay: typeof autoplay === 'number' ? autoplay : 4500, stopOnInteraction: false, stopOnMouseEnter: true })] : [],
  )
  const [canPrev, setPrev] = useState(false)
  const [canNext, setNext] = useState(false)
  const [selected, setSelected] = useState(0)
  const [snaps, setSnaps] = useState([])

  const update = useCallback((e) => {
    setPrev(e.canScrollPrev())
    setNext(e.canScrollNext())
    setSelected(e.selectedScrollSnap())
    setSnaps(e.scrollSnapList())
  }, [])

  useEffect(() => {
    if (!api) return
    update(api)
    api.on('select', update).on('reInit', update)
    return () => api.off('select', update).off('reInit', update)
  }, [api, update])

  const spacing = (n) => `${n * 8}px`

  return (
    <Box>
      {(title || action) && (
        <Stack direction="row" alignItems="flex-end" justifyContent="space-between" sx={{ mb: 2.5, gap: 2 }}>
          <Box>
            {title && <Typography variant="h5" component="h2" sx={{ fontSize: { xs: 20, md: 24 } }}>{title}</Typography>}
            {subtitle && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{subtitle}</Typography>}
          </Box>
          <Stack direction="row" alignItems="center" spacing={1}>
            {action && (
              <Button component={RouterLink} to={action.to} endIcon={<EastRoundedIcon />} color="inherit" sx={{ minHeight: 36, px: 1, whiteSpace: 'nowrap' }}>
                {action.label}
              </Button>
            )}
            <Stack direction="row" spacing={1} sx={{ display: { xs: 'none', sm: 'flex' } }}>
              <IconButton size="small" onClick={() => api?.scrollPrev()} disabled={!canPrev && !loop} aria-label="Anterior" sx={{ border: '1px solid', borderColor: 'divider' }}>
                <ArrowBackIosNewRoundedIcon sx={{ fontSize: 14 }} />
              </IconButton>
              <IconButton size="small" onClick={() => api?.scrollNext()} disabled={!canNext && !loop} aria-label="Siguiente" sx={{ border: '1px solid', borderColor: 'divider' }}>
                <ArrowForwardIosRoundedIcon sx={{ fontSize: 14 }} />
              </IconButton>
            </Stack>
          </Stack>
        </Stack>
      )}
      <Box className="embla" ref={ref} sx={{ mx: { xs: -2, sm: 0 }, px: { xs: 2, sm: 0 } }}>
        <Box className="embla__container" sx={{ ml: `-${spacing(gap)}` }}>
          {items.map((it, i) => (
            <Box key={it.id ?? i} sx={{ flex: '0 0 auto', minWidth: 0, width: slide, pl: spacing(gap) }}>
              {renderItem(it, i)}
            </Box>
          ))}
        </Box>
      </Box>
      {dots && snaps.length > 1 && (
        <Stack direction="row" justifyContent="center" spacing={1} sx={{ mt: 2 }}>
          {snaps.map((_, i) => (
            <Box
              key={i}
              component="button"
              aria-label={`Ir al slide ${i + 1}`}
              onClick={() => api?.scrollTo(i)}
              sx={{ width: i === selected ? 22 : 7, height: 7, borderRadius: 4, border: 0, p: 0, cursor: 'pointer', bgcolor: i === selected ? 'primary.main' : 'grey.200', transition: 'all .3s' }}
            />
          ))}
        </Stack>
      )}
    </Box>
  )
}
