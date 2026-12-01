import { BRAND, WHATSAPP_NUMBER } from '../config'

const link = (text) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`

export function whatsappLink(product, { size, color, intent = 'cotizar', closing } = {}) {
  const lines = [
    intent === 'precio'
      ? `Hola ${BRAND} 👋, quiero consultar el precio de este artículo:`
      : `Hola ${BRAND} 👋, me gustaría cotizar este artículo:`,
    '',
    `• *${product.name}*${product.brand ? ` — ${product.brand}` : ''}`,
    `• ID: ${product.id}`,
  ]
  if (color || product.color) lines.push(`• Color: ${color || product.color}`)
  if (size) lines.push(`• Talla: ${size}`)
  lines.push('', closing || (intent === 'precio' ? '¿Cuál es su precio y disponibilidad? Gracias.' : '¿Me compartes precio y disponibilidad? Gracias.'))
  return link(lines.join('\n'))
}

export const whatsappGeneral = (message = `Hola ${BRAND} 👋, quiero información sobre su catálogo de invierno.`) => link(message)
