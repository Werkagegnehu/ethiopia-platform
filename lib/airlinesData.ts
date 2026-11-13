// ============================================================
// Around Ethiopia — Ethiopian Airlines Information & Careers Dataset
//
// Official data source:
// - Ethiopian Airlines Corporate Careers & Vacancies:
//   https://corporate.ethiopianairlines.com/AboutEthiopian/careers/vacancies
// - Official Airlines Portal: https://www.ethiopianairlines.com/
// - Ethiopian Skylight Hotel: https://www.ethiopianskylighthotel.com/
// ============================================================

export interface AirlineVacancy {
  id: string;
  position: string;
  department: 'Administration' | 'Flight Operations' | 'Maintenance & Overhaul (MRO)' | 'Cabin Services' | 'Cargo & Logistics' | 'Aviation University' | 'Ground Services';
  location: string;
  registrationPeriod: string;
  applicationEmail: string;
  summary: string;
  requirements: string[];
  isExpatEligible: boolean;
  status: 'Open' | 'Urgent' | 'Cadet Training';
}

export interface DomesticDestination {
  city: string;
  airport: string;
  code: string;
  region: string;
  touristGatewayFor: string;
  flightFrequency: string;
}

export interface AirlineInfo {
  name: string;
  foundedYear: number;
  alliance: string;
  fleetSize: number;
  passengerDestinations: {
    international: number;
    domestic: number;
  };
  hub: {
    airport: string;
    iataCode: string;
    city: string;
    terminals: string;
    hotel: string;
    hotelRooms: number;
  };
  awards: string[];
  careersPortalUrl: string;
  careersEmail: string;
  phone: string;
  evisaUrl: string;
  stopoverProgram: {
    title: string;
    description: string;
    minTransitHours: number;
    includes: string[];
  };
  vacancies: AirlineVacancy[];
  domesticDestinations: DomesticDestination[];
}

