import { useMemo } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Box, Button, Container, Stack, Typography } from '@mui/material'
import EastRoundedIcon from '@mui/icons-material/EastRounded'
import ChatRoundedIcon from '@mui/icons-material/ChatRounded'
import StraightenRoundedIcon from '@mui/icons-material/StraightenRounded'
import AcUnitRoundedIcon from '@mui/icons-material/AcUnitRounded'
import Hero from '../components/Hero'
import AuroraCTA from '../components/AuroraCTA'
import Carousel from '../components/Carousel'
import ProductCard from '../components/ProductCard'
import { featured, useCatalog } from '../data/CatalogContext'
import { img } from '../config'

const PRODUCT_SLIDE = { xs: '68%', sm: '42%', md: '30%', lg: '23%', xl: '19%' }

const BANNERS = [
  { group: 'chamarras', title: 'Chamarras para todo el invierno', text: 'Capitonadas, bomber, parkas y rompevientos.' },
  { group: 'botas', title: 'Botas que pisan fuerte', text: 'Hiker, moto, vaqueras, de lluvia y más.' },
  { group: 'sueteres', title: 'Tejidos que abrazan', text: 'Suéteres y ensambles para capas perfectas.' },
  { group: 'pijamas', title: 'Noches calientitas', text: 'Pijamas y mamelucos para toda la familia.' },
  { group: 'abrigos', title: 'Abrigos y gabardinas', text: 'Elegancia que te protege del frío.' },
  { group: 'bolsas', title: 'Bolsas y mochilas', text: 'Lleva todo contigo, con estilo.' },
  { group: 'wabis', title: 'Wabis: la cobija que se viste', text: 'Suaves, enormes y calientitos para estar en casa.' },
]

function Banner({ b, product }) {
  return (
    <Box
      component={RouterLink}
      to={`/catalogo?cat=${b.group}`}
      sx={{
        position: 'relative',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: '1.1fr 1fr' },
        alignItems: 'center',
        minHeight: { xs: 380, sm: 340, md: 380 },
        borderRadius: 4,
        overflow: 'hidden',
        bgcolor: 'grey.100',
        '&:hover img': { transform: 'scale(1.04)' },
      }}
    >
      <Box sx={{ p: { xs: 3, md: 6 }, position: 'relative', zIndex: 1 }}>
        <Typography variant="overline" color="text.secondary">Categoría</Typography>
        <Typography variant="h3" sx={{ fontSize: { xs: 26, md: 40 }, mt: 1, maxWidth: 420 }}>{b.title}</Typography>
        <Typography color="text.secondary" sx={{ mt: 1.5, maxWidth: 360 }}>{b.text}</Typography>
        <Button variant="contained" endIcon={<EastRoundedIcon />} sx={{ mt: 3, pointerEvents: 'none' }}>Ver colección</Button>
      </Box>
      {product && (
        <Box sx={{ height: { xs: 200, sm: '100%' }, position: 'relative', overflow: 'hidden' }}>
          <Box component="img" className="blend" src={img(product.img[0], 700)} alt={product.name} sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', p: 3, transition: 'transform .8s' }} />
        </Box>
      )}
    </Box>
  )
}

function CategoryTile({ g, product }) {
  return (
    <Box component={RouterLink} to={`/catalogo?cat=${g.id}`} sx={{ display: 'block', '&:hover .tile-img': { transform: 'scale(1.05)' } }}>
      <Box sx={{ aspectRatio: '1', borderRadius: 3, bgcolor: 'grey.100', overflow: 'hidden', position: 'relative' }}>
        {product && <Box className="blend tile-img" component="img" loading="lazy" src={img(product.img[0], 400)} alt="" sx={{ width: '100%', height: '100%', objectFit: 'contain', p: 2, transition: 'transform .6s' }} />}
      </Box>
      <Typography variant="subtitle2" sx={{ mt: 1.25, fontWeight: 700 }}>{g.label}</Typography>
      <Typography variant="caption" color="text.secondary">{g.count} artículos</Typography>
    </Box>
  )
}

