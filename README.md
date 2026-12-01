# SKADI · Catálogo de invierno

Catálogo web minimalista de ropa, calzado y accesorios para temporada de frío. En lugar de carrito y pasarela de pago, cada artículo se **cotiza por WhatsApp** con el mensaje precargado (nombre, marca, ID, color y talla).

**Demo:** https://angelzgarcia.github.io/skadi-catalog/

## Características

- **5,239 artículos** de temporada fría: chamarras, abrigos y gabardinas, sudaderas, suéteres y ensambles, chalecos, capas y ponchos, pijamas y mamelucos, botas y botines, pantuflas, gorros/guantes/bufandas y cobijas.
- Ficha completa por producto: galería de imágenes, marca, sección, ID, precio de referencia (y precio anterior en ofertas), descripción, colores, tallas, especificaciones, cuidados y catálogos.
- **Buscador en tiempo real** (`Ctrl + K` o `/`) con normalización de acentos y sinónimos (p. ej. *mujer → dama*, *chaqueta → chamarra*).
- Catálogo con filtros por categoría, sección (Dama, Caballero, Niña, Niño…), ofertas y ordenamiento; scroll infinito.
- **Carruseles** (Embla): banners destacados con autoplay, categorías, filas de productos y galería en la ficha.
- Hero animado con **Three.js** (`@react-three/fiber`): nieve en partículas y un cristal de hielo que sigue al puntero. Se carga en diferido y respeta `prefers-reduced-motion`.
- 100 % responsive, con barra fija de “Cotizar” en móvil.

## Stack

React 19 · MUI 7 · Vite · React Router (HashRouter, compatible con GitHub Pages) · Three.js / R3F · Embla Carousel

## Configuración

Copia `.env.example` a `.env`:

```bash
VITE_WHATSAPP_NUMBER=5215512345678   # número que recibirá las cotizaciones
VITE_SHOW_PRICES=true                 # false para ocultar precios ("Consultar precio")
```

Sin número configurado, WhatsApp abre el selector de contactos con el mensaje ya escrito.

En GitHub Actions, define las mismas claves como **Variables** del repositorio (*Settings → Secrets and variables → Actions → Variables*).

## Desarrollo

```bash
npm install
npm run dev
npm run build
```

## Despliegue

Cada push a `main` ejecuta `.github/workflows/deploy.yml`, que compila y publica `dist/` en la rama `gh-pages`. En *Settings → Pages* la fuente debe ser **Deploy from a branch → `gh-pages` / root**.

Despliegue manual: `npm run deploy`.

## Datos

`public/data/products.json` se genera con los scripts de `scripts/`:

1. `scrape.py` descarga la ficha de cada URL de `cold.txt` (sitemaps del proveedor filtrados por palabras de frío + IDs recientes en `ids_recientes_b36.txt`, codificados en base 36) y guarda `raw.jsonl`.
2. `build_data.py` filtra por subcategoría de temporada fría, normaliza y genera el JSON final.

```bash
npm run data
```

Las imágenes se sirven desde el CDN del proveedor.
