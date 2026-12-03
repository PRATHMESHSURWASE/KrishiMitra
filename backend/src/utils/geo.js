export function haversineDistanceKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const DISTRICT_COORDINATES = {
  'Pune, Maharashtra': { lat: 18.5204, lng: 73.8567 },
  'Nashik, Maharashtra': { lat: 19.9975, lng: 73.7898 },
  'Ahmednagar, Maharashtra': { lat: 19.0948, lng: 74.748 },
  'Mumbai, Maharashtra': { lat: 19.076, lng: 72.8777 },
  'Nagpur, Maharashtra': { lat: 21.1458, lng: 79.0882 },
  'Solapur, Maharashtra': { lat: 17.6599, lng: 75.9064 },
  'Kolhapur, Maharashtra': { lat: 16.705, lng: 74.2433 },
  'Satara, Maharashtra': { lat: 17.6805, lng: 74.0183 },
  'Indore, Madhya Pradesh': { lat: 22.7196, lng: 75.8577 },
  'Bhopal, Madhya Pradesh': { lat: 23.2599, lng: 77.4126 },
  'Ludhiana, Punjab': { lat: 30.901, lng: 75.8573 },
  'Amritsar, Punjab': { lat: 31.634, lng: 74.8723 },
  'Karnal, Haryana': { lat: 29.6857, lng: 76.9905 },
  'Jaipur, Rajasthan': { lat: 26.9124, lng: 75.7873 },
  'Anand, Gujarat': { lat: 22.5645, lng: 72.9289 },
  'Rajkot, Gujarat': { lat: 22.3039, lng: 70.8022 },
  'Lucknow, Uttar Pradesh': { lat: 26.8467, lng: 80.9462 },
  'Varanasi, Uttar Pradesh': { lat: 25.3176, lng: 82.9739 },
  'Patna, Bihar': { lat: 25.5941, lng: 85.1376 },
  'Bengaluru, Karnataka': { lat: 12.9716, lng: 77.5946 },
  'Hubballi, Karnataka': { lat: 15.3647, lng: 75.124 },
  'Guntur, Andhra Pradesh': { lat: 16.3067, lng: 80.4365 },
  'Coimbatore, Tamil Nadu': { lat: 11.0168, lng: 76.9558 },
  'Madurai, Tamil Nadu': { lat: 9.9252, lng: 78.1198 },
  'Warangal, Telangana': { lat: 17.9689, lng: 79.5941 },
  'Bardhaman, West Bengal': { lat: 23.2324, lng: 87.8615 },
  'Thrissur, Kerala': { lat: 10.5276, lng: 76.2144 },
  'New Delhi, Delhi': { lat: 28.6139, lng: 77.209 },
};

export function resolveCoordinates(state, district, lat, lng) {
  if (typeof lat === 'number' && typeof lng === 'number' && !Number.isNaN(lat) && !Number.isNaN(lng)) {
    return { lat, lng, isExact: true };
  }
  const key = `${district || ''}, ${state || ''}`.trim();
  if (DISTRICT_COORDINATES[key]) {
    return { ...DISTRICT_COORDINATES[key], isExact: false };
  }
  const match = Object.entries(DISTRICT_COORDINATES).find(([k]) =>
    state ? k.toLowerCase().includes(state.toLowerCase()) : false
  );
  if (match) return { ...match[1], isExact: false };
  return { lat: 18.5204, lng: 73.8567, isExact: false };
}