export default function Home() {
  const { products, groups } = useCatalog()

  const data = useMemo(() => {
    const cover = Object.fromEntries(groups.map((g) => [g.id, featured(products, { group: g.id, limit: 1 })[0]]))
    return {
      cover,
      chamarras: featured(products, { group: 'chamarras' }),
      botas: featured(products, { group: 'botas' }),
      sueteres: featured(products, { group: 'sueteres' }),
      sudaderas: featured(products, { group: 'sudaderas' }),
      pijamas: featured(products, { group: 'pijamas' }),
      accesorios: featured(products, { group: 'accesorios' }),
      wabis: featured(products, { group: 'wabis' }),
      capas: featured(products, { group: 'capas' }),
      bolsas: featured(products, { group: 'bolsas' }),
      mochilas: featured(products, { group: 'mochilas' }),
    }
  }, [products, groups])

  const productRow = (title, subtitle, items, to) =>
    items.length > 0 && (
      <Container maxWidth="xl" sx={{ mt: { xs: 7, md: 10 } }}>
        <Carousel title={title} subtitle={subtitle} action={{ label: 'Ver todo', to }} items={items} slide={PRODUCT_SLIDE} renderItem={(p) => <ProductCard product={p} />} />
      </Container>
    )

  return (
    <>
      <Hero />

      <Container maxWidth="xl" sx={{ mt: { xs: 5, md: 7 } }}>
        <Carousel
          items={BANNERS.filter((b) => data.cover[b.group])}
          slide={{ xs: '100%', md: '100%' }}
          loop
          autoplay={5500}
          dots
          arrowInset={{ xs: 8, md: 20 }}
          renderItem={(b) => <Banner b={b} product={data.cover[b.group]} />}
        />
      </Container>

      <Container maxWidth="xl" sx={{ mt: { xs: 7, md: 10 } }}>
        <Carousel
          title="Compra por categoría"
          subtitle="Todo lo que necesitas para la temporada de frío"
          items={groups}
          slide={{ xs: '42%', sm: '28%', md: '20%', lg: '14.28%' }}
          renderItem={(g) => <CategoryTile g={g} product={data.cover[g.id]} />}
        />
      </Container>

      {productRow('Chamarras destacadas', 'Las favoritas para salir abrigado', data.chamarras, '/catalogo?cat=chamarras')}
      {productRow('Botas y botines', 'Para dama, caballero y niños', data.botas, '/catalogo?cat=botas')}

      <Container maxWidth="xl" sx={{ mt: { xs: 7, md: 10 } }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
          {[
            [ChatRoundedIcon, 'Cotiza por WhatsApp', 'Te respondemos con precio y disponibilidad del artículo que elijas.'],
            [StraightenRoundedIcon, 'Asesoría de tallas', 'Te ayudamos a elegir la talla correcta antes de tu pedido.'],
            [AcUnitRoundedIcon, 'Selección de temporada', 'Solo lo que de verdad necesitas para el frío, en un solo lugar.'],
          ].map(([Icon, t, d]) => (
            <Stack key={t} direction="row" spacing={2} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
              <Box sx={{ width: 44, height: 44, borderRadius: 2, bgcolor: 'grey.100', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <Icon fontSize="small" />
              </Box>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{t}</Typography>
                <Typography variant="body2" color="text.secondary">{d}</Typography>
              </Box>
            </Stack>
          ))}
        </Box>
      </Container>

      {productRow('Suéteres y ensambles', 'Capas suaves y cálidas', data.sueteres, '/catalogo?cat=sueteres')}
      {productRow('Wabis y batas', 'Abrigo extra para estar en casa', data.wabis, '/catalogo?cat=wabis')}
      <Container maxWidth="xl" sx={{ mt: { xs: 7, md: 10 } }}>
        <AuroraCTA />
      </Container>

      {productRow('Sudaderas', 'Comodidad para el día a día', data.sudaderas, '/catalogo?cat=sudaderas')}
      {productRow('Pijamas y mamelucos', 'Para dormir calientito', data.pijamas, '/catalogo?cat=pijamas')}
      {productRow('Capas y ponchos', 'Una capa extra con mucho estilo', data.capas, '/catalogo?cat=capas')}
      {productRow('Bolsas', 'El complemento perfecto para tu outfit', data.bolsas, '/catalogo?cat=bolsas')}
      {productRow('Mochilas', 'Para la escuela, el trabajo o el viaje', data.mochilas, '/catalogo?cat=mochilas')}
      {productRow('Gorros, guantes y bufandas', 'Los detalles que completan tu look', data.accesorios, '/catalogo?cat=accesorios')}
    </>
  )
}
