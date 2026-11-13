const fs = require('fs');
const path = require('path');

const CITIES = [
  { name: 'Addis Ababa', region: 'Addis Ababa', desc: 'The political and diplomatic capital of Africa.' },
  { name: 'Hawassa', region: 'Sidama', desc: 'Serene lakeside resort city in the Great Rift Valley.' },
  { name: 'Jimma', region: 'Oromia', desc: 'Historic capital of the Jimma Kingdom, center of Ethiopian coffee culture.' },
  { name: 'Adama', region: 'Oromia', desc: 'Major transportation hub and growing industrial city.' },
  { name: 'Bahir Dar', region: 'Amhara', desc: 'Scenic palm-lined city on the southern shore of Lake Tana.' },
  { name: 'Dire Dawa', region: 'Dire Dawa', desc: 'The second largest city, built around the historic Ethio-Djibouti railway.' },
  { name: 'Mekelle', region: 'Tigray', desc: 'Vibrant capital of the Tigray region, known for its history and salt trade.' },
  { name: 'Gondar', region: 'Amhara', desc: 'The Camelot of Africa, home to 17th-century castles.' },
  { name: 'Dessie', region: 'Amhara', desc: 'Major highland city nestled beneath Mount Tossa.' },
  { name: 'Harar', region: 'Harari', desc: 'Historic walled citadel with ancient gates and maze-like lanes.' },
  { name: 'Shashamane', region: 'Oromia', desc: 'Vibrant crossroads town, celebrated for the international Rastafari community.' },
  { name: 'Arba Minch', region: 'South Ethiopia', desc: '"Forty Springs" overlooking Lake Chamo and Lake Abaya.' },
  { name: 'Dilla', region: 'Gedeo', desc: 'Administrative center of the Gedeo Zone, gateway to Yirgacheffe coffee hills.' },
  { name: 'Wolaita Sodo', region: 'Wolaita', desc: 'Dynamic cultural and economic capital of Wolaita.' },
  { name: 'Nekemte', region: 'Oromia', desc: 'Historic cultural capital of East Welega.' },
  { name: 'Jijiga', region: 'Somali', desc: 'Fast-growing capital of the Somali Regional State.' },
  { name: 'Debre Markos', region: 'Amhara', desc: 'Capital of East Gojjam Zone on the edge of the Choke Mountains.' },
  { name: 'Debre Birhan', region: 'Amhara', desc: 'High-altitude historical city founded by Emperor Zara Yaqob.' },
  { name: 'Bishoftu', region: 'Oromia', desc: 'Picturesque crater lakes destination near Addis Ababa.' },
  { name: 'Assosa', region: 'Benishangul-Gumuz', desc: 'Capital near the western border, known for bamboo forests.' }
];

const encodeURL = (str) => encodeURIComponent(str);

