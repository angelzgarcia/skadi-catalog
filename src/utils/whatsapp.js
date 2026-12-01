import { BRAND, WHATSAPP_NUMBER } from '../config'

export function whatsappLink(product, { size, color, intent = 'cotizar', closing = '¿Me compartes disponibilidad y precio? Gracias.' } = {}) {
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
  lines.push('', closing)
  const text = encodeURIComponent(lines.join('\n'))
  return WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=${text}` : `https://wa.me/?text=${text}`
}

export function whatsappGeneral(message = `Hola ${BRAND} 👋, quiero información sobre su catálogo de invierno.`) {
  const text = encodeURIComponent(message)
  return WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=${text}` : `https://wa.me/?text=${text}`
}
