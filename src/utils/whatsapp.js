import { BRAND, WHATSAPP_NUMBER } from '../config'

const link = (text) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`

// Enlace directo a la ficha del producto en este sitio (funciona en GitHub Pages y en local)
const SITE = 'https://angelzgarcia.github.io/skadi-catalog/'
export const productUrl = (id) => {
  const base = typeof window !== 'undefined' && window.location.protocol.startsWith('http') ? window.location.origin + window.location.pathname : SITE
  return `${base}#/producto/${id}`
}

export function whatsappLink(product, { size, color, intent = 'cotizar', closing } = {}) {
  const lines = [
    intent === 'precio'
      ? `Hola ${BRAND}, quiero consultar el precio de este artículo:`
      : `Hola ${BRAND}, me gustaría cotizar este artículo:`,
    '',
    `Artículo: ${product.name}`,
    ...(product.brand ? [`Marca: ${product.brand}`] : []),
    `ID: ${product.id}`,
  ]
  if (color || product.color) lines.push(`Color: ${color || product.color}`)
  if (size) lines.push(`Talla: ${size}`)
  lines.push(`Ver producto: ${productUrl(product.id)}`)
  lines.push('', closing || (intent === 'precio' ? '¿Cuál es su precio y disponibilidad? Gracias.' : '¿Me compartes precio y disponibilidad? Gracias.'))
  return link(lines.join('\n'))
}

export const whatsappGeneral = (message = `Hola ${BRAND}, quiero información sobre su catálogo.`) => link(message)
