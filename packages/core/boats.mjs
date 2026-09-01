// Registrations are written in many ways ("PT-1043-L", "pt 1043 l", full-width digits); compare them normalised.
export function normalizeRegistration(text) {
  return String(text).normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g, '');
}
