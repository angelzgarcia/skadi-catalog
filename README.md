# SKADI · Catálogo de invierno

Catálogo web minimalista de ropa, calzado y accesorios para temporada de frío. Sin carrito ni pasarela de pago: cada artículo se **cotiza por WhatsApp** con un mensaje de texto precargado (nombre, marca, ID, color, talla y enlace directo a la ficha). Los precios se dan directamente por WhatsApp.

**Demo:** https://angelzgarcia.github.io/skadi-catalog/

## Características

- **3,414 artículos con existencia** (5 piezas o más en tienda Iztapalapa o tienda virtual): chamarras, abrigos y gabardinas, sudaderas, suéteres y ensambles, chalecos, capas y ponchos, wabis y batas, pijamas y mamelucos, botas y botines, pantuflas, gorros/guantes/bufandas, cobijas, bolsas y mochilas. Cada ficha muestra solo las tallas disponibles.
- Ficha completa por producto: galería, marca, sección, ID, descripción, colores, tallas, especificaciones y cuidados.
- **Buscador en tiempo real** (`Ctrl + K` o `/`): sin acentos, plurales, sinónimos (*mujer → dama*, *chaqueta → chamarra*, *wabis*, *capas*), corrección de errores de dedo y sugerencias “¿Quisiste decir?”.
- Catálogo con filtros por categoría y sección, ordenamiento y **paginación** (24 por página, la página queda en la URL).
- **Carruseles** (Embla) con flechas izquierda/derecha, arrastre y scroll horizontal con rueda o trackpad.
- Hero con un **búho nival en Three.js** (`@react-three/fiber`): sigue el cursor con la cabeza y los ojos, parpadea, inclina la cabeza, respira, se duerme si no mueves el cursor, despliega las alas y despega con el scroll, y “ulula” al tocarlo. Lleva gorro con pompón y bufanda con flecos que se mueven con física de resorte. En móvil mira a su alrededor solo.
- Sección con **aurora boreal** (shader de Three.js) que reacciona al cursor y solo se renderiza cuando está en pantalla.
- 100 % responsive, con barra fija de “Cotizar” en la ficha móvil.

## Stack

React 19 · MUI 7 · Vite · React Router (HashRouter, compatible con GitHub Pages) · Three.js / R3F · Embla Carousel

## Configuración

El número de WhatsApp por defecto es `525565373779`. Para cambiarlo, copia `.env.example` a `.env`, o define la variable `VITE_WHATSAPP_NUMBER` en *Settings → Secrets and variables → Actions → Variables*.

## Desarrollo

```bash
npm install
npm run dev
npm run build
```

## Despliegue

Cada push a `main` ejecuta `.github/workflows/deploy.yml`, que compila y publica `dist/` en la rama `gh-pages` (GitHub Pages: *Deploy from a branch → gh-pages*). Despliegue manual: `npm run deploy`.
