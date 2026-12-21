// Change the business details here; every page reads them from this file.
// The name and phone numbers are samples.
export const BUSINESS = {
  name: 'Sari Veedu',
  city: 'Chennai',
  phone: '044 5550 0142',
  // A mobile number registered with WhatsApp, with the country code.
  whatsapp: '+91 98765 43210',
  hours: '9 am to 6 pm, every day',
};

export const telLink = (phone) => `tel:${phone.replace(/[^\d+]/g, '')}`;
export const whatsappLink = (text = `Hello ${BUSINESS.name}, I would like to book an appliance service.`) =>
  `https://wa.me/${BUSINESS.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
export const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;

// "2026-03-11" is a calendar date, so format it as UTC to stop it shifting by a day.
export const formatDate = (iso, options = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  new Intl.DateTimeFormat('en-IN', { ...options, timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));

/** The next `count` dates in India, as yyyy-mm-dd, starting today. */
export function upcomingDates(count) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  const start = Date.parse(`${today}T00:00:00Z`);
  return Array.from({ length: count }, (_, i) => new Date(start + i * 86_400_000).toISOString().slice(0, 10));
}
