// ============================================================
// Around Ethiopia — Tourism Attractions & Cultural Heritage Dataset
//
// Curated with official information from:
// - Ministry of Tourism Ethiopia (https://mot.gov.et/)
// - GetYourGuide Top Ethiopia Tours & Things to Do
// - Google Maps coordinates & essential nearby services
//   (Hospitals & Medical Care, Game Zones & Recreation, Lodges & Dining)
// ============================================================

export interface NearbyHospital {
  name: string;
  type: 'General Hospital' | 'Referral Hospital' | 'University Medical Center' | 'Emergency Clinic';
  distanceKm: number;
  phone: string;
  address: string;
  googleMapsUrl: string;
  emergencyAvailable: boolean;
}

export interface NearbyGameZone {
  name: string;
  type: 'Adventure Park & Zipline' | 'Amusement & Fun Park' | 'Water Sports & Marina' | 'Recreation Gardens' | 'Trekking Activity Center' | 'Cultural Game Center';
  distanceKm: number;
  description: string;
  address: string;
  googleMapsUrl: string;
}

export interface NearbyStay {
  name: string;
  stars: number;
  rating: number;
  pricePerNightEtb: number;
  distanceKm: number;
  highlights: string;
}

export interface NearbyDining {
  name: string;
  specialty: string;
  rating: number;
  avgPriceEtb: number;
  distanceKm: number;
}

export interface GetYourGuideTour {
  title: string;
  duration: string;
  rating: number;
  reviewCount: number;
  priceUsd: number;
  freeCancellation: boolean;
  highlights: string[];
  bookingUrl: string;
}

export interface TourismAttraction {
  id: string;
  slug: string;
  title: string;
  amharicTitle: string;
  region: string;
  city: string;
  category: 'UNESCO World Heritage' | 'Natural Wonder' | 'Cultural Citadel' | 'Wildlife & Trekking' | 'Sacred & Pilgrimage' | 'Urban & Recreation';
  badge: string;
  heroImage: string;
  galleryImages: string[];
  description: string;
  highlights: string[];
  unescoInscribedYear?: number;
  ticketPrice: {
    etbResident: number;
    etbForeigner: number;
    unit: string;
    note: string;
  };
  bestTimeToVisit: string;
  operatingHours: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  address: string;
  googleMapsUrl: string;
  motOfficialSource: {
    agency: string;
    website: string;
    verified: boolean;
  };
  nearbyAmenities: {
    hospitals: NearbyHospital[];
    gameZonesAndRecreation: NearbyGameZone[];
    stays: NearbyStay[];
    dining: NearbyDining[];
  };
  getYourGuideTours: GetYourGuideTour[];
}

