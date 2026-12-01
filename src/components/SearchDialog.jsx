import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { Box, Chip, Dialog, IconButton, InputBase, Stack, Typography, useMediaQuery, Button, Slide } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import EastRoundedIcon from '@mui/icons-material/EastRounded'
import { useCatalog } from '../data/CatalogContext'
import { search } from '../utils/search'
import { img, money, SHOW_PRICES } from '../config'

const SUGGESTIONS = ['Chamarra capitonada', 'Bota dama', 'Pijama', 'Sudadera', 'Abrigo', 'Pantufla', 'Gorro', 'Suéter', 'Capa', 'Bota hiker']

export default function SearchDialog({ open, onClose }) {
  const theme = useTheme()
  const mobile = useMediaQuery(theme.breakpoints.down('sm'))
  const [q, setQ] = useState('')
  const dq = useDeferredValue(q)
  const { index } = useCatalog()
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) setQ('')
  }, [open])

  const all = useMemo(() => search(index, dq), [index, dq])
  const results = all.slice(0, 12)

  const goAll = () => {
    navigate(`/catalogo?q=${encodeURIComponent(q)}`)
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={mobile}
      fullWidth
      maxWidth="md"
      slots={{ transition: Slide }}
      slotProps={{
        transition: { direction: 'down' },
        paper: { sx: { borderRadius: mobile ? 0 : 4, alignSelf: 'flex-start', mt: mobile ? 0 : 8, maxHeight: mobile ? '100%' : 'calc(100% - 128px)' } },
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ px: { xs: 2, sm: 3 }, py: 1.5, borderBottom: '1px solid', borderColor: 'divider', position: 'sticky', top: 0, bgcolor: 'background.paper', zIndex: 1 }}>
        <SearchRoundedIcon color="action" />
        <InputBase
          autoFocus
          fullWidth
          placeholder="Busca chamarras, botas, pijamas, ID…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && q.trim() && goAll()}
          inputProps={{ 'aria-label': 'Buscar productos' }}
          sx={{ fontSize: { xs: 17, sm: 19 }, fontWeight: 600, py: 1 }}
        />
        <IconButton onClick={onClose} aria-label="Cerrar búsqueda">
          <CloseRoundedIcon />
        </IconButton>
      </Stack>

      <Box sx={{ p: { xs: 2, sm: 3 }, overflowY: 'auto' }}>
        {!dq.trim() ? (
          <>
            <Typography variant="overline" color="text.secondary">Búsquedas populares</Typography>
            <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1} sx={{ mt: 1 }}>
              {SUGGESTIONS.map((s) => (
                <Chip key={s} label={s} variant="outlined" onClick={() => setQ(s)} />
              ))}
            </Stack>
          </>
        ) : results.length === 0 ? (
          <Box sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="h6">Sin resultados para “{dq}”</Typography>
            <Typography color="text.secondary" variant="body2">Prueba con otra palabra, como “chamarra” o “bota”.</Typography>
          </Box>
        ) : (
          <>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
              <Typography variant="body2" color="text.secondary">
                {all.length.toLocaleString('es-MX')} resultado{all.length === 1 ? '' : 's'}
              </Typography>
              <Button size="small" endIcon={<EastRoundedIcon />} onClick={goAll} color="inherit">
                Ver todos
              </Button>
            </Stack>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1 }}>
              {results.map((p) => (
                <Stack
                  key={p.id}
                  component={RouterLink}
                  to={`/producto/${p.id}`}
                  onClick={onClose}
                  direction="row"
                  spacing={1.5}
                  alignItems="center"
                  sx={{ p: 1, borderRadius: 2, '&:hover': { bgcolor: 'grey.50' } }}
                >
                  <Box sx={{ width: 64, height: 72, flexShrink: 0, bgcolor: 'grey.100', borderRadius: 1.5, overflow: 'hidden' }}>
                    <Box component="img" className="blend" src={img(p.img[0], 160)} alt="" loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'contain', p: 0.5 }} />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" color="text.secondary" noWrap component="div">{p.brand} · {p.section}</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }} noWrap>{p.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      ID {p.id}{SHOW_PRICES && <> · <b style={{ color: '#0a0a0a' }}>{money(p.price)}</b></>}
                    </Typography>
                  </Box>
                </Stack>
              ))}
            </Box>
          </>
        )}
      </Box>
    </Dialog>
  )
}
