export const BRAND = 'SKADI'

// Número de WhatsApp (formato internacional, solo dígitos). México: 52 + 10 dígitos.
// Se puede sobrescribir con VITE_WHATSAPP_NUMBER.
export const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER || '525565373779').replace(/\D/g, '')

const CDN = 'https://res.cloudinary.com/priceshoes/image/upload'

export const img = (path, w = 600) => `${CDN}/f_auto,q_auto,c_limit,w_${w}${path}`
