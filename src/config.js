export const BRAND = 'SKADI'

// Número de WhatsApp en formato internacional sin "+" ni espacios (ej. 5215512345678).
// Se define en .env como VITE_WHATSAPP_NUMBER. Si está vacío, WhatsApp abrirá
// el selector de contactos con el mensaje ya escrito.
export const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '')

// Mostrar el precio de referencia en tarjetas y ficha de producto.
export const SHOW_PRICES = import.meta.env.VITE_SHOW_PRICES !== 'false'

const CDN = 'https://res.cloudinary.com/priceshoes/image/upload'

export const img = (path, w = 600) => `${CDN}/f_auto,q_auto,c_limit,w_${w}${path}`

export const money = (n) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n)