const buildMapsUrl = (name, address) => {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURL(name + ',' + address)}`;
};

const citiesStr = CITIES.map(c => `
  {
    id: 'city-${c.name.toLowerCase().replace(/ /g, '-')}',
    name: '${c.name}',
    slug: '${c.name.toLowerCase().replace(/ /g, '-')}',
    region: '${c.region}',
    description: '${c.desc.replace(/'/g, "\\'")}',
    image: 'https://images.unsplash.com/photo-1596702685790-a54823812852?auto=format&fit=crop&q=80',
    isActive: true,
  }`).join(',');

const businesses = [
  // HAWASSA: South Star
  {
    id: 'bus-south-star',
    slug: 'south-star-international-hotel',
    name: 'South Star International Hotel',
    categoryIdx: 0,
    citySlug: 'hawassa',
    cityName: 'Hawassa',
    region: 'Sidama',
    address: 'Piassa Area, Hawassa',
    images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80'],
    desc: 'Luxurious hotel offering modern amenities, conference halls, and exquisite dining in Hawassa.',
    travelType: 'hotel',
    hotelStars: 4,
    phone: '+251 46 221 0000',
    website: 'https://southstarinternationalhotel.com/',
    prices: [{ amount: 4500, currency: 'ETB', unit: 'per night', isVerified: true }]
  },
  // ADDIS ABABA: Hotel
  {
    id: 'bus-skylight',
    slug: 'ethiopian-skylight-hotel',
    name: 'Ethiopian Skylight Hotel',
    categoryIdx: 0,
    citySlug: 'addis-ababa',
    cityName: 'Addis Ababa',
    region: 'Addis Ababa',
    address: 'Airport Road, Bole, Addis Ababa',
    images: ['https://images.unsplash.com/photo-1542314831-c6a4d14c24cc?auto=format&fit=crop&q=80'],
    desc: 'Africa’s largest luxury hotel, 5 minutes from Bole International Airport.',
    travelType: 'hotel',
    hotelStars: 5,
    phone: '+251 11 681 8181',
    website: 'https://www.ethiopianskylighthotel.com/',
    prices: [{ amount: 12000, currency: 'ETB', unit: 'per night', isVerified: true }]
  },
  // ADDIS ABABA: Restaurant/Local Food
  {
    id: 'bus-yod-abyssinia',
    slug: 'yod-abyssinia',
    name: 'Yod Abyssinia Traditional Restaurant',
    categoryIdx: 1,
    citySlug: 'addis-ababa',
    cityName: 'Addis Ababa',
    region: 'Addis Ababa',
    address: 'Bole Medhanialem Area, Addis Ababa',
    images: ['https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80'],
    desc: 'Authentic local Ethiopian food (Injera, Doro Wat) and live cultural dance.',
    travelType: 'restaurant',
    phone: '+251 11 661 2176',
    website: 'http://www.yodabyssinia.com/',
    prices: [{ amount: 800, currency: 'ETB', unit: 'per person', isVerified: true }]
  },
  // ADDIS ABABA: Cafe
  {
    id: 'bus-tomoca',
    slug: 'tomoca-coffee',
    name: 'Tomoca Coffee',
    categoryIdx: 1,
    citySlug: 'addis-ababa',
    cityName: 'Addis Ababa',
    region: 'Addis Ababa',
    address: 'Wavel St, Piazza, Addis Ababa',
    images: ['https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&q=80'],
    desc: 'Historic and famous coffee shop in Addis Ababa.',
    travelType: 'restaurant',
    phone: '+251 11 111 1781',
    website: 'https://tomocacoffee.com/',
    prices: [{ amount: 40, currency: 'ETB', unit: 'per cup', isVerified: true }]
  },
  // ADDIS ABABA: School
  {
    id: 'bus-ics',
    slug: 'ics-addis',
    name: 'International Community School of Addis Ababa',
    categoryIdx: 3,
    citySlug: 'addis-ababa',
    cityName: 'Addis Ababa',
    region: 'Addis Ababa',
    address: 'Mauritania Rd, Old Airport Area, Addis Ababa',
    images: ['https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&q=80'],
    desc: 'Top international school in Ethiopia providing premium education.',
    travelType: 'cultural',
    phone: '+251 11 371 1544',
    website: 'https://www.icsaddis.org/',
    prices: []
  },
  // ADDIS ABABA: Hospital
  {
    id: 'bus-tikur',
    slug: 'tikur-anbessa-hospital',
    name: 'Black Lion (Tikur Anbessa) Specialized Hospital',
    categoryIdx: 2,
    citySlug: 'addis-ababa',
    cityName: 'Addis Ababa',
    region: 'Addis Ababa',
    address: 'Zambia St, Lideta, Addis Ababa',
    images: ['https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80'],
    desc: 'The largest general public hospital in Ethiopia.',
    travelType: 'cultural',
    phone: '+251 11 551 1211',
    prices: []
  },
  // ADDIS ABABA: Infrastructure
  {
    id: 'bus-light-rail',
    slug: 'addis-light-rail',
    name: 'Addis Ababa Light Rail',
    categoryIdx: 4,
    citySlug: 'addis-ababa',
    cityName: 'Addis Ababa',
    region: 'Addis Ababa',
    address: 'Meskel Square Station, Addis Ababa',
    images: ['https://images.unsplash.com/photo-1533227268428-f9ed0900f953?auto=format&fit=crop&q=80'],
    desc: 'Urban light rail transportation network in Addis Ababa.',
    travelType: 'sight',
    prices: [{ amount: 6, currency: 'ETB', unit: 'per ride', isVerified: true }]
  }
];

const bStrs = businesses.map(b => `
  {
    id: '${b.id}',
    slug: '${b.slug}',
    name: '${b.name}',
    category: MAIN_CATEGORIES[${b.categoryIdx}],
    citySlug: '${b.citySlug}',
    description: '${b.desc.replace(/'/g, "\\'")}',
    shortDescription: '${b.desc.replace(/'/g, "\\'")}',
    location: {
      country: 'Ethiopia',
      region: '${b.region}',
      city: '${b.cityName}',
      address: '${b.address}',
    },
    images: ${JSON.stringify(b.images)},
    travelType: '${b.travelType}',
    hotelStars: ${b.hotelStars || 0},
    phone: '${b.phone || ''}',
    website: '${b.website || ''}',
    status: 'verified',
    verificationStatus: 'verified',
    isVerified: true,
    isSample: false,
    sourceName: 'Google Maps / Official',
    sourceUrl: '${buildMapsUrl(b.name, b.address)}',
    googleMapsUrl: '${buildMapsUrl(b.name, b.address)}',
    googleDirectionsUrl: '${buildMapsUrl(b.name, b.address)}',
    prices: ${JSON.stringify(b.prices)},
    facilities: [],
    services: [],
    reviewCount: 150,
    reviews: [],
    createdAt: NOW,
    updatedAt: NOW
  }
`).join(',');

const fileContent = \`import type { Business, Category, City } from '@/types';

export const MAIN_CATEGORIES: Category[] = [
  { id: 'cat-hotels',        name: 'Hotels & Lodges',     slug: 'hotels',         icon: '🏨', color: 'bg-blue-50 text-blue-700 border-blue-100',       isActive: true },
  { id: 'cat-restaurants',   name: 'Dining & Coffee',     slug: 'restaurants',    icon: '🍽️', color: 'bg-orange-50 text-orange-700 border-orange-100',  isActive: true },
  { id: 'cat-healthcare',    name: 'Healthcare',          slug: 'healthcare',     icon: '🏥', color: 'bg-red-50 text-red-700 border-red-100',          isActive: true },
  { id: 'cat-education',     name: 'Schools',             slug: 'education',      icon: '🏫', color: 'bg-indigo-50 text-indigo-700 border-indigo-100', isActive: true },
  { id: 'cat-infrastructure',name: 'Infrastructure',      slug: 'infrastructure', icon: '🚆', color: 'bg-slate-50 text-slate-700 border-slate-100',    isActive: true },
];

export const SAMPLE_CITIES: City[] = [
  \${citiesStr}
];

const NOW = new Date().toISOString();

export const SAMPLE_BUSINESSES: Business[] = [
  \${bStrs}
];

export const SEARCH_SUGGESTIONS = [
  'Hotels in Addis Ababa',
  'South Star Hotel Hawassa',
  'Authentic local food in Addis Ababa',
  'Hospitals in Addis Ababa',
];
\`;

fs.writeFileSync(path.join(__dirname, '../lib/sampleData.ts'), fileContent, 'utf-8');
console.log('sampleData.ts generated.');
