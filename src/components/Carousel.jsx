import { useCallback, useEffect, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import Autoplay from 'embla-carousel-autoplay'
import { WheelGesturesPlugin } from 'embla-carousel-wheel-gestures'
import { Box, IconButton, Stack, Typography, Button } from '@mui/material'
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import EastRoundedIcon from '@mui/icons-material/EastRounded'
import { Link as RouterLink } from 'react-router-dom'

const arrowSx = (side, inset) => ({
  position: 'absolute',
  top: '50%',
  [side]: inset,
  transform: 'translateY(-50%)',
  zIndex: 2,
  width: { xs: 36, md: 44 },
  height: { xs: 36, md: 44 },
  bgcolor: 'rgba(255,255,255,.94)',
  color: 'text.primary',
  border: '1px solid',
  borderColor: 'divider',
  boxShadow: '0 6px 20px -8px rgba(0,0,0,.35)',
  backdropFilter: 'blur(6px)',
  transition: 'opacity .25s, transform .25s, background-color .2s',
  '&:hover': { bgcolor: 'primary.main', color: '#fff', borderColor: 'primary.main' },
  '&.Mui-disabled': { opacity: 0, pointerEvents: 'none' },
})

/**
 * Carrusel horizontal (Embla): arrastre, rueda/trackpad horizontal y flechas laterales.
 * slide: ancho de cada slide por breakpoint (ej. { xs: '72%', sm: '40%', md: '25%' })
 */
export default function Carousel({ title, subtitle, action, items, renderItem, slide, autoplay = false, gap = 2, loop = false, dots = false, arrowInset }) {
  const plugins = [WheelGesturesPlugin({ forceWheelAxis: 'x' })]
  if (autoplay) plugins.push(Autoplay({ delay: typeof autoplay === 'number' ? autoplay : 4500, stopOnInteraction: false, stopOnMouseEnter: true }))
  const [ref, api] = useEmblaCarousel({ align: 'start', loop, dragFree: !loop, containScroll: loop ? false : 'trimSnaps', skipSnaps: true }, plugins)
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
    api.on('select', update).on('reInit', update).on('scroll', update)
    return () => {
      api.off('select', update).off('reInit', update).off('scroll', update)
    }
  }, [api, update])

  // Avanza por "páginas" visibles para que las flechas se sientan naturales
  const step = (dir) => {
    if (!api) return
    const inView = Math.max(1, api.slidesInView().length - 1)
    const target = api.selectedScrollSnap() + dir * inView
    api.scrollTo(Math.max(0, Math.min(api.scrollSnapList().length - 1, target)))
  }

  const spacing = (n) => `${n * 8}px`
  const inset = arrowInset ?? { xs: 4, sm: -12, md: -18 }

  return (
    <Box>
      {(title || action) && (
        <Stack direction="row" alignItems="flex-end" justifyContent="space-between" sx={{ mb: 2.5, gap: 2 }}>
          <Box>
            {title && <Typography variant="h5" component="h2" sx={{ fontSize: { xs: 20, md: 24 } }}>{title}</Typography>}
            {subtitle && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{subtitle}</Typography>}
          </Box>
          {action && (
            <Button component={RouterLink} to={action.to} endIcon={<EastRoundedIcon />} color="inherit" sx={{ minHeight: 36, px: 1, whiteSpace: 'nowrap' }}>
              {action.label}
            </Button>
          )}
        </Stack>
      )}
      <Box sx={{ position: 'relative' }}>
        <Box className="embla" ref={ref} sx={{ mx: { xs: -2, sm: 0 }, px: { xs: 2, sm: 0 }, cursor: 'grab', '&:active': { cursor: 'grabbing' } }}>
          <Box className="embla__container" sx={{ ml: `-${spacing(gap)}` }}>
            {items.map((it, i) => (
              <Box key={it.id ?? i} sx={{ flex: '0 0 auto', minWidth: 0, width: slide, pl: spacing(gap) }}>
                {renderItem(it, i)}
              </Box>
            ))}
          </Box>
        </Box>
        <IconButton onClick={() => (loop ? api?.scrollPrev() : step(-1))} disabled={!loop && !canPrev} aria-label="Anterior" sx={arrowSx('left', inset)}>
          <ChevronLeftRoundedIcon />
        </IconButton>
        <IconButton onClick={() => (loop ? api?.scrollNext() : step(1))} disabled={!loop && !canNext} aria-label="Siguiente" sx={arrowSx('right', inset)}>
          <ChevronRightRoundedIcon />
        </IconButton>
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
