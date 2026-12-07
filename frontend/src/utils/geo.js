export const MAX_DELIVERY_RADIUS_KM = 15;

/**
 * Computes great-circle distance in kilometers using the Haversine formula.
 */
export function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (Number(deg) * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.asin(Math.sqrt(a));
  return Number((R * c).toFixed(2));
}

export const PIN_COORDS = {
  '302001': { label: 'MI Road, Jaipur', lat: 26.9124, lng: 75.7873 },
  '302017': { label: 'Malviya Nagar, Jaipur', lat: 26.8549, lng: 75.8243 },
  '302019': { label: 'Vaishali Nagar, Jaipur', lat: 26.9116, lng: 75.7445 },
  '110001': { label: 'Connaught Place, New Delhi', lat: 28.6315, lng: 77.2167 },
};
