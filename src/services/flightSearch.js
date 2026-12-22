export function filterFlights(flights, { origin = '', destination = '', date = '' } = {}) {
  const normalizedOrigin = origin.trim().toLowerCase();
  const normalizedDestination = destination.trim().toLowerCase();

  return flights.filter(flight => {
    const departure = new Date(flight.departureTime);
    const departureValid = !Number.isNaN(departure.getTime()) && departure.getTime() > Date.now();
    const departureDate = !departureValid
      ? ''
      : `${departure.getFullYear()}-${String(departure.getMonth() + 1).padStart(2, '0')}-${String(departure.getDate()).padStart(2, '0')}`;
    return (!normalizedOrigin || flight.origin?.toLowerCase().includes(normalizedOrigin)) &&
      (!normalizedDestination || flight.destination?.toLowerCase().includes(normalizedDestination)) &&
      (!date || departureDate === date) &&
      departureValid &&
      Number(flight.seatsAvailable) > 0;
  }).sort((a, b) => new Date(a.departureTime) - new Date(b.departureTime));
}

export function formatDateTime(value, options = {}) {
  if (!value || Number.isNaN(new Date(value).getTime())) return 'Time to be confirmed';
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
    ...options,
  }).format(new Date(value));
}

export function formatDuration(departureTime, arrivalTime) {
  const duration = new Date(arrivalTime) - new Date(departureTime);
  if (!Number.isFinite(duration) || duration <= 0) return null;
  const minutes = Math.round(duration / 60000);
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return hours ? `${hours}h ${remainder}m` : `${remainder}m`;
}

export function formatPrice(value, currency = 'KES') {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return 'Price unavailable';
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
