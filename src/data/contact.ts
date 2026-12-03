/** One place for every way to reach a counsellor, so the numbers never drift apart. */
export const EMAIL = 'hello@wissenstecknik.in'
export const PHONE = '+91 80 4718 2200'
export const PHONE_HREF = `tel:${PHONE.replace(/\s/g, '')}`
export const WHATSAPP = '+91 98450 00000'
export const HOURS = 'Mon–Sat · 9am–9pm IST'

/** WhatsApp chat link with an optional pre-filled first message. */
export const whatsappLink = (text?: string) => `https://wa.me/919845000000${text ? `?text=${encodeURIComponent(text)}` : ''}`