export const ETHIOPIAN_AIRLINES_DATA: AirlineInfo = {
  name: 'Ethiopian Airlines (የኢትዮጵያ አየር መንገድ)',
  foundedYear: 1945,
  alliance: 'Star Alliance (Member since 2011)',
  fleetSize: 152, // modern Boeing 787 Dreamliners, 777s, 737 MAX, Airbus A350-900 & A350-1000
  passengerDestinations: {
    international: 136,
    domestic: 23,
  },
  hub: {
    airport: 'Addis Ababa Bole International Airport',
    iataCode: 'ADD',
    city: 'Addis Ababa, Ethiopia',
    terminals: 'Terminal 1 (Domestic & Regional) & Terminal 2 (State-of-the-art International Hub)',
    hotel: 'Ethiopian Skylight Hotel (Africa’s largest luxury hotel)',
    hotelRooms: 1024,
  },
  awards: [
    'Skytrax: Best Airline in Africa (7 consecutive years: 2017–2024)',
    'Skytrax: Best Business Class in Africa (Cloud Nine)',
    'Skytrax: Best Economy Class in Africa',
    'APEX Official Airline Ratings: Four-Star Major Airline',
  ],
  careersPortalUrl: 'https://corporate.ethiopianairlines.com/AboutEthiopian/careers/vacancies',
  careersEmail: 'Expatrecruitment@ethiopianairlines.com',
  phone: '+251 116 179 900',
  evisaUrl: 'https://www.evisa.gov.et',
  stopoverProgram: {
    title: 'Free Addis Ababa Transit & Stopover Package',
    description:
      'Passengers transiting through Addis Ababa Bole International Airport with a layover between 8 and 24 hours are entitled to complimentary transit accommodation, meals, and airport transfers provided by Ethiopian Airlines.',
    minTransitHours: 8,
    includes: [
      'Complimentary room voucher at Ethiopian Skylight Hotel or partner luxury hotel',
      'Free buffet meals during the transit window',
      'Free 24/7 dedicated shuttle bus between Bole Airport and hotel',
      'Transit visa arranged directly upon arrival at the airline transit desk',
      'Optional half-day Addis Ababa city tour to National Museum & Entoto Park',
    ],
  },
  vacancies: [
    {
      id: 'vac-1',
      position: 'Contract Administration Expert',
      department: 'Administration',
      location: 'Bole Airport Headquarters, Addis Ababa',
      registrationPeriod: 'Active / Rolling Applications',
      applicationEmail: 'Expatrecruitment@ethiopianairlines.com',
      summary:
        'Oversees international aircraft leasing contracts, vendor negotiations, procurement legalities, and airline service-level agreements.',
      requirements: [
        'BA/BSc in Law, Business Management, Economics or related fields',
        'Minimum 5 years of verifiable contract management experience in aviation/transportation',
        'Proficiency in international commercial law and fluent English drafting',
      ],
      isExpatEligible: true,
      status: 'Open',
    },
    {
      id: 'vac-2',
      position: 'First Officer & Captain (B737 / B777 / B787 / A350)',
      department: 'Flight Operations',
      location: 'Addis Ababa Bole International Hub (Worldwide Routes)',
      registrationPeriod: 'Ongoing Global Recruitment',
      applicationEmail: 'FlightCrewRecruitment@ethiopianairlines.com',
      summary:
        'Pilots for Ethiopian Airlines expanding widebody and narrowbody fleets serving Africa, Europe, Americas, Middle East, and Asia.',
      requirements: [
        'Valid ICAO / FAA / EASA ATPL with valid instrument rating',
        'Minimum 3,000 total flying hours (minimum 1,000 hours on multi-engine commercial jets)',
        'ICAO English Language Proficiency Level 4 or higher',
        'Current First Class Medical Certificate',
      ],
      isExpatEligible: true,
      status: 'Urgent',
    },
    {
      id: 'vac-3',
      position: 'Aviation Maintenance Technician (Airframe & Powerplant / Avionics)',
      department: 'Maintenance & Overhaul (MRO)',
      location: 'Ethiopian MRO Services Hangar, Addis Ababa',
      registrationPeriod: 'Active Intake',
      applicationEmail: 'Recruitment@ethiopianairlines.com',
      summary:
        'Support Africa’s largest certified maintenance, repair, and overhaul facility servicing international commercial airlines and regional fleets.',
      requirements: [
        'FAA A&P license, EASA Part 66 B1/B2, or ECAA equivalent license',
        'Type rated on B787, B777, B737, or A350 aircraft preferred',
        '3+ years hands-on heavy maintenance or line maintenance experience',
      ],
      isExpatEligible: true,
      status: 'Open',
    },
    {
      id: 'vac-4',
      position: 'Cadet Pilot Trainee (Ethiopian Aviation University)',
      department: 'Aviation University',
      location: 'Ethiopian Aviation University (EAU), Addis Ababa',
      registrationPeriod: 'Annual Cohort Admissions',
      applicationEmail: 'EAUadmissions@ethiopianairlines.com',
      summary:
        'World-renowned aviation training academy sponsored by Ethiopian Airlines with state-of-the-art flight simulators and diamond trainer aircraft.',
      requirements: [
        'BSc Degree in Engineering, Computer Science, Physics, Mathematics, or Natural Sciences',
        'Pass Ethiopian Aviation University aptitude, medical, and English assessments',
        'Minimum height requirement: 165 cm (male), 160 cm (female)',
      ],
      isExpatEligible: false,
      status: 'Cadet Training',
    },
    {
      id: 'vac-5',
      position: 'Senior Flight Attendant / Cabin Crew',
      department: 'Cabin Services',
      location: 'Addis Ababa (International Flight Roster)',
      registrationPeriod: 'Continuous Intake',
      applicationEmail: 'CabinCrewRecruitment@ethiopianairlines.com',
      summary:
        'Ambassadors of authentic Ethiopian hospitality serving in Cloud Nine Business Class and Economy Class worldwide.',
      requirements: [
        'High School Diploma or University Degree',
        'Excellent customer service demeanor and communication skills',
        'Fluent in English; additional foreign languages (French, Mandarin, Arabic, Spanish) highly advantageous',
      ],
      isExpatEligible: true,
      status: 'Open',
    },
  ],
  domesticDestinations: [
    { city: 'Lalibela', airport: 'Lalibela Airport', code: 'LLI', region: 'Amhara', touristGatewayFor: 'Rock-Hewn Churches of Lalibela & Mount Lasta', flightFrequency: 'Multiple daily direct flights from Addis Ababa' },
    { city: 'Gondar', airport: 'Atse Tewodros Airport', code: 'GDQ', region: 'Amhara', touristGatewayFor: 'Fasil Ghebbi Imperial Castles & Simien Mountains National Park', flightFrequency: 'Daily direct flights' },
    { city: 'Bahir Dar', airport: 'Dejazmach Balcha Safo Airport', code: 'BJR', region: 'Amhara', touristGatewayFor: 'Lake Tana Monasteries & Blue Nile Falls (Tis Issat)', flightFrequency: 'Multiple daily flights' },
    { city: 'Axum', airport: 'Emperor Yohannes IV Airport', code: 'AXU', region: 'Tigray', touristGatewayFor: 'Ancient Aksumite Obelisks & Queen of Sheba Palace', flightFrequency: 'Regular scheduled flights' },
    { city: 'Semera', airport: 'Semera Airport', code: 'SZE', region: 'Afar', touristGatewayFor: 'Danakil Depression, Dallol & Erta Ale Volcano expeditions', flightFrequency: 'Daily flights connecting to 4WD safari bases' },
    { city: 'Jinka', airport: 'Baco / Jinka Airport', code: 'BCO', region: 'South Ethiopia', touristGatewayFor: 'Lower Omo Valley tribal communities & Mago National Park', flightFrequency: 'Daily direct flights' },
    { city: 'Hawassa', airport: 'Hawassa International Airport', code: 'HWA', region: 'Sidama', touristGatewayFor: 'Lake Hawassa resorts, fish markets & Great Rift Valley', flightFrequency: 'Daily scheduled flights' },
    { city: 'Dire Dawa', airport: 'Aba Tenna Dejazmach Yilma International Airport', code: 'DIR', region: 'Dire Dawa', touristGatewayFor: 'Historic walled city of Harar Jugol (55 km scenic highway)', flightFrequency: 'Daily flights' },
    { city: 'Jimma', airport: 'Aba Segud Airport', code: 'JIM', region: 'Oromia', touristGatewayFor: 'Kaffa coffee origins & Abba Jifar historic wooden palace', flightFrequency: 'Daily flights' },
    { city: 'Arba Minch', airport: 'Arba Minch Airport', code: 'AMH', region: 'South Ethiopia', touristGatewayFor: 'Nechisar National Park, Lake Chamo crocodiles & Dorze bamboo villages', flightFrequency: 'Daily scheduled flights' },
  ],
};