export const TOURISM_ATTRACTIONS: TourismAttraction[] = [
  // 1. Lalibela Rock-Hewn Churches
  {
    id: 'attraction-lalibela-churches',
    slug: 'rock-hewn-churches-lalibela',
    title: 'Rock-Hewn Churches of Lalibela',
    amharicTitle: 'የላሊበላ ውቅር አብያተ ክርስቲያናት',
    region: 'Amhara',
    city: 'Lalibela',
    category: 'UNESCO World Heritage',
    badge: 'UNESCO World Heritage Site (1978)',
    heroImage: 'https://upload.wikimedia.org/wikipedia/commons/3/36/Rock-Hewn_Churches%2C_Lalibela-107581.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/4/47/Bet_Giyorgis_Rock-Hewn_Church_-_Lalibela_-_Ethiopia_-_03_%288732136296%29.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/3/36/Biete_Ghiorgis_%28House_of_St._George%29_Lalibela_Ethiopia_%282%29.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/9/92/Interior_of_Bet_Maryam_Rock-Hewn_Church_-_Lalibela_-_Ethiopia_-_01_%288724849565%29.jpg',
    ],
    description:
      'Known as the "Eighth Wonder of the World" and "New Jerusalem," Lalibela features 11 medieval monolithic and semi-monolithic cave churches hand-chiselled directly out of solid red volcanic tuff in the 12th century under King Gebre Mesqel Lalibela. The world-famous cruciform Church of St. George (Biete Giyorgis) stands connected by subterranean trenches, ceremonial tunnels, and catacombs, remaining a vibrant living sanctuary for Ethiopian Orthodox Christian worship.',
    highlights: [
      'World-famous monolithic cross church Biete Giyorgis (Church of St. George)',
      'Subterranean catacombs, baptismal fonts, and connecting rock-cut trenches',
      'Biete Medhane Alem — the largest monolithic rock-hewn church on Earth',
      'Living Christian pilgrimage center with daily dawn liturgical chanting',
    ],
    unescoInscribedYear: 1978,
    ticketPrice: {
      etbResident: 300,
      etbForeigner: 6000,
      unit: 'pass valid for 4 days across all 11 churches',
      note: 'Includes licensed parish guide coordination and museum access',
    },
    bestTimeToVisit: 'October to March (Dry sunny weather; Timkat in January is unforgettable)',
    operatingHours: 'Daily 06:00 – 12:00, 14:00 – 17:30',
    coordinates: { latitude: 12.0319, longitude: 39.0411 },
    address: 'Lalibela Historic Sacred Compound, Lasta, North Wollo, Amhara Region, Ethiopia',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Rock-Hewn+Churches+of+Lalibela+Ethiopia',
    motOfficialSource: {
      agency: 'Ministry of Tourism Ethiopia (MOT)',
      website: 'https://mot.gov.et/',
      verified: true,
    },
    nearbyAmenities: {
      hospitals: [
        {
          name: 'Lalibela Primary Hospital',
          type: 'General Hospital',
          distanceKm: 1.2,
          phone: '+251 33 336 0033',
          address: 'Main Hospital Road, Lalibela Town',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Lalibela+Hospital+Ethiopia',
          emergencyAvailable: true,
        },
        {
          name: 'Rohas Specialized Clinic & Emergency Care',
          type: 'Emergency Clinic',
          distanceKm: 0.8,
          phone: '+251 33 336 0412',
          address: 'Near Lalibela Bus Station, Lalibela',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Rohas+Clinic+Lalibela+Ethiopia',
          emergencyAvailable: true,
        },
      ],
      gameZonesAndRecreation: [
        {
          name: 'Mount Lasta High-Plateau Horse Trekking & Activity Camp',
          type: 'Trekking Activity Center',
          distanceKm: 2.5,
          description: 'High-altitude pony rides, campfire game sessions, and traditional stone games overlooking the valley.',
          address: 'Ridge Route to Ashetan Maryam, Lalibela',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ashetan+Maryam+Trek+Lalibela',
        },
        {
          name: 'Lalibela Youth Cultural Recreation Center',
          type: 'Cultural Game Center',
          distanceKm: 0.9,
          description: 'Table tennis, foosball tables, outdoor volleyball court, and local board games (Gebeta / Mancala).',
          address: 'Town Square, Lalibela',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Lalibela+Youth+Center+Ethiopia',
        },
      ],
      stays: [
        { name: 'Mezena Lodge Lalibela', stars: 4, rating: 4.8, pricePerNightEtb: 7800, distanceKm: 1.4, highlights: 'Panoramic valley views, heated pool, stone cottages' },
        { name: 'Maribela Hotel', stars: 4, rating: 4.7, pricePerNightEtb: 6200, distanceKm: 1.1, highlights: 'Cliff-edge balconies, organic farm meals, airport transfer' },
        { name: 'Harbe Hotel', stars: 3, rating: 4.5, pricePerNightEtb: 3800, distanceKm: 0.6, highlights: 'Walking distance to Northern group of churches' },
      ],
      dining: [
        { name: 'Ben Abeba Restaurant', specialty: 'Architectural sunset fusion & ginger pumpkin soup', rating: 4.9, avgPriceEtb: 600, distanceKm: 1.8 },
        { name: 'Kana Restaurant & Cultural Bar', specialty: 'Authentic Shekla Tibs, fresh Tej & fasting vegan buffet', rating: 4.7, avgPriceEtb: 450, distanceKm: 0.5 },
        { name: 'Unique Cultural Restaurant', specialty: 'Doro Wat cooked with local berbere and buna ceremony', rating: 4.6, avgPriceEtb: 400, distanceKm: 0.7 },
      ],
    },
    getYourGuideTours: [
      {
        title: 'Full-Day Lalibela 11 Rock-Hewn Churches Guided Walking Tour',
        duration: '7–8 hours',
        rating: 4.9,
        reviewCount: 380,
        priceUsd: 65,
        freeCancellation: true,
        highlights: ['Expert local historian guide', 'Skip-the-line entrance pass support', 'Includes Bet Giyorgis sunset'],
        bookingUrl: 'https://www.getyourguide.com/-l169095/?cmp=bing&keyword=lalibela+tours',
      },
      {
        title: '2-Day Lalibela Heritage Pilgrimage & Ashetan Maryam Monastery Trek',
        duration: '2 days',
        rating: 4.8,
        reviewCount: 195,
        priceUsd: 140,
        freeCancellation: true,
        highlights: ['Highland mule trek to 3,100m monastery', 'Private church tour', 'Traditional home dinner'],
        bookingUrl: 'https://www.getyourguide.com/-l169095/?cmp=bing&keyword=lalibela+ashetan+tour',
      },
    ],
  },

  // 2. Simien Mountains National Park & Ras Dashen
  {
    id: 'attraction-simien-mountains',
    slug: 'simien-mountains-national-park',
    title: 'Simien Mountains National Park & Ras Dashen',
    amharicTitle: 'ስሜን ተራሮች ብሔራዊ ፓርክ',
    region: 'Amhara',
    city: 'Debark / Gondar',
    category: 'UNESCO World Heritage',
    badge: 'UNESCO Natural Heritage & Highest Peak',
    heroImage: 'https://upload.wikimedia.org/wikipedia/commons/5/53/GeladaTroopSimienMountains.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/3/3c/Gelada_Baboons%2C_Simien_Mountains%2C_Ethiopia_%282457852901%29.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/a/a6/Gelada_03.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/e/e3/Geladas_near_Chennek.jpg',
    ],
    description:
      'Often called "The Grand Canyon of Africa" or "Roof of Africa," the Simien Mountains are a spectacular UNESCO World Heritage wilderness of dramatic jagged peaks, 1,500m precipitous cliffs, and deep valleys. Home to Ras Dashen (4,550m, Ethiopia’s tallest mountain), the park is the global sanctuary for rare endemic wildlife: the friendly Gelada "Bleeding-Heart" baboons, endangered Walia Ibex, and the elusive Ethiopian Wolf.',
    highlights: [
      'Witness hundreds of wild Gelada baboons grazing at arm’s length at Sankaber',
      'Climb Ras Dashen (4,550 meters) — highest summit in Ethiopia',
      'Gaze over Jinbar Waterfall plunging 500 meters into Geech abyss',
      'Spot the critically endangered Walia Ibex on the crags of Chennek',
    ],
    unescoInscribedYear: 1978,
    ticketPrice: {
      etbResident: 150,
      etbForeigner: 1200,
      unit: 'per day park conservation fee',
      note: 'Park scout and certified trekking guide required by Ethiopian Wildlife Conservation Authority',
    },
    bestTimeToVisit: 'September to November (Wildflowers & green pastures), December to March (Clear blue skies for photography)',
    operatingHours: 'Park Headquarter Open Daily 08:00 – 17:30',
    coordinates: { latitude: 13.1833, longitude: 38.0667 },
    address: 'Simien Mountains National Park, Park Headquarters, Debark, Amhara, Ethiopia',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Simien+Mountains+National+Park+Ethiopia',
    motOfficialSource: {
      agency: 'Ministry of Tourism Ethiopia (MOT) & EWCA',
      website: 'https://mot.gov.et/',
      verified: true,
    },
    nearbyAmenities: {
      hospitals: [
        {
          name: 'Debark General & Emergency Referral Hospital',
          type: 'General Hospital',
          distanceKm: 5.0,
          phone: '+251 58 117 0045',
          address: 'Main Highway, Debark Town (Park Gateway)',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Debark+Hospital+Ethiopia',
          emergencyAvailable: true,
        },
        {
          name: 'University of Gondar Comprehensive Referral Hospital',
          type: 'University Medical Center',
          distanceKm: 100.0,
          phone: '+251 58 111 0243',
          address: 'Hospital Hill, Gondar (Primary Regional Trauma Center)',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=University+of+Gondar+Hospital',
          emergencyAvailable: true,
        },
      ],
      gameZonesAndRecreation: [
        {
          name: 'Simien Lodge Adventure & Outdoor Activity Center',
          type: 'Adventure Park & Zipline',
          distanceKm: 22.0,
          description: 'Africa’s highest hotel (3,260m) featuring mountain biking, outdoor chess, solar-heated solar dome, and high-altitude star gazing.',
          address: 'Near Buyit Ras, Simien National Park',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Simien+Lodge+Ethiopia',
        },
        {
          name: 'Debark Trekker Fun Base & Campfire Games',
          type: 'Trekking Activity Center',
          distanceKm: 4.2,
          description: 'Outdoor campfire storytelling, dartboards, acclimatization running trails, and equipment rental hub.',
          address: 'Park Office Road, Debark',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Debark+Simien+Scouts+Ethiopia',
        },
      ],
      stays: [
        { name: 'Simien Lodge', stars: 4, rating: 4.8, pricePerNightEtb: 11500, distanceKm: 22.0, highlights: 'Highest lodge in Africa at 3,260m, fiberglass pods, panoramic views' },
        { name: 'Limalimo Lodge', stars: 5, rating: 4.9, pricePerNightEtb: 16500, distanceKm: 12.0, highlights: 'Luxury eco-chic cliff resort, rammed-earth architecture, gourmet dining' },
        { name: 'Simerian Hotel Debark', stars: 3, rating: 4.3, pricePerNightEtb: 2800, distanceKm: 4.5, highlights: 'Clean expedition staging hotel with hot showers & trekking gear lockers' },
      ],
      dining: [
        { name: 'Limalimo Horizon Restaurant', specialty: 'Ethiopian-international organic farm-to-table dining', rating: 4.9, avgPriceEtb: 950, distanceKm: 12.0 },
        { name: 'Debark Highland Grill & Cafe', specialty: 'Hot beef tibs, lentil soup & fresh mountain rosemary tea', rating: 4.5, avgPriceEtb: 300, distanceKm: 4.8 },
      ],
    },
    getYourGuideTours: [
      {
        title: '3-Day Simien Mountains Trek: Sankaber, Jinbar Waterfall & Chennek',
        duration: '3 days',
        rating: 4.9,
        reviewCount: 420,
        priceUsd: 290,
        freeCancellation: true,
        highlights: ['All camping gear & mountain cook included', 'Gelada baboon close encounters', 'Scenic 4x4 transfers from Gondar'],
        bookingUrl: 'https://www.getyourguide.com/-l169095/?cmp=bing&keyword=simien+mountains+trek',
      },
      {
        title: 'Full-Day Simien Mountains Scenic Day Trip from Gondar',
        duration: '10 hours',
        rating: 4.7,
        reviewCount: 260,
        priceUsd: 95,
        freeCancellation: true,
        highlights: ['Round-trip transport from Gondar', 'Guaranteed Gelada baboon viewing', 'Picnic lunch on cliff edge'],
        bookingUrl: 'https://www.getyourguide.com/-l169095/?cmp=bing&keyword=simien+day+trip+gondar',
      },
    ],
  },

  // 3. Danakil Depression & Erta Ale Volcano
  {
    id: 'attraction-danakil-depression',
    slug: 'danakil-depression-erta-ale',
    title: 'Danakil Depression & Erta Ale Volcano',
    amharicTitle: 'ዳናኪል የመሬት መንቀጥቀጥ ስምጥ እና ኤርታ አሌ',
    region: 'Afar',
    city: 'Dallol / Semera',
    category: 'Natural Wonder',
    badge: 'Hottest Place on Earth & Active Lava Lake',
    heroImage: 'https://upload.wikimedia.org/wikipedia/commons/1/1b/ET_Afar_asv2018-01_img100_Ertale.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/4/40/Erta_Ale_%286900576021%29.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/8/84/Lava_Lake_in_Erta_Ale_Volcano_in_Ethiopia_20080501.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/7/7c/Volc%C3%A1n_Erta_Ale_%28Etiop%C3%ADa%29.jpg',
    ],
    description:
      'One of the most extraordinary, otherworldly landscapes on the planet, the Danakil Depression lies at the intersection of three tectonic plates in the Afar Triangle, dropping to 125 meters below sea level. Highlights include Dallol, an explosive neon-yellow and emerald hydrothermal field of sulfur hot springs, bubbling mineral geysers, and vast blinding-white salt flats of Lake Karum where Afar salt cutters still load camel caravans. Nearby Erta Ale is one of the world’s few continuous glowing basaltic lava lakes.',
    highlights: [
      'Dallol hydrothermal field: neon yellow, orange, and turquoise acid pools',
      'Erta Ale shield volcano: night trek to the glowing molten lava caldera',
      'Lake Karum salt flats: infinite mirror reflections & sunset camel salt caravans',
      'Lake Assale natural sulfur hot springs and salt mountain canyons',
    ],
    ticketPrice: {
      etbResident: 800,
      etbForeigner: 4500,
      unit: 'regional expedition permit fee',
      note: 'Must be visited with licensed 4WD convoy, police escort, and local Afar scouts',
    },
    bestTimeToVisit: 'November to February (Mildest temperatures; daytime highs 35°C vs summer 50°C+)',
    operatingHours: 'Organized Expedition Access (Dawn and dusk exploration)',
    coordinates: { latitude: 14.2417, longitude: 40.3000 },
    address: 'Danakil Depression, Dallol & Erta Ale Caldera, Afar Regional State, Ethiopia',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Danakil+Depression+Dallol+Ethiopia',
    motOfficialSource: {
      agency: 'Ministry of Tourism Ethiopia (MOT) & Afar Tourism Bureau',
      website: 'https://mot.gov.et/',
      verified: true,
    },
    nearbyAmenities: {
      hospitals: [
        {
          name: 'Semera University Comprehensive Specialized Referral Hospital',
          type: 'Referral Hospital',
          distanceKm: 180.0,
          phone: '+251 33 666 0190',
          address: 'Semera City Center, Afar Capital',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Semera+Hospital+Afar+Ethiopia',
          emergencyAvailable: true,
        },
        {
          name: 'Berhale Emergency Health Center & Trauma Outpost',
          type: 'Emergency Clinic',
          distanceKm: 65.0,
          phone: '+251 33 661 0022',
          address: 'Main Expedition Gate, Berhale Town, Afar',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Berhale+Clinic+Afar+Ethiopia',
          emergencyAvailable: true,
        },
      ],
      gameZonesAndRecreation: [
        {
          name: 'Lake Karum Salt Flat 4x4 Dune Exploration & Sandboarding',
          type: 'Adventure Park & Zipline',
          distanceKm: 15.0,
          description: 'Expedition driving across infinite salt plains, optical illusion photography, and evening star-gazing sessions under zero light pollution.',
          address: 'Lake Karum Salt Basin, Dallol',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Lake+Karum+Danakil',
        },
        {
          name: 'Afar Cultural Music & Campfire Gathering Hub',
          type: 'Cultural Game Center',
          distanceKm: 8.0,
          description: 'Traditional Afar Dagu communication circle, drumming, bread baking on hot stones, and open-air stargazing.',
          address: 'Hamad Ela Camp, Danakil',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Hamad+Ela+Danakil+Ethiopia',
        },
      ],
      stays: [
        { name: 'Hamad Ela Starlit Open-Air Expedition Camp', stars: 3, rating: 4.6, pricePerNightEtb: 3500, distanceKm: 8.0, highlights: 'Authentic wicker wooden beds under the Milky Way with fresh cooked meals' },
        { name: 'Erta Ale Caldera Base Camp', stars: 2, rating: 4.4, pricePerNightEtb: 2800, distanceKm: 2.0, highlights: 'Volcano rim stone huts, early morning descent, thermal views' },
        { name: 'Kuriftu Resort & Spa Semera', stars: 4, rating: 4.7, pricePerNightEtb: 6500, distanceKm: 180.0, highlights: 'Air-conditioned luxury oasis before and after the desert expedition' },
      ],
      dining: [
        { name: 'Expedition Field Chef Banquet', specialty: 'Hot spiced roast goat, fresh flatbread & spiced shiro under desert stars', rating: 4.8, avgPriceEtb: 500, distanceKm: 0.1 },
        { name: 'Semera Palm Dining Lounge', specialty: 'Chilled watermelon, grilled tilapia & ice-cold juices', rating: 4.5, avgPriceEtb: 400, distanceKm: 180.0 },
      ],
    },
    getYourGuideTours: [
      {
        title: '3-Day Danakil Depression Expedition: Dallol, Salt Lakes & Erta Ale',
        duration: '3 days / 2 nights',
        rating: 4.9,
        reviewCount: 510,
        priceUsd: 380,
        freeCancellation: true,
        highlights: ['Air-conditioned Land Cruisers with armed Afar scouts', 'Night hike to glowing lava lake', 'All meals, camping gear & water included'],
        bookingUrl: 'https://www.getyourguide.com/-l169095/?cmp=bing&keyword=danakil+depression+tour',
      },
      {
        title: '4-Day Danakil & Tigray Rock Churches Combined Overland Tour',
        duration: '4 days',
        rating: 4.8,
        reviewCount: 310,
        priceUsd: 490,
        freeCancellation: true,
        highlights: ['Dallol sulfur geysers + Gheralta cliff churches', 'Expert English-speaking geologist guide'],
        bookingUrl: 'https://www.getyourguide.com/-l169095/?cmp=bing&keyword=danakil+gheralta+tour',
      },
    ],
  },

  // 4. Fasil Ghebbi (Royal Enclosure of Gondar)
  {
    id: 'attraction-fasil-ghebbi-gondar',
    slug: 'fasil-ghebbi-castles-gondar',
    title: 'Fasil Ghebbi (Royal Enclosure of Gondar)',
    amharicTitle: 'ፋሲል ግቢ የጎንደር ነገስታት ቤተ መንግስት',
    region: 'Amhara',
    city: 'Gondar',
    category: 'UNESCO World Heritage',
    badge: 'UNESCO World Heritage Site (1979)',
    heroImage: 'https://upload.wikimedia.org/wikipedia/commons/8/8f/Fasilides_Palace_01.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/e/e1/ET_Gondar_asv2018-02_img03_Fasil_Ghebbi.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/2/22/ET_Gondar_asv2018-02_img05_Fasil_Ghebbi.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/2/20/ET_Gondar_asv2018-02_img07_Fasil_Ghebbi.jpg',
    ],
    description:
      'Referred to as the "Camelot of Africa," Fasil Ghebbi is a 70,000-square-meter fortified royal palace compound founded in 1636 by Emperor Fasilides. The citadel is enclosed by a 900-meter stone wall with 12 historic gates. It displays unique architecture blending Hindu, Arab, Baroque, and indigenous Aksumite styles. Nearby Fasilides’ Bath is the epicenter of the mesmerizing annual Timkat (Epiphany) celebration, where thousands plunge into blessed water.',
    highlights: [
      'Emperor Fasilides three-story stone castle with battlements and corner towers',
      'Banqueting hall of Emperor Yohannes I and library of Emperor Yohannes',
      'Empress Mentewab Palace and royal chancellery',
      'Fasilides’ Bath (historic ceremonial pool enclosed by banyan tree roots)',
      'Debre Berhan Selassie Church with famous painted ceiling of 135 winged cherubs',
    ],
    unescoInscribedYear: 1979,
    ticketPrice: {
      etbResident: 100,
      etbForeigner: 300,
      unit: 'entrance ticket for castle compound + Fasilides Bath',
      note: 'Certified local museum guide available at front entrance for ~500 ETB',
    },
    bestTimeToVisit: 'Year-round, with peak festive atmosphere in January during Timkat (Epiphany)',
    operatingHours: 'Daily 08:30 – 12:30, 13:30 – 17:30',
    coordinates: { latitude: 12.6078, longitude: 37.4697 },
    address: 'Post Office Square, Central Gondar, Amhara Region, Ethiopia',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Fasil+Ghebbi+Gondar+Ethiopia',
    motOfficialSource: {
      agency: 'Ministry of Tourism Ethiopia (MOT)',
      website: 'https://mot.gov.et/',
      verified: true,
    },
    nearbyAmenities: {
      hospitals: [
        {
          name: 'University of Gondar Comprehensive Specialized Hospital',
          type: 'University Medical Center',
          distanceKm: 2.8,
          phone: '+251 58 111 0243',
          address: 'Hospital Hill, Central Gondar',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=University+of+Gondar+Hospital',
          emergencyAvailable: true,
        },
        {
          name: 'Ibex Specialized Medical Clinic',
          type: 'Emergency Clinic',
          distanceKm: 1.0,
          phone: '+251 58 111 4422',
          address: 'Piazza Area, Gondar',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ibex+Clinic+Gondar',
          emergencyAvailable: true,
        },
      ],
      gameZonesAndRecreation: [
        {
          name: 'Fasilides Bath Historical Park & Public Recreation Grounds',
          type: 'Recreation Gardens',
          distanceKm: 1.2,
          description: 'Sprawling shady park with ancient ficus banyan trees, walking paths, seasonal boat paddling, and open lawns.',
          address: 'Fasilides Bath Road, Gondar',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Fasilides+Bath+Gondar',
        },
        {
          name: 'Gondar Piazza Youth Play & Gaming Lounge',
          type: 'Cultural Game Center',
          distanceKm: 0.5,
          description: 'PlayStation consoles, billiards, board games, and local coffee terrace.',
          address: 'Piazza Circle, Gondar',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Piazza+Gondar+Ethiopia',
        },
      ],
      stays: [
        { name: 'Goha Hotel Gondar', stars: 3, rating: 4.5, pricePerNightEtb: 4400, distanceKm: 2.4, highlights: 'Hilltop swimming pool with bird’s-eye view of Fasil Ghebbi castles' },
        { name: 'Gondar Hills Resort', stars: 4, rating: 4.8, pricePerNightEtb: 8200, distanceKm: 3.1, highlights: 'Eco-stone luxury suites, heated outdoor pool, craft cocktail bar' },
        { name: 'Florida International Hotel', stars: 4, rating: 4.4, pricePerNightEtb: 3900, distanceKm: 1.8, highlights: 'Gym, sauna, large swimming pool, airport transfer' },
      ],
      dining: [
        { name: 'Four Sisters Restaurant', specialty: 'Legendary Ethiopian banquet buffet with live traditional harp (Krar) music', rating: 4.8, avgPriceEtb: 650, distanceKm: 1.5 },
        { name: 'Master Chef Traditional Restaurant', specialty: 'Sizzling lamb Derek Tibs, fresh shiro & freshly baked injera', rating: 4.6, avgPriceEtb: 380, distanceKm: 0.4 },
      ],
    },
    getYourGuideTours: [
      {
        title: 'Historical Half-Day Tour of Gondar: Castles & Debre Berhan Selassie',
        duration: '4 hours',
        rating: 4.8,
        reviewCount: 290,
        priceUsd: 45,
        freeCancellation: true,
        highlights: ['Includes Fasil Ghebbi and Fasilides’ Bath', 'Cherub ceiling church guided tour', 'Hotel pickup & drop-off'],
        bookingUrl: 'https://www.getyourguide.com/-l169095/?cmp=bing&keyword=gondar+castle+tours',
      },
    ],
  },

  // 5. Harar Jugol & Night Hyena Feeding
  {
    id: 'attraction-harar-jugol',
    slug: 'harar-jugol-hyena-feeding',
    title: 'Harar Jugol (Fortified Historic Citadel) & Hyena Man',
    amharicTitle: 'ሐረር ጁጎል እና የጅብ መጋቢ ባህል',
    region: 'Harari',
    city: 'Harar',
    category: 'UNESCO World Heritage',
    badge: 'UNESCO 4th Holy City of Islam',
    heroImage: 'https://upload.wikimedia.org/wikipedia/commons/d/d6/Town_of_Harar_with_Citywall.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/4/44/Walled_City_of_Harar%2C_Ethiopia_%288112277707%29.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/0/01/Harar_city_%28Ethiopia%29.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/2/20/Harar_Gate.jpg',
    ],
    description:
      'Surrounded by a 4-meter-high, 16th-century stone wall built to repel invaders, Harar Jugol is considered the 4th holiest city in Islam. Inside the compact 48-hectare citadel lies an intoxicating labyrinth of 368 narrow alleys, 82 historic mosques, 102 shrines, and pastel-painted traditional Harari adare houses. At dusk outside the historic gates, experience the world-famous tradition of the "Hyena Men", who call wild spotted hyenas by name and hand-feed them strips of meat.',
    highlights: [
      'Nightly hand-feeding of wild spotted hyenas outside Fallana and Erer gates',
      'Explore 82 mosques including the 10th-century Jamia Mosque',
      'Visit Arthur Rimbaud Cultural Center in a restored French-Harari mansion',
      'Harari traditional house (Gegar) architecture with handmade basketry (Mesob)',
      'Famous Harari specialty coffee roasted fresh on charcoal',
    ],
    unescoInscribedYear: 2006,
    ticketPrice: {
      etbResident: 100,
      etbForeigner: 250,
      unit: 'per spectator at hyena feeding ceremony',
      note: 'Daytime museums (Rimbaud House, Harar National Museum) have small 50–100 ETB entry fees',
    },
    bestTimeToVisit: 'October to May (Pleasant highland temperatures, vibrant evening street life)',
    operatingHours: 'Old Citadel open 24/7; Hyena Feeding nightly from 18:45 – 20:00',
    coordinates: { latitude: 9.3139, longitude: 42.1317 },
    address: 'Fallana Gate & Old Walled Citadel, Harar, Harari Regional State, Ethiopia',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Harar+Jugol+Ethiopia',
    motOfficialSource: {
      agency: 'Ministry of Tourism Ethiopia (MOT) & Harari Tourism Bureau',
      website: 'https://mot.gov.et/',
      verified: true,
    },
    nearbyAmenities: {
      hospitals: [
        {
          name: 'Hiwot Fana Comprehensive Specialized University Hospital',
          type: 'University Medical Center',
          distanceKm: 1.8,
          phone: '+251 25 666 1890',
          address: 'Hospital Road, Harar City',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Hiwot+Fana+Hospital+Harar',
          emergencyAvailable: true,
        },
        {
          name: 'Jugal Hospital Harar',
          type: 'General Hospital',
          distanceKm: 0.6,
          phone: '+251 25 666 0145',
          address: 'Near Old City Walls, Harar',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Jugal+Hospital+Harar',
          emergencyAvailable: true,
        },
      ],
      gameZonesAndRecreation: [
        {
          name: 'Ras Mekonnen Memorial Recreation Park',
          type: 'Recreation Gardens',
          distanceKm: 1.0,
          description: 'Spacious public park with shaded gazebos, flower gardens, outdoor chess & check boards, and children’s swings.',
          address: 'Outer Ring, Harar',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ras+Mekonnen+Park+Harar',
        },
        {
          name: 'Harar Youth Entertainment & Snooker Club',
          type: 'Cultural Game Center',
          distanceKm: 0.8,
          description: 'Billiards, table tennis, foosball, and live sports broadcasting hall.',
          address: 'Shoa Gate, Harar',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Shoa+Gate+Harar',
        },
      ],
      stays: [
        { name: 'Grand Gato Hotel Harar', stars: 3, rating: 4.5, pricePerNightEtb: 3200, distanceKm: 1.2, highlights: 'Comfortable modern rooms, terrace cafe, generator backup' },
        { name: 'Rowda Cultural Guesthouse', stars: 3, rating: 4.8, pricePerNightEtb: 2800, distanceKm: 0.3, highlights: 'Authentic 18th-century Harari heritage home with vibrant rugs & wall baskets' },
        { name: 'Ras Hotel Harar', stars: 3, rating: 4.2, pricePerNightEtb: 2400, distanceKm: 1.5, highlights: 'Colonial-era architecture with peaceful gardens' },
      ],
      dining: [
        { name: 'Fresh Touch Restaurant & Pastry', specialty: 'Harari lamb curry, fresh sambusa, spiced tea & Italian pastries', rating: 4.7, avgPriceEtb: 320, distanceKm: 0.7 },
        { name: 'Hirbe Cultural Restaurant', specialty: 'Traditional Harari communal injera with beef wat & sweet halwa', rating: 4.6, avgPriceEtb: 280, distanceKm: 0.4 },
      ],
    },
    getYourGuideTours: [
      {
        title: 'Harar Walled City Discovery Tour & Night Hyena Feeding Experience',
        duration: 'Full Day & Evening',
        rating: 4.9,
        reviewCount: 220,
        priceUsd: 75,
        freeCancellation: true,
        highlights: ['Night hyena feeding participation', 'Rimbaud Museum & Harari house visit', 'Traditional coffee tasting'],
        bookingUrl: 'https://www.getyourguide.com/-l169095/?cmp=bing&keyword=harar+hyena+tour',
      },
    ],
  },

  // 6. National Museum of Ethiopia (Lucy / Dinkinesh)
  {
    id: 'attraction-national-museum-addis',
    slug: 'national-museum-ethiopia-lucy',
    title: 'National Museum of Ethiopia (Lucy / Dinkinesh)',
    amharicTitle: 'የኢትዮጵያ ብሔራዊ ሙዚየም (ድንቅነሽ)',
    region: 'Addis Ababa',
    city: 'Addis Ababa',
    category: 'Cultural Citadel',
    badge: 'Cradle of Humankind · 3.2M-Year-Old Lucy',
    heroImage: 'https://upload.wikimedia.org/wikipedia/commons/4/41/Lucy_%28Australopithecus%29_National_Museum_of_Ethiopia.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/4/41/Lucy_%28Australopithecus%29_National_Museum_of_Ethiopia.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/8/8f/Fasilides_Palace_01.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/3/36/Rock-Hewn_Churches%2C_Lalibela-107581.jpg',
    ],
    description:
      'Home to the iconic 3.2-million-year-old fossilized skeleton of Australopithecus afarensis, affectionately known in Ethiopia as "Dinkinesh" ("You are marvelous") and internationally as "Lucy." The National Museum of Ethiopia is the preeminent paleontological treasure in Africa. Beyond early hominids like "Selam" (3.3M years old), the museum exhibits imperial crowns and thrones of Emperor Haile Selassie and Menelik II, ancient Aksumite inscriptions, and classical Ethiopian oil paintings.',
    highlights: [
      'Original paleontological casts of 3.2M-year-old Lucy (Dinkinesh) and Selam',
      'Imperial ceremonial thrones, jewel-encrusted crowns, and royal robes',
      'Extensive archaeological collection of Pre-Aksumite Sabian stone tablets',
      'Tranquil shaded garden with contemporary bronze sculptures and Lucy Cafe',
    ],
    ticketPrice: {
      etbResident: 20,
      etbForeigner: 50,
      unit: 'museum entrance ticket',
      note: 'One of the most affordable premier national museums in the world',
    },
    bestTimeToVisit: 'Year-round; mornings offer serene viewing before tour groups arrive',
    operatingHours: 'Tuesday to Sunday 08:30 – 17:00 (Closed Mondays)',
    coordinates: { latitude: 9.0384, longitude: 38.7619 },
    address: 'King George VI Avenue, Arat Kilo, Addis Ababa, Ethiopia',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=National+Museum+of+Ethiopia+Addis+Ababa',
    motOfficialSource: {
      agency: 'Ministry of Tourism Ethiopia (MOT) & Authority for Research and Conservation of Cultural Heritage (ARCCH)',
      website: 'https://mot.gov.et/',
      verified: true,
    },
    nearbyAmenities: {
      hospitals: [
        {
          name: 'St. Paul’s Hospital Millennium Medical College',
          type: 'University Medical Center',
          distanceKm: 3.2,
          phone: '+251 11 275 0125',
          address: 'Gulele Sub-city, Swaziland St, Addis Ababa',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=St+Paul+Hospital+Addis+Ababa',
          emergencyAvailable: true,
        },
        {
          name: 'Yekatit 12 Hospital Medical College',
          type: 'General Hospital',
          distanceKm: 1.4,
          phone: '+251 11 155 3065',
          address: 'Siddist Kilo, Arada Sub-city, Addis Ababa',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Yekatit+12+Hospital+Addis+Ababa',
          emergencyAvailable: true,
        },
      ],
      gameZonesAndRecreation: [
        {
          name: 'Friendship Park & Musical Dancing Fountain Plaza',
          type: 'Amusement & Fun Park',
          distanceKm: 2.1,
          description: 'Magnificent 30-hectare park with dancing water fountains, artificial lake boat pedal rides, artificial waterfall, and flower gardens.',
          address: 'Across from Prime Minister Office, Arat Kilo, Addis Ababa',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Friendship+Park+Addis+Ababa',
        },
        {
          name: 'Addis Virtual Reality & Family Game Center (Bole & Arada)',
          type: 'Amusement & Fun Park',
          distanceKm: 3.5,
          description: 'Virtual reality simulators, arcade machines, laser tag, and indoor kids soft play zone.',
          address: 'Churchill Avenue, Piazza, Addis Ababa',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Game+Center+Addis+Ababa',
        },
      ],
      stays: [
        { name: 'Sheraton Addis, a Luxury Collection Hotel', stars: 5, rating: 4.8, pricePerNightEtb: 22000, distanceKm: 2.5, highlights: 'Underground music pool, 8 fine restaurants, lush gardens' },
        { name: 'Radisson Blu Hotel Addis Ababa', stars: 5, rating: 4.7, pricePerNightEtb: 14500, distanceKm: 3.0, highlights: 'Centrally located in Kazanchis with full-service spa' },
        { name: 'Elilly International Hotel', stars: 4, rating: 4.5, pricePerNightEtb: 6500, distanceKm: 3.2, highlights: 'Modern suites, rooftop restaurant, outdoor pool' },
      ],
      dining: [
        { name: 'Lucy Restaurant & Garden Cafe', specialty: 'Fresh grilled tilapia, shepherd salad & espresso in the museum garden', rating: 4.6, avgPriceEtb: 480, distanceKm: 0.1 },
        { name: 'Castelli Restaurant', specialty: 'Legendary 1948 Italian dining famous for pasta and antipasto in Piazza', rating: 4.8, avgPriceEtb: 1100, distanceKm: 1.8 },
      ],
    },
    getYourGuideTours: [
      {
        title: 'Best of Addis Ababa: National Museum, Mount Entoto & Holy Trinity',
        duration: '7 hours',
        rating: 4.9,
        reviewCount: 650,
        priceUsd: 55,
        freeCancellation: true,
        highlights: ['See original fossil casts of Lucy', 'Panoramic Entoto view', 'Coffee tasting in historic Piazza'],
        bookingUrl: 'https://www.getyourguide.com/-l169095/?cmp=bing&keyword=addis+ababa+city+tour',
      },
    ],
  },

  // 7. Entoto Natural Park & Adventure Zone
  {
    id: 'attraction-entoto-park',
    slug: 'entoto-natural-park-adventure',
    title: 'Entoto Natural Park & Adventure Sports',
    amharicTitle: 'እንጦጦ የተፈጥሮ ፓርክ እና የመዝናኛ ማዕከል',
    region: 'Addis Ababa',
    city: 'Addis Ababa',
    category: 'Urban & Recreation',
    badge: 'Premier Mountain Eco-Park & High-Altitude Adventure',
    heroImage: 'https://upload.wikimedia.org/wikipedia/commons/5/53/GeladaTroopSimienMountains.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/3/3c/Gelada_Baboons%2C_Simien_Mountains%2C_Ethiopia_%282457852901%29.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/1/1b/ET_Afar_asv2018-01_img100_Ertale.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/4/40/Erta_Ale_%286900576021%29.jpg',
    ],
    description:
      'Perched at an elevation of 3,200 meters along the eucalyptus-forested mountain ridge north of Addis Ababa, Entoto Natural Park is Ethiopia’s premier multi-hectare eco-park. Visitors enjoy breathtaking panoramic vistas of the Addis Ababa skyline, alongside high-adrenaline adventure facilities including East Africa’s longest zipline, go-kart racing, outdoor rope courses, horseback riding, mountain bike trails, and glamping lodges.',
    highlights: [
      'Zipline adventure soaring over mountain eucalyptus valleys',
      'Outdoor Go-Kart circuit and paintball arena',
      'Horseback riding along shaded pine and eucalyptus ridges',
      'Scenic viewpoint platforms overlooking the entire Addis Ababa cityscape',
      'Historic Entoto Maryam Church and Emperor Menelik II Palace compound',
    ],
    ticketPrice: {
      etbResident: 50,
      etbForeigner: 200,
      unit: 'general park entry',
      note: 'Individual activities priced separately (Zipline ~800 ETB, Go-Kart ~700 ETB, Horseback ~400 ETB)',
    },
    bestTimeToVisit: 'Sunny dry months (October to May), especially clear mornings and sunset golden hours',
    operatingHours: 'Daily 06:00 – 21:00',
    coordinates: { latitude: 9.0833, longitude: 38.7500 },
    address: 'Entoto Mountain Ridge, Gulele Sub-city, North Addis Ababa, Ethiopia',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Entoto+Park+Addis+Ababa',
    motOfficialSource: {
      agency: 'Ministry of Tourism Ethiopia (MOT)',
      website: 'https://mot.gov.et/',
      verified: true,
    },
    nearbyAmenities: {
      hospitals: [
        {
          name: 'Ras Desta Damtew Memorial Hospital',
          type: 'General Hospital',
          distanceKm: 6.2,
          phone: '+251 11 123 4567',
          address: 'Gulele Sub-city, Addis Ababa',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ras+Desta+Hospital+Addis+Ababa',
          emergencyAvailable: true,
        },
        {
          name: 'Korea Hospital (MCM General Hospital)',
          type: 'General Hospital',
          distanceKm: 12.0,
          phone: '+251 11 629 5420',
          address: 'Gerji, Addis Ababa (Premier International Trauma Center)',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=MCM+Korean+Hospital+Addis+Ababa',
          emergencyAvailable: true,
        },
      ],
      gameZonesAndRecreation: [
        {
          name: 'Entoto Adventure Park (On-Site Game Zone)',
          type: 'Adventure Park & Zipline',
          distanceKm: 0.1,
          description: 'High-speed Zipline, Go-Karting arena, Paintball battles, Archery targets, high ropes obstacle course, and trampoline park.',
          address: 'Entoto Park Core Zone, Addis Ababa',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Entoto+Adventure+Park',
        },
        {
          name: 'Bora Amusement Park',
          type: 'Amusement & Fun Park',
          distanceKm: 11.0,
          description: 'Addis Ababa’s classic fun park with roller coasters, bumper cars, pirate ship, and family arcade games.',
          address: 'Bole Sub-city, Near Rwanda Embassy, Addis Ababa',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bora+Amusement+Park+Addis+Ababa',
        },
      ],
      stays: [
        { name: 'Kuriftu Resort & Spa Entoto', stars: 5, rating: 4.9, pricePerNightEtb: 14000, distanceKm: 0.5, highlights: 'Luxury glamping domes, wood-fired hot tubs, Swedish spa treatments' },
        { name: 'Entoto Beth Lodge', stars: 4, rating: 4.6, pricePerNightEtb: 5200, distanceKm: 1.2, highlights: 'Cozy mountain stone chalets with fireplaces and forest balcony' },
      ],
      dining: [
        { name: 'Entoto Park View Terrace Cafe & Grill', specialty: 'Charcoal grilled steak, spicy chicken wraps & artisanal mountain coffee', rating: 4.7, avgPriceEtb: 650, distanceKm: 0.2 },
        { name: 'Kategna Traditional Restaurant (Arat Kilo)', specialty: 'World-class Beyainatu vegan feast, sizzling kitfo & fresh buna', rating: 4.8, avgPriceEtb: 550, distanceKm: 6.5 },
      ],
    },
    getYourGuideTours: [
      {
        title: 'Entoto Mountain Forest Hike, Zipline & Sunset View Experience',
        duration: '5 hours',
        rating: 4.8,
        reviewCount: 180,
        priceUsd: 50,
        freeCancellation: true,
        highlights: ['Private transport from Bole/Downtown', 'Entoto mountain panoramic photo session', 'Includes coffee ceremony'],
        bookingUrl: 'https://www.getyourguide.com/-l169095/?cmp=bing&keyword=entoto+park+tour',
      },
    ],
  },

  // 8. Blue Nile Falls (Tis Issat) & Lake Tana
  {
    id: 'attraction-blue-nile-lake-tana',
    slug: 'blue-nile-falls-lake-tana',
    title: 'Blue Nile Falls (Tis Issat) & Lake Tana Monasteries',
    amharicTitle: 'ዓባይ ፏፏቴ (ጢስ እሳት) እና የጣና ሐይቅ ገዳማት',
    region: 'Amhara',
    city: 'Bahir Dar',
    category: 'Natural Wonder',
    badge: 'Source of the Blue Nile · UNESCO Biosphere Reserve',
    heroImage: 'https://upload.wikimedia.org/wikipedia/commons/4/46/Blue_Nile_Falls_Ethiopia.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/8/88/Blue_Nile_Falls%2C_Ethiopia_%2851625800835%29.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/2/23/Blue_Nile_Falls%2C_Ethiopia_%2851624895761%29.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/2/2a/Blue_Nile_Falls%2C_Bahir_Dar%2C_Ethiopia.JPG',
    ],
    description:
      'Known locally as Tis Issat ("Smoke of Fire"), the Blue Nile Falls are an awe-inspiring natural spectacle 30 km south of Bahir Dar, where the river plunges 40 meters over a basalt cliff into a gorge throwing up perpetual spray and rainbows. A scenic walking trail crosses an arched stone bridge built by Portuguese masons in 1626. Nearby Lake Tana, the largest lake in Ethiopia, is dotted with 37 islands housing 14th-century Christian monasteries filled with medieval frescoes.',
    highlights: [
      '40-meter cascading waterfall creating constant shimmering rainbows',
      'Cross the historic 1626 Portuguese Stone Bridge over the gorge',
      'Boat cruise on Lake Tana to ancient island monasteries (Ura Kidane Mehret)',
      'Spot hippopotamuses and white pelicans at the outlet of the Blue Nile River',
    ],
    ticketPrice: {
      etbResident: 100,
      etbForeigner: 200,
      unit: 'falls national park entrance ticket',
      note: 'Lake Tana private boat charter starts around 2,500–4,000 ETB per boat',
    },
    bestTimeToVisit: 'August to November (Peak river flow following the rainy season)',
    operatingHours: 'Daily 07:00 – 18:00',
    coordinates: { latitude: 11.4910, longitude: 37.5878 },
    address: 'Tis Abay Village, 30 km South of Bahir Dar, Amhara Region, Ethiopia',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Blue+Nile+Falls+Tis+Issat+Ethiopia',
    motOfficialSource: {
      agency: 'Ministry of Tourism Ethiopia (MOT)',
      website: 'https://mot.gov.et/',
      verified: true,
    },
    nearbyAmenities: {
      hospitals: [
        {
          name: 'Tibebe Ghion Specialized Hospital Bahir Dar',
          type: 'University Medical Center',
          distanceKm: 26.0,
          phone: '+251 58 226 5500',
          address: 'University Campus, Bahir Dar',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Tibebe+Ghion+Hospital+Bahir+Dar',
          emergencyAvailable: true,
        },
        {
          name: 'Felege Hiwot Comprehensive Specialized Referral Hospital',
          type: 'Referral Hospital',
          distanceKm: 29.0,
          phone: '+251 58 220 1234',
          address: 'Hospital Road, Downtown Bahir Dar',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Felege+Hiwot+Hospital+Bahir+Dar',
          emergencyAvailable: true,
        },
      ],
      gameZonesAndRecreation: [
        {
          name: 'Lake Tana Marina Watersports & Boat Racing Center',
          type: 'Water Sports & Marina',
          distanceKm: 28.0,
          description: 'Speedboat charters, Jet-skiing, Kayaking, birdwatching cruises, and sunset lake catamaran parties.',
          address: 'Lakefront Promenade, Bahir Dar',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bahir+Dar+Marina+Ethiopia',
        },
        {
          name: 'Bahir Dar Palm Boulevard Youth Sports Field',
          type: 'Recreation Gardens',
          distanceKm: 29.0,
          description: 'Lakeside roller-skating, bicycle rentals, open-air cafes, and palm-shaded jogging tracks.',
          address: 'Lake Tana Shore Boulevard, Bahir Dar',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Lake+Tana+Boulevard+Bahir+Dar',
        },
      ],
      stays: [
        { name: 'Kuriftu Resort & Spa Bahir Dar', stars: 4, rating: 4.8, pricePerNightEtb: 7500, distanceKm: 28.5, highlights: 'Direct Lake Tana frontage, private boat dock to monasteries, spa treatments' },
        { name: 'Blue Nile Resort Hotel', stars: 4, rating: 4.6, pricePerNightEtb: 4800, distanceKm: 27.0, highlights: 'Lake view rooms, outdoor pool, garden cocktail terrace' },
        { name: 'Avanti Blue Nile Hotel', stars: 4, rating: 4.5, pricePerNightEtb: 5200, distanceKm: 28.0, highlights: 'Contemporary lakeside hotel with wellness spa and boat tour concierge' },
      ],
      dining: [
        { name: 'Desset Cultural Fish & Injera Restaurant', specialty: 'Fresh Lake Tana pan-fried Tilapia fish, fish soup & draft St. George beer', rating: 4.8, avgPriceEtb: 450, distanceKm: 28.2 },
        { name: 'Wude Mender Lake Terrace', specialty: 'Traditional clay-pot Shiro, Shekla Tibs & fresh mango avocado juice', rating: 4.6, avgPriceEtb: 380, distanceKm: 29.0 },
      ],
    },
    getYourGuideTours: [
      {
        title: 'Full-Day Bahir Dar Highlights: Lake Tana Monasteries & Blue Nile Falls',
        duration: '8 hours',
        rating: 4.9,
        reviewCount: 340,
        priceUsd: 70,
        freeCancellation: true,
        highlights: ['Private boat cruise on Lake Tana', 'Hike to Tis Issat roaring falls', 'Monastery mural guide included'],
        bookingUrl: 'https://www.getyourguide.com/-l169095/?cmp=bing&keyword=lake+tana+blue+nile+tour',
      },
    ],
  },

  // 9. Bale Mountains National Park & Sanetti Plateau
  {
    id: 'attraction-bale-mountains',
    slug: 'bale-mountains-national-park',
    title: 'Bale Mountains National Park & Sanetti Plateau',
    amharicTitle: 'የባሌ ተራሮች ብሔራዊ ፓርክ',
    region: 'Oromia',
    city: 'Dinsho / Robe',
    category: 'Wildlife & Trekking',
    badge: 'UNESCO World Heritage (2023) · Ethiopian Wolf Sanctuary',
    heroImage: 'https://upload.wikimedia.org/wikipedia/commons/e/e8/Ethiopian_wolf_%28Canis_simensis_citernii%29.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/e/e8/Ethiopian_wolf_%28Canis_simensis_citernii%29.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/4/46/Blue_Nile_Falls_Ethiopia.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/5/53/GeladaTroopSimienMountains.jpg',
    ],
    description:
      'Inscribed on the UNESCO World Heritage list in 2023, Bale Mountains National Park encompasses the largest expanse of Afro-alpine habitat on the African continent. Spanning the misty 4,000-meter Sanetti Plateau to the lush tropical canopy of the Harenna Forest, it is the primary sanctuary for the world’s rarest canid — the endangered Ethiopian Wolf (Canis simensis) — as well as the magnificent Mountain Nyala, Menelik’s bushbuck, and Bale monkey.',
    highlights: [
      'Drive across the Sanetti Plateau on the highest all-weather road in Africa (4,100m)',
      'Spot the critically endangered Ethiopian Wolf hunting giant mole rats',
      'Descend into the mystical moss-draped cloud canopy of Harenna Forest',
      'Climb Mount Tullu Dimtu (4,377m) — the second highest peak in Ethiopia',
    ],
    unescoInscribedYear: 2023,
    ticketPrice: {
      etbResident: 150,
      etbForeigner: 1000,
      unit: 'per person per day park entrance',
      note: 'Local scout fee ~300 ETB/day supports community conservation',
    },
    bestTimeToVisit: 'November to April (Dry clear season, ideal for wolf spotting)',
    operatingHours: 'Park Gates Open Daily 06:00 – 18:00',
    coordinates: { latitude: 6.8500, longitude: 39.7500 },
    address: 'Dinsho Park Headquarters, Bale Zone, Oromia Region, Ethiopia',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bale+Mountains+National+Park+Ethiopia',
    motOfficialSource: {
      agency: 'Ministry of Tourism Ethiopia (MOT) & EWCA',
      website: 'https://mot.gov.et/',
      verified: true,
    },
    nearbyAmenities: {
      hospitals: [
        {
          name: 'Goba Referral Hospital & Emergency Unit',
          type: 'Referral Hospital',
          distanceKm: 28.0,
          phone: '+251 22 661 0340',
          address: 'Hospital Road, Goba Town, Oromia',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Goba+Hospital+Ethiopia',
          emergencyAvailable: true,
        },
        {
          name: 'Robe General Hospital',
          type: 'General Hospital',
          distanceKm: 18.0,
          phone: '+251 22 665 1200',
          address: 'Main Street, Robe, Oromia',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Robe+Hospital+Ethiopia',
          emergencyAvailable: true,
        },
      ],
      gameZonesAndRecreation: [
        {
          name: 'Dinsho Community Horse Trekking & Wilderness Activity Hub',
          type: 'Trekking Activity Center',
          distanceKm: 1.0,
          description: 'Guided equestrian treks through juniper-hagenia woodlands, fly-fishing for rainbow trout, and mountain campfires.',
          address: 'Dinsho Village, Bale Zone',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Dinsho+Lodge+Ethiopia',
        },
        {
          name: 'Harenna Forest Bamboo Canopy & Waterfall Walk',
          type: 'Recreation Gardens',
          distanceKm: 45.0,
          description: 'Lush natural trail leading through wild coffee bushes, moss-covered trees, and clear thermal forest pools.',
          address: 'South Slope of Bale Mountains, Rira',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Harenna+Forest+Ethiopia',
        },
      ],
      stays: [
        { name: 'Bale Mountain Lodge (Harenna)', stars: 5, rating: 4.9, pricePerNightEtb: 18000, distanceKm: 42.0, highlights: 'Ultra-exclusive eco-luxury timber cottages in the cloud forest, wood burners, gourmet meals' },
        { name: 'Wabe Shebelle Hotel Goba', stars: 3, rating: 4.2, pricePerNightEtb: 3100, distanceKm: 27.0, highlights: 'Traditional hotel with bar, garden restaurant, and staging point for Sanetti drives' },
        { name: 'Dinsho Park Guesthouse', stars: 2, rating: 4.0, pricePerNightEtb: 1500, distanceKm: 0.5, highlights: 'Simple park ranger cabins with grazing Mountain Nyala right outside the door' },
      ],
      dining: [
        { name: 'Bale Forest Gourmet Lounge', specialty: 'Wild honey glazes, homemade bread, grilled steaks & highland spiced tea', rating: 4.9, avgPriceEtb: 850, distanceKm: 42.0 },
        { name: 'Robe Green Garden Restaurant', specialty: 'Succulent lamb tibs with spicy awaze, shiro & fresh goat milk tea', rating: 4.5, avgPriceEtb: 320, distanceKm: 18.5 },
      ],
    },
    getYourGuideTours: [
      {
        title: '3-Day Bale Mountains Endemic Wildlife & Sanetti Plateau Safari',
        duration: '3 days',
        rating: 4.9,
        reviewCount: 190,
        priceUsd: 310,
        freeCancellation: true,
        highlights: ['High-probability Ethiopian Wolf tracking', 'Harenna forest coffee trail', 'Includes private 4WD & expert naturalist guide'],
        bookingUrl: 'https://www.getyourguide.com/-l169095/?cmp=bing&keyword=bale+mountains+safari',
      },
    ],
  },

  // 10. Omo Valley Indigenous Cultural Landscape
  {
    id: 'attraction-omo-valley',
    slug: 'lower-valley-of-the-omo',
    title: 'Lower Valley of the Omo (Tribal Cultures)',
    amharicTitle: 'ዝቅተኛው የኦሞ ሸለቆ',
    region: 'South Ethiopia',
    city: 'Jinka / Turmi',
    category: 'UNESCO World Heritage',
    badge: 'UNESCO World Heritage (1980) · Living Anthropological Wonder',
    heroImage: 'https://upload.wikimedia.org/wikipedia/commons/7/7c/Mursi_woman_in_Ethiopia.jpg',
    galleryImages: [
      'https://upload.wikimedia.org/wikipedia/commons/b/b9/Mursi_Tribe%2C_Omo_Valley%2C_Ethiopia_%288116194819%29.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/a/a3/Ethnic_Mursi_women_without_her_Lip_plate_at_Omo_Valley%2C_Ethiopia.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/e/e8/Ethiopian_wolf_%28Canis_simensis_citernii%29.jpg',
    ],
    description:
      'Inscribed on the UNESCO World Heritage list for its unmatched anthropological and paleontological importance, the Lower Valley of the Omo is a cultural crossroads unlike anywhere else on Earth. Home to diverse ethnic groups including the Hamer (famed for their Evangadi dance and Bull Jumping coming-of-age ceremony), the Mursi and Suri (noted for ceremonial clay lip plates and body painting), the Karo (masters of chalk body art along the Omo River), and the Dassanech.',
    highlights: [
      'Witness the ceremonial Hamer Bull Jumping coming-of-age ritual',
      'Visit traditional Mursi village in Mago National Park',
      'Overlook the scenic bend of the Omo River at the Karo village of Korcho',
      'Vibrant weekly tribal markets in Key Afer, Dimeka, and Turmi',
    ],
    unescoInscribedYear: 1980,
    ticketPrice: {
      etbResident: 300,
      etbForeigner: 1500,
      unit: 'village cultural entry pass',
      note: 'Photography fees (~100–200 ETB per photo/portrait) directly compensate village residents',
    },
    bestTimeToVisit: 'August to October and December to March (Dry weather facilitates dirt-road access)',
    operatingHours: 'Village visits best conducted in morning 08:00 – 11:30 or late afternoon 15:30 – 18:00',
    coordinates: { latitude: 5.4667, longitude: 36.3333 },
    address: 'Lower Omo River Valley, South Ethiopia Regional State, Ethiopia',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Omo+Valley+Jinka+Ethiopia',
    motOfficialSource: {
      agency: 'Ministry of Tourism Ethiopia (MOT) & South Tourism Office',
      website: 'https://mot.gov.et/',
      verified: true,
    },
    nearbyAmenities: {
      hospitals: [
        {
          name: 'Jinka General Hospital',
          type: 'General Hospital',
          distanceKm: 4.0,
          phone: '+251 46 775 0035',
          address: 'Main Avenue, Jinka Town',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Jinka+Hospital+Ethiopia',
          emergencyAvailable: true,
        },
        {
          name: 'Turmi Emergency Health Clinic',
          type: 'Emergency Clinic',
          distanceKm: 1.5,
          phone: '+251 46 773 0012',
          address: 'Center Road, Turmi Village',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Turmi+Health+Center+Ethiopia',
          emergencyAvailable: true,
        },
      ],
      gameZonesAndRecreation: [
        {
          name: 'South Omo Research Center & Cultural Museum Park',
          type: 'Recreation Gardens',
          distanceKm: 2.2,
          description: 'Hilltop ethnographic museum displaying tribal artifacts, traditional musical instruments, and open sunset terrace over Jinka valley.',
          address: 'Jinka Hilltop, Jinka',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=South+Omo+Museum+Jinka',
        },
        {
          name: 'Jinka Community Sports Ground',
          type: 'Cultural Game Center',
          distanceKm: 1.8,
          description: 'Community football pitch, basketball court, and evening cultural gathering space.',
          address: 'Town Center, Jinka',
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Jinka+Town+Ethiopia',
        },
      ],
      stays: [
        { name: 'Buska Lodge Turmi', stars: 4, rating: 4.7, pricePerNightEtb: 7200, distanceKm: 2.0, highlights: 'Thatched bungalows overlooking the Keske River, birdwatching, campfire dinners' },
        { name: 'Eco-Omo Lodge Jinka', stars: 3, rating: 4.5, pricePerNightEtb: 5400, distanceKm: 1.5, highlights: 'Safari tent chalets set along the Neri River, tropical gardens' },
        { name: 'Paradise Lodge Turmi', stars: 3, rating: 4.4, pricePerNightEtb: 4800, distanceKm: 1.8, highlights: 'Traditional tribal-style round huts with air conditioning' },
      ],
      dining: [
        { name: 'Buska River Terrace Dining', specialty: 'Grilled Nile perch, tender beef stir-fry & fresh papaya salad', rating: 4.7, avgPriceEtb: 520, distanceKm: 2.0 },
        { name: 'Jinka Mango Shade Cafe', specialty: 'Ice cold fresh juices, local tibs & aromatic Ethiopian coffee', rating: 4.5, avgPriceEtb: 300, distanceKm: 1.2 },
      ],
    },
    getYourGuideTours: [
      {
        title: '4-Day Omo Valley Cultural Expedition: Hamer, Mursi & Karo Tribes',
        duration: '4 days',
        rating: 4.8,
        reviewCount: 260,
        priceUsd: 520,
        freeCancellation: true,
        highlights: ['Private 4x4 Land Cruiser with driver & cultural translator', 'Access to authentic tribal ceremonies', 'All permits and village fees managed'],
        bookingUrl: 'https://www.getyourguide.com/-l169095/?cmp=bing&keyword=omo+valley+tour',
      },
    ],
  },
];
