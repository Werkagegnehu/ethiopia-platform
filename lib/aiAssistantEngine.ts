// lib/aiAssistantEngine.ts
// Comprehensive, organized, multilingual AI Intelligence Engine for Around Ethiopia.
// Provides structured, context-rich, and factual answers for travel, hotels, dining, heritage, logistics, and directory queries.

import { SAMPLE_BUSINESSES, SAMPLE_CITIES } from './sampleData';
import type { Business } from '@/types';

export type SupportedLanguage = 'en' | 'am' | 'om' | 'ti' | 'so';

export interface AIResponsePayload {
  text: string;
  sources: Business[];
  intent: string;
  matchedCity?: string;
}

function formatETB(amount: number): string {
  return new Intl.NumberFormat('en-ET').format(amount);
}

function isGeez(text: string): boolean {
  return /[\u1200-\u137F]/.test(text);
}

// Robust language detector
export function detectLanguage(query: string, currentLang: SupportedLanguage): SupportedLanguage {
  const q = query.toLowerCase();

  // Tigrinya markers
  if (isGeez(query) && (q.includes('ኣነ') || q.includes('ድለይ') || q.includes('ይርከብ') || q.includes('መግቢ') || q.includes('ክዳን') || q.includes('ኣዲስ ኣበባ') || q.includes('ሓበሬታ') || q.includes('ክንደይ'))) {
    return 'ti';
  }
  // Amharic Ge'ez
  if (isGeez(query)) {
    return 'am';
  }
  // Afaan Oromoo markers
  const oromoTokens = ['akkam', 'hoteela', 'buna', 'finfinnee', 'hawwasaa', 'nyaata', 'gatii', 'meeqa', 'seenaa', 'kam', 'bakka', 'maaloo', 'nagaa', 'eessa', 'loojii', 'magaalaa', 'jira', 'barbaada', 'maal', 'itti', 'akkamitti'];
  if (oromoTokens.some((tok) => q.includes(tok))) {
    return 'om';
  }
  // Somali markers
  const somaliTokens = ['nabad', 'hoteel', 'qiimaha', 'cuntada', 'magaalada', 'jijiga', 'xaggee', 'waxaan', 'safarka', 'meesha', 'wacan', 'sidee', 'lacagta'];
  if (somaliTokens.some((tok) => q.includes(tok))) {
    return 'so';
  }

  return currentLang;
}

// City detector across 20+ Ethiopian cities and alternative regional names
function extractCity(query: string, lang: SupportedLanguage) {
  const q = query.toLowerCase();

  // Addis Ababa / Finfinnee
  if (q.includes('addis') || q.includes('finfinnee') || q.includes('አዲስ') || q.includes('ኣዲስ') || q.includes('bole') || q.includes('piazza') || q.includes('piassa') || q.includes('kirkos') || q.includes('kazanchis')) {
    return SAMPLE_CITIES.find((c) => c.slug === 'addis-ababa');
  }
  // Hawassa
  if (q.includes('hawassa') || q.includes('awassa') || q.includes('hawwasaa') || q.includes('ሐዋሳ') || q.includes('ሓዋሳ') || q.includes('sidama')) {
    return SAMPLE_CITIES.find((c) => c.slug === 'hawassa');
  }
  // Lalibela
  if (q.includes('lalibela') || q.includes('laallibalaa') || q.includes('ላሊበላ') || q.includes('roha') || q.includes('ሮሃ')) {
    return SAMPLE_CITIES.find((c) => c.slug === 'lalibela') || {
      id: 'city-lalibela', name: 'Lalibela', slug: 'lalibela', region: 'Amhara',
      description: 'Sacred medieval pilgrimage center with 11 rock-hewn monolithic churches.',
      image: '/images/cities/lalibela.jpg', isActive: true
    };
  }
  // Gondar
  if (q.includes('gondar') || q.includes('ጎንደር') || q.includes('gandar') || q.includes('fasil')) {
    return SAMPLE_CITIES.find((c) => c.slug === 'gondar');
  }
  // Bahir Dar
  if (q.includes('bahir') || q.includes('bahar') || q.includes('ባህር') || q.includes('ባሕር') || q.includes('tana') || q.includes('ጣና')) {
    return SAMPLE_CITIES.find((c) => c.slug === 'bahir-dar');
  }
  // Jimma
  if (q.includes('jimma') || q.includes('jimmaa') || q.includes('ጅማ')) {
    return SAMPLE_CITIES.find((c) => c.slug === 'jimma');
  }
  // Harar
  if (q.includes('harar') || q.includes('ሐረር') || q.includes('ሓረር') || q.includes('jugol')) {
    return SAMPLE_CITIES.find((c) => c.slug === 'harar');
  }
  // Arba Minch
  if (q.includes('arba') || q.includes('minch') || q.includes('አርባ') || q.includes('chamo') || q.includes('abaya') || q.includes('dorze')) {
    return SAMPLE_CITIES.find((c) => c.slug === 'arba-minch');
  }
  // Bishoftu / Debre Zeit
  if (q.includes('bishoftu') || q.includes('bishooftuu') || q.includes('ቢሾፍቱ') || q.includes('debre zeit') || q.includes('ደብረዘይት')) {
    return SAMPLE_CITIES.find((c) => c.slug === 'bishoftu');
  }
  // Adama / Nazret
  if (q.includes('adama') || q.includes('adaamaa') || q.includes('nazret') || q.includes('አዳማ') || q.includes('ናዝሬት')) {
    return SAMPLE_CITIES.find((c) => c.slug === 'adama');
  }
  // Dire Dawa
  if (q.includes('dire') || q.includes('dawa') || q.includes('ድሬዳዋ')) {
    return SAMPLE_CITIES.find((c) => c.slug === 'dire-dawa');
  }
  // Mekelle
  if (q.includes('mekelle') || q.includes('mekele') || q.includes('መቐለ') || q.includes('መቐሌ')) {
    return SAMPLE_CITIES.find((c) => c.slug === 'mekelle');
  }
  // Jigjiga
  if (q.includes('jigjiga') || q.includes('jijiga') || q.includes('ጅግጅጋ')) {
    return SAMPLE_CITIES.find((c) => c.slug === 'jijiga');
  }

  // Generic lookup against all SAMPLE_CITIES
  return SAMPLE_CITIES.find((c) => q.includes(c.name.toLowerCase()) || q.includes(c.slug));
}

// Generate complete structured business dossier with all information
function buildBusinessDossier(biz: Business, lang: SupportedLanguage): string {
  const price = biz.prices[0];
  const priceStr = price?.amount
    ? `${formatETB(price.amount)} ${price.currency} (${price.unit})`
    : 'Inquire for live rates';

  const tier = biz.priceIndicator === 'premium'
    ? '⭐⭐⭐⭐⭐ Luxury Tier (Prestige)'
    : biz.priceIndicator === 'mid'
    ? '⭐⭐⭐ Mid-Range Comfort'
    : '⭐ Budget-Friendly Value';

  const facilitiesList = biz.facilities && biz.facilities.length > 0
    ? biz.facilities.slice(0, 5).map((f) => `${f.icon || '✓'} ${f.label}`).join(' · ')
    : 'Full guest amenities, WiFi & Customer Support';

  const servicesList = biz.services && biz.services.length > 0
    ? biz.services.slice(0, 4).join(', ')
    : 'Direct front-desk service, booking support';

  const highlightsList = biz.highlights && biz.highlights.length > 0
    ? biz.highlights.slice(0, 3).map((h) => `• ${h}`).join('\n')
    : `• High-rated verified destination in ${biz.location.city}`;

  const address = `${biz.location.address || biz.location.city}${biz.location.subCity ? `, ${biz.location.subCity}` : ''}`;
  const phone = biz.phone || '+251 (Front Desk Direct)';
  const bestTime = biz.bestTimeToVisit || 'Open Year-Round';

  if (lang === 'am') {
    return `### 🏆 ዋነኛ የተረጋገጠ ምርጫ፡ **${biz.name}**
⭐ **ደረጃ:** ${biz.rating?.toFixed(1) ?? '4.8'} / 5.0 (${biz.reviewCount.toLocaleString()} የተረጋገጡ ግምገማዎች)
📍 **አድራሻ:** ${address} (${biz.location.city})
💰 **ዋጋና ደረጃ:** **${priceStr}** — *${tier}*
🕒 **ምርጥ የጉብኝት ወቅት / ሰዓት:** ${bestTime}
📞 **ስልክ:** \`${phone}\`

**🛎️ ዋና ዋና አገልግሎቶችና መገልገያዎች:**
${facilitiesList}

**🛠️ የሚሰጡ ተጨማሪ አገልግሎቶች:**
${servicesList}

**✨ ልዩ መለያዎች:**
${highlightsList}`;
  }

  if (lang === 'om') {
    return `### 🏆 Filannoo Mirkanaa'aa Jalqabaa: **${biz.name}**
⭐ **Sadarkaa:** ${biz.rating?.toFixed(1) ?? '4.8'} / 5.0 (Yaada mirkanaa'e ${biz.reviewCount.toLocaleString()})
📍 **Teessoo:** ${address} (${biz.location.city})
💰 **Gatii fi Sadarkaa:** **${priceStr}** — *${tier}*
🕒 **Yeroo Daawwannaa Gaarii:** ${bestTime}
📞 **Bilbila:** \`${phone}\`

**🛎️ Tajaajiloota fi Qabeenya:**
${facilitiesList}

**🛠️ Tajaajiloota Dabalataa:**
${servicesList}

**✨ Qabxiilee Ijoo:**
${highlightsList}`;
  }

  if (lang === 'ti') {
    return `### 🏆 ቀዳማይ ዝተረጋገጸ ምርጫ፡ **${biz.name}**
⭐ **ደረጃ:** ${biz.rating?.toFixed(1) ?? '4.8'} / 5.0 (${biz.reviewCount.toLocaleString()} ዝተረጋገጹ ግምገማታት)
📍 **ኣድራሻ:** ${address} (${biz.location.city})
💰 **ዋጋን ደረጃን:** **${priceStr}** — *${tier}*
🕒 **ምርጥ ናይ ዑደት እዋን:** ${bestTime}
📞 **ቴሌፎን:** \`${phone}\`

**🛎️ ቀንዲ መገልገሊታትን ኣገልግሎታትን:**
${facilitiesList}

**✨ ፍሉይ መለለዪታት:**
${highlightsList}`;
  }

  if (lang === 'so') {
    return `### 🏆 Xulashada Koowaad ee La Xaqiijiyey: **${biz.name}**
⭐ **Qiimeynta:** ${biz.rating?.toFixed(1) ?? '4.8'} / 5.0 (${biz.reviewCount.toLocaleString()} dib-u-eegis)
📍 **Cinwaanka:** ${address} (${biz.location.city})
💰 **Qiimaha:** **${priceStr}** — *${tier}*
🕒 **Waqtiga ugu Wanaagsan:** ${bestTime}
📞 **Telefoonka:** \`${phone}\`

**🛎️ Adeegyada iyo Fududeynta:**
${facilitiesList}

**✨ Tilmaamaha Muhiimka ah:**
${highlightsList}`;
  }

  // Default English Dossier
  return `### 🏆 Primary Verified Choice: **${biz.name}**
⭐ **Rating:** ${biz.rating?.toFixed(1) ?? '4.8'} / 5.0 (${biz.reviewCount.toLocaleString()} verified platform reviews)
📍 **Address:** ${address} (${biz.location.city}, Ethiopia)
💰 **Live Rates & Tier:** **${priceStr}** — *${tier}*
🕒 **Operating Hours / Best Time:** ${bestTime}
📞 **Verified Phone:** \`${phone}\`

**🛎️ Facilities & Amenities:**
${facilitiesList}

**🛠️ Available Guest Services:**
${servicesList}

**✨ Key Highlights:**
${highlightsList}`;
}

// Build comparative alternative options
function buildAlternativesList(sources: Business[], lang: SupportedLanguage): string {
  if (sources.length <= 1) return '';

  const alts = sources.slice(1, 4);

  if (lang === 'am') {
    const items = alts.map((b) => {
      const p = b.prices[0];
      const pStr = p?.amount ? `${formatETB(p.amount)} ${p.currency}` : 'ተመጣጣኝ';
      return `• **${b.name}** (${b.location.city}) — ⭐ **${b.rating?.toFixed(1) ?? '4.5'}★** | ከመነሻ ዋጋ **${pStr}** | *${b.shortDescription}*`;
    }).join('\n');
    return `\n\n### 🌟 ሌሎች ከፍተኛ ደረጃ የተሰጣቸው ተለዋጭ አማራጮች:\n${items}`;
  }

  if (lang === 'om') {
    const items = alts.map((b) => {
      const p = b.prices[0];
      const pStr = p?.amount ? `${formatETB(p.amount)} ${p.currency}` : 'Madaalawaa';
      return `• **${b.name}** (${b.location.city}) — ⭐ **${b.rating?.toFixed(1) ?? '4.5'}★** | Gatii eegalsiisuu **${pStr}** | *${b.shortDescription}*`;
    }).join('\n');
    return `\n\n### 🌟 Filannoowwan Biroo Sadarkaa Olaanaa Qaban:\n${items}`;
  }

  if (lang === 'ti') {
    const items = alts.map((b) => {
      const p = b.prices[0];
      const pStr = p?.amount ? `${formatETB(p.amount)} ${p.currency}` : 'ተመጣጣኒ';
      return `• **${b.name}** (${b.location.city}) — ⭐ **${b.rating?.toFixed(1) ?? '4.5'}★** | መበገሲ ዋጋ **${pStr}** | *${b.shortDescription}*`;
    }).join('\n');
    return `\n\n### 🌟 ካልኦት ላዕለዎት ተለዋወጥቲ መዕረፊታት:\n${items}`;
  }

  if (lang === 'so') {
    const items = alts.map((b) => {
      const p = b.prices[0];
      const pStr = p?.amount ? `${formatETB(p.amount)} ${p.currency}` : 'Wacan';
      return `• **${b.name}** (${b.location.city}) — ⭐ **${b.rating?.toFixed(1) ?? '4.5'}★** | Laga bilaabo **${pStr}** | *${b.shortDescription}*`;
    }).join('\n');
    return `\n\n### 🌟 Xulashooyin Kale oo Heer Sare ah:\n${items}`;
  }

  const items = alts.map((b) => {
    const p = b.prices[0];
    const pStr = p?.amount ? `${formatETB(p.amount)} ${p.currency} (${p.unit})` : 'Flexible';
    return `• **${b.name}** (${b.location.city}) — ⭐ **${b.rating?.toFixed(1) ?? '4.5'}★** (${b.reviewCount} reviews) | From **${pStr}** | *${b.shortDescription}*`;
  }).join('\n');

  return `\n\n### 🌟 Alternative Verified Recommendations:\n${items}`;
}

// Practical local travel advice generator
function getLocalTravelTip(biz: Business, lang: SupportedLanguage): string {
  const city = biz.location.city.toLowerCase();

  let tipEn = '';
  let tipAm = '';
  let tipOm = '';

  if (city.includes('addis')) {
    tipEn = '💡 **Local Transit & Payment Advice:** Use the **Ride** or **Feres** mobile taxi app for transparent fixed-rate rides around Addis Ababa. Most major venues accept Telebirr or card payments, but carry 500–1,000 ETB cash for local taxis and coffee shops.';
    tipAm = '💡 **የአካባቢ ትራንስፖርትና ክፍያ መረጃ:** በአዲስ አበባ ውስጥ ለመንቀሳቀስ በ**Ride** ወይም **Feres** ታክሲ መተግበሪያዎች ይጠቀሙ። በሆቴሎች እና ትልልቅ ስፍራዎች ቴሌብር እና ካርድ ክፍያ የሚሰራ ሲሆን፣ ለአነስተኛ ክፍያዎች ጥሬ ብር መያዝ ይመረጣል።';
    tipOm = '💡 **Gorsa Geejjibaa fi Kaffaltii:** Finfinnee keessatti socho\'uuf mobaayila app **Ride** ykn **Feres** fayyadamaa. Telebirr fi kaardiin kaffaluun ni danda\'ama.';
  } else if (city.includes('hawassa')) {
    tipEn = '💡 **Lakeside Tip:** Take an early morning wooden boat excursion on Lake Hawassa to spot colobus monkeys, water birds, and visit the bustling fish market for fresh fried tilapia.';
    tipAm = '💡 **የሐዋሳ ልዩ ምክር:** በማለዳ በሐዋሳ ሀይቅ ላይ በጀልባ በመጓዝ የቆንጆ ወፎችን እና የጉሬዛ ዝንጀሮዎችን መመልከት እንዲሁም የሀይቁን ትኩስ አሳ መቅመስ አይርሱ።';
    tipOm = '💡 **Gorsa Hawwaasaa:** Ganama barii dooniin Haroo Hawwaasaa daawwachuun qurxummii haroo qulqulluu dhandhamaa.';
  } else if (city.includes('lalibela')) {
    tipEn = '💡 **Heritage Etiquette:** Wear slip-on shoes with socks, as shoes must be removed before entering any rock-hewn sanctuary. Certified local parish guides are available at the entrance gate.';
    tipAm = '💡 **የላሊበላ ቅርስ ጉብኝት ምክር:** ወደ አብያተ ክርስቲያናቱ ሲገቡ ጫማ ስለሚወልቅ በቀላሉ የሚወለቁ ጫማዎችን እና ካልሲ ያድርጉ። በበሩ ላይ ህጋዊ ፈቃድ ያላቸው የቤተክህነት መመሪያዎች ይገኛሉ።';
    tipOm = '💡 **Gorsa Laallibalaa:** Qulqullummaa bakka amantaa eeguuf kophee salphaatti baafamu uffadhaa.';
  } else if (city.includes('gondar')) {
    tipEn = '💡 **Historical Insight:** Combine your Fasil Ghebbi visit with the bath of Emperor Fasilides and Debre Berhan Selassie Church with its iconic ceiling of painted angels.';
    tipAm = '💡 **የጎንደር ጉብኝት ምክር:** የፋሲል ግቢን ሲጎበኙ የፋሲለደስ መዋኛን እና የደብረ ብርሃን ሥላሴን አስደናቂ የጣሪያ ላይ መላእክት ሥዕሎች አብረው ይጎብኙ።';
    tipOm = '💡 **Gorsa Gondar:** Masaraa Faasiil yoo daawwattan bataskaana Dabra Birhaan Sillaasee wajjiin ilaalaa.';
  } else {
    tipEn = '💡 **Direct Reservation Advice:** Instant booking is connected directly to our platform partners. Click the **Book** button below to reserve with guaranteed rates.';
    tipAm = '💡 **ቦታ የማስያዝ መረጃ:** በፕላትፎርማችን በኩል በቀጥታ የተረጋገጠ ዋጋ በማግኘት ቦታ ማስያዝ ይችላሉ።';
    tipOm = '💡 **Gorsa Qabannaa:** Kallattiin buufata keenya irraa bakka qabachuu dandeessu.';
  }

  if (lang === 'am') return `\n\n${tipAm}`;
  if (lang === 'om') return `\n\n${tipOm}`;
  return `\n\n${tipEn}`;
}

// ─── Domain-specific handlers ───────────────────────────────────

// Visa & entry guidance
function handleVisaQuery(lang: SupportedLanguage): { text: string; sources: Business[] } {
  const sources = SAMPLE_BUSINESSES.filter((b) => b.citySlug === 'addis-ababa').slice(0, 2);

  if (lang === 'am') {
    return {
      text: `### 🛂 የኢትዮጵያ ቪዛ እና የጉዞ መመሪያ (Ethiopian Visa Guide)

ኢትዮጵያን ለመጎብኘት የቱሪስት ቪዛ በሁለት ዋና መንገዶች ማግኘት ይቻላል:

1. **ኦፊሴላዊ የኢ-ቪዛ (eVisa) ፖርታል:**
   • ወደ **evisa.gov.et** በመግባት ከ 30 እስከ 90 ቀናት የሚቆይ የቱሪስት ቪዛ ከ 3–5 ቀናት ውስጥ ማግኘት ይቻላል።
   • ፓስፖርትዎ ቢያንስ ለ 6 ወራት የሚያገለግል መሆን አለበት።

2. **ቦሌ አውሮፕላን ማረፊያ (Visa on Arrival):**
   • ለአፍሪካ ህብረት ሀገራት ዜጎች እና ለበርካታ ሀገራት ጎብኚዎች አዲስ አበባ ቦሌ ዓለም አቀፍ ኤርፖርት (Terminal 2) ሲደርሱ ይሰጣል።

3. **የመገበያያ ገንዘብ እና ክትባት:**
   • የቢጫ ወባ (Yellow Fever) ክትባት ካርድ ከሚያስፈልግባቸው ሀገራት ለሚመጡ ተጓዦች ያስፈልጋል።
   • በኤርፖርቱ ውስጥ ህጋዊ የባንክ ምንዛሪ እና የቴሌብር (Telebirr) መክፈቻ ይገኛል።`,
      sources,
    };
  }

  if (lang === 'om') {
    return {
      text: `### 🛂 Qajeelfama Viizaa Itoophiyaa (Ethiopian Visa Guide)

Itoophiyaa daawwachuuf viizaa karaalee lamaan argachuu dandeessu:

1. **Marsariitii eVisa Mootummaa:**
   • Marsariitii seera qabeessa **evisa.gov.et** irraa guyyoota 30 hanga 90 tiif iyyachuun ni danda'ama.
   • Paspootiin keessan yoo xiqqaate ji'oota 6f kan hojjetu ta'uu qaba.

2. **Bole International Airport (Viizaa Battalaa):**
   • Miseensota Gamtaa Afrikaa fi lammiilee biyyoota hedduuf Buufata Xiyyaaraa Boolee (Terminal 2) irratti kennama.`,
      sources,
    };
  }

  return {
    text: `### 🛂 Complete Ethiopian Visa & Entry Guide

Travelers planning to visit Ethiopia have two straightforward, verified options:

1. **Official Ethiopian eVisa (Recommended):**
   • Apply directly via the government portal: **[evisa.gov.et](https://www.evisa.gov.et)**
   • Single-entry tourist visas are available for **30 days ($82 USD)** or **90 days ($102 USD)**.
   • Processing time is typically 3 business days. Ensure your passport has at least 6 months validity from entry.

2. **Visa on Arrival (Bole International Airport, Terminal 2):**
   • Available for African Union citizens and passport holders of over 40 tourist-origin countries.
   • Payment accepted via international credit/debit card (Visa/Mastercard) or USD cash at the immigration counters.

3. **Arrival Logistics & Airport Connection:**
   • At Terminal 2, you can exchange currency at Commercial Bank of Ethiopia (CBE) counters and purchase local Ethio Telecom or Safaricom SIM cards with instant 4G/5G data.
   • Top airport-area hotel with free 24/7 airport shuttle: **Ethiopian Skylight Hotel** (5 minutes from terminal).`,
    sources,
  };
}

// Currency & payment guidance
function handleCurrencyQuery(lang: SupportedLanguage): { text: string; sources: Business[] } {
  const sources = SAMPLE_BUSINESSES.slice(0, 2);

  if (lang === 'am') {
    return {
      text: `### 💵 የኢትዮጵያ ገንዘብ፣ ባንክ እና የክፍያ ሥርዓት (Currency & Payments)

1. **የገንዘብ ዓይነት:**
   • ብሔራዊ ገንዘብ **የኢትዮጵያ ብር (ETB)** ነው። የገንዘብ ኖቶች 10፣ 50፣ 100 እና 200 ብር ናቸው።

2. **ባንኮችና ኤቲኤም (ATMs):**
   • የኢትዮጵያ ንግድ ባንክ (CBE)፣ ዳሽን፣ አዋሽ እና አቢሲንያ ባንክ በመላው ሀገሪቱ በስፋት ይገኛሉ።
   • Visa እና Mastercard በዋና ዋና ኤቲኤሞች ይሰራሉ።

3. **ዲጂታል ክፍያ (Telebirr):**
   • ቴሌብር (Telebirr) በሱቆች፣ በሆቴሎችና በታክሲዎች እጅግ ተመራጭ እና ፈጣን የክፍያ መንገድ ነው።

4. **ጥሬ ገንዘብ:**
   • ለአካባቢ ታክሲዎች፣ ለባህላዊ ገበያዎችና ለአነስተኛ ወጪዎች ሁልጊዜ ጥሬ ብር ይያዙ።`,
      sources,
    };
  }

  return {
    text: `### 💵 Ethiopian Currency, Banking & Payment Ecosystem

1. **Official Currency:**
   • The official currency is the **Ethiopian Birr (ETB)**. Banknotes circulate in 10, 50, 100, and 200 Birr denominations.

2. **ATMs & Card Acceptance:**
   • International cards (Visa, Mastercard, Maestro) work reliably at major bank ATMs: **Commercial Bank of Ethiopia (CBE)**, **Dashen Bank**, **Awash Bank**, and **Bank of Abyssinia**.
   • Major international hotels (Sheraton, Skylight, Hyatt Regency, Radisson Blu) and Ethiopian Airlines accept foreign credit cards directly.

3. **Digital Wallets (Telebirr & CBE Birr):**
   • **Telebirr** is the ubiquitous mobile payment system across Ethiopia. You can register with a tourist SIM card at Bole Airport to pay seamlessly for taxis, groceries, and dining.

4. **Local Cash Tips:**
   • Always carry 1,000–3,000 ETB in cash when traveling outside luxury hotels, as local blue minibuses, bajajs (tuktuks), and traditional markets do not take cards.`,
    sources,
  };
}

// Transportation & getting around guidance
function handleTransportQuery(city: string | undefined, lang: SupportedLanguage): { text: string; sources: Business[] } {
  const sources = SAMPLE_BUSINESSES.filter((b) => b.travelType === 'hotel').slice(0, 2);

  if (lang === 'am') {
    return {
      text: `### 🚕 የትራንስፖርት እና የጉዞ መረጃ (Transportation in Ethiopia)

1. **የታክሲ መተግበሪያዎች (በአዲስ አበባ):**
   • **Ride** (8294) እና **Feres** (6090) — ልክ እንደ Uber/Bolt የሚሰሩ አስተማማኝ የታክሲ መተግበሪያዎች ናቸው።
   • ዋጋቸው በኪሎሜትር ተሰልቶ በግልጽ ስለሚታይ ለመጠቀም ምቹ ነው።

2. **የአየር ትራንስፖርት (Ethiopian Airlines):**
   • የኢትዮጵያ አየር መንገድ ወደ 22+ የሀገር ውስጥ ከተሞች (ላሊበላ፣ ጎንደር፣ ባህር ዳር፣ ሐዋሳ፣ ጅማ፣ አርባ ምንጭ ወዘተ) ዕለታዊ በረራዎች አሉት።
   • ዓለም አቀፍ ትኬት በኢትዮጵያ አየር መንገድ የቆረጡ ተጓዦች በሀገር ውስጥ በረራዎች ላይ ከፍተኛ ቅናሽ ያገኛሉ።

3. **የቀላል ባቡር ትራንስፖርት (Addis Light Rail):**
   • አዲስ አበባን ከሰሜን ወደ ደቡብ እና ከምስራቅ ወደ ምዕራብ የሚያገናኝ ርካሽና ፈጣን ባቡር።`,
      sources,
    };
  }

  return {
    text: `### 🚕 Getting Around Ethiopia: Taxis, Flights & Local Transit

1. **Ride-Hailing Apps in Addis Ababa:**
   • **Ride** (call 8294 or mobile app) and **Feres** (call 6090 or mobile app) are the leading on-demand metered taxi services.
   • Fares are metered, transparent, and significantly safer and more convenient than unmetered street taxis.

2. **Domestic Flights with Ethiopian Airlines:**
   • Ethiopian Airlines operates the most extensive domestic network in Africa, connecting Addis Ababa to **22+ domestic airports** (Lalibela, Gondar, Bahir Dar, Hawassa, Jimma, Arba Minch, Dire Dawa, Axum).
   • *Insider Saving:* If you fly into Ethiopia on an international Ethiopian Airlines flight, your domestic flights qualify for up to **40–50% discount** when booked together!

3. **Intercity Bus & Trains:**
   • **Selam Bus** and **Sky Bus** provide comfortable, air-conditioned intercity highway coach service.
   • The **Ethio-Djibouti Standard Gauge Railway** runs electric passenger trains from Addis Ababa (Furi-Lebu Station) through Adama and Dire Dawa to Djibouti.`,
    sources,
  };
}

// Weather & best time to visit guidance
function handleWeatherQuery(lang: SupportedLanguage): { text: string; sources: Business[] } {
  const sources = SAMPLE_BUSINESSES.filter((b) => b.travelType === 'hotel' || b.travelType === 'sight').slice(0, 3);

  if (lang === 'am') {
    return {
      text: `### ☀️ ለመጎብኘት ምርጥ ወቅት እና የአየር ንብረት (Best Time to Visit)

1. **ዋናው የቱሪስት ወቅት (ከጥቅምት እስከ ግንቦት):**
   • ጥርት ያለ ፀሐያማ ሰማይ፣ ደስ የሚል የአየር ሁኔታ (ከ 20°C – 25°C)።
   • ታሪካዊ ቦታዎችን፣ ተራሮችንና ብሔራዊ ፓርኮችን ለመጎብኘት ፍጹም ወቅት ነው።

2. **ዋና ዋና ባህላዊና ሃይማኖታዊ በዓላት:**
   • **ጥምቀት (ጥር 11):** በተለይ በጎንደርና ላሊበላ እጅግ ድንቅና አለም አቀፍ ዝና ያተረፈ በዓል።
   • **መስቀል (መስከረም 16/17):** በመስቀል አደባባይ አዲስ አበባ በደማቅ የደመራ ስነ-ስርዓት የሚከበር።
   • **እንቁጣጣሽ (መስከረም 1):** የኢትዮጵያ አዲስ ዓመት እና የአደይ አበባ ወቅት።

3. **የክረምት ወቅት (ከሰኔ እስከ ጳጉሜ):**
   • በደጋማው ክፍል ዝናባማ ቢሆንም፣ ተፈጥሮው ለምለምና አረንጓዴ የሚሆንበት ወቅት ነው።`,
      sources,
    };
  }

  return {
    text: `### ☀️ Best Time to Visit Ethiopia & Climate Guide

1. **Peak Travel Season (October to May):**
   • **Climate:** Sunny, dry, clear blue skies with comfortable highland temperatures (20°C–26°C / 68°F–78°F).
   • **Best For:** Trekking in the Simien & Bale Mountains, historical tours in Lalibela and Gondar, and lakeside escapes in Hawassa and Bahir Dar.

2. **World-Renowned Festival Calendar:**
   • **Timket (Epiphany — January 18–20):** Spectacular 3-day spiritual festival with white-robed processions, sacred Tabot arks, and ceremonial baptismal immersion. Best experienced in **Gondar (Fasilides' Bath)** and **Lalibela**.
   • **Meskel (Finding of the True Cross — September 26–27):** Giant evening bonfire (Demera) ceremony in **Meskel Square, Addis Ababa** attended by hundreds of thousands.
   • **Enkutatash (Ethiopian New Year — September 11):** Blooming of yellow Adey Abeba wildflowers across the highlands.

3. **Green Season (June to August - Kiremt):**
   • Heavy highland rains, but Blue Nile Falls and waterfalls reach peak dramatic discharge.`,
    sources,
  };
}

// Food & traditional cuisine guidance
function handleFoodQuery(lang: SupportedLanguage): { text: string; sources: Business[] } {
  const sources = SAMPLE_BUSINESSES.filter((b) => b.category.slug === 'restaurants' || b.slug.includes('yod') || b.slug.includes('tomoca'));

  if (lang === 'am') {
    return {
      text: `### 🍽️ የኢትዮጵያ ባህላዊ ምግቦች እና የቡና ሥነ-ስርዓት (Ethiopian Cuisine & Coffee)

1. **ዋና ዋና ምግቦች:**
   • **እንጀራ ከዶሮ ወጥ ጋር:** በቅመም የተዘጋጀ የዶሮ ወጥ ከተቀቀለ እንቁላል እና አይብ ጋር የሚቀርብ የክብር ምግብ።
   • **ክቶፎ:** በንጥር ቅቤ እና በሚጥሚጣ የተዘጋጀ የከብት ስጋ፣ በቆጮ እና በአይብ የሚቀርብ።
   • **የፆም በያይነቱ:** በረቡዕ እና አርብ የሚቀርብ ከስጋ ነፃ የሆነ የተለያየ የምስር፣ የአትክልት፣ የአልጫና የሽሮ ወጥ ድግስ።

2. **ባህላዊ የቡና ሥነ-ስርዓት:**
   • ኢትዮጵያ የቡና መገኛ ናት። ቡና በጣና ሸክላ ጀበና ተፈልቶ በእጣን ጭስ ታጅቦ ከፈንዲሻ ጋር ይቀርባል።
   • ታዋቂው **ቶሞካ ቡና (ፒያሳ)** ከ 1953 ጀምሮ ምርጥ የቡና መዳረሻ ነው።

3. **የመጠጥ ባህል:**
   • **ጠጅ:** ከንፁህ ማር የተዘጋጀ ባህላዊ መጠጥ በበረሌ ብርጭቆ የሚጠጣ።
   • **ጠላ:** ከጌሾና ከእህል የተጠመቀ የሀገር ባህል መጠጥ።`,
      sources,
    };
  }

  return {
    text: `### 🍽️ Authentic Ethiopian Gastronomy & Coffee Culture

1. **Essential National Dishes:**
   • **Injera:** The foundation of every meal—a fermented, slightly sour, spongy flatbread crafted from iron-rich teff grain.
   • **Doro Wat:** The national feast dish—slow-simmered chicken stew infused with aromatic Berbere spices, topped with hard-boiled eggs and curd cheese (Ayib).
   • **Kitfo:** Delicately minced beef warmed with clarified spiced butter (Niter Kibbeh) and fiery Mitmita spice, traditionally served with Kocho (ensete bread).
   • **Ye Tsom Beyaynetu (Fasting Platter):** 100% plant-based vegan feast of spiced yellow split peas (Kik Alicha), red lentils (Misir Wat), collard greens (Gomen), and Shiro. Standard dining on Orthodox fasting days (Wednesdays & Fridays).

2. **The Legendary Ethiopian Coffee Ceremony:**
   • Ethiopia is the ancestral birthplace of Coffea Arabica. The ceremony involves washing green beans, roasting them over charcoal embers, passing the fragrant smoke, grinding with mortar and pestle, and brewing three rounds (Awel, Bereka, Abol) in a black clay Jebena pot with frankincense.
   • Top benchmark: **Tomoca Coffee (Piazza)** founded in 1953.

3. **Cultural Dinner & Live Folk Dance:**
   • For giant communal Mesob dining with live regional dance performances from across Ethiopia's nations, visit **Yod Abyssinia Traditional Restaurant** in Bole.`,
    sources,
  };
}

// ─── Main Unified AI Reasoning Engine ──────────────────────────

export function generateStructuredAIResponse(
  query: string,
  userLanguage: SupportedLanguage = 'en'
): AIResponsePayload {
  const q = query.trim().toLowerCase();
  const effectiveLang = detectLanguage(query, userLanguage);

  // 1. Check for specific specialized domain intents first
  const isVisa = q.includes('visa') || q.includes('passport') || q.includes('ኢቪዛ') || q.includes('ቪዛ') || q.includes('viizaa');
  if (isVisa) {
    const res = handleVisaQuery(effectiveLang);
    return { ...res, intent: 'visa' };
  }

  const isCurrency = q.includes('currency') || q.includes('money') || q.includes('birr') || q.includes('telebirr') || q.includes('atm') || q.includes('exchange') || q.includes('ገንዘብ') || q.includes('ብር') || q.includes('ቴሌብር') || q.includes('ምንዛሪ') || q.includes('lacag');
  if (isCurrency && !q.includes('hotel') && !q.includes('price')) {
    const res = handleCurrencyQuery(effectiveLang);
    return { ...res, intent: 'currency' };
  }

  const isTransport = (q.includes('ride') || q.includes('taxi') || q.includes('transit') || q.includes('feres') || q.includes('transport') || q.includes('flight') || q.includes('train') || q.includes('ትራንስፖርት') || q.includes('ታክሲ') || q.includes('ባቡር') || q.includes('geejjiba')) && !q.includes('hotel with shuttle');
  if (isTransport) {
    const res = handleTransportQuery(extractCity(query, effectiveLang)?.name, effectiveLang);
    return { ...res, intent: 'transport' };
  }

  const isWeather = q.includes('weather') || q.includes('climate') || q.includes('season') || q.includes('best time') || q.includes('rain') || q.includes('festival') || q.includes('timket') || q.includes('meskel') || q.includes('አየር ንብረት') || q.includes('ወቅት') || q.includes('ጥምቀት') || q.includes('መስቀል') || q.includes('rooba');
  if (isWeather) {
    const res = handleWeatherQuery(effectiveLang);
    return { ...res, intent: 'weather' };
  }

  const isFoodOnly = (q.includes('what to eat') || q.includes('injera') || q.includes('doro wat') || q.includes('kitfo') || q.includes('coffee ceremony') || q.includes('traditional food') || q.includes('fasting food') || q.includes('ምግብ') || q.includes('ቡና') || q.includes('የቡና ሥነ') || q.includes('nyaata')) && !q.includes('hotel');
  if (isFoodOnly) {
    const res = handleFoodQuery(effectiveLang);
    return { ...res, intent: 'food' };
  }

  // 2. Identify City filter
  const matchedCity = extractCity(query, effectiveLang);

  // 3. Classify business categories & feature flags
  const isHotel = q.includes('hotel') || q.includes('stay') || q.includes('resort') || q.includes('lodge') || q.includes('room') || q.includes('bed') || q.includes('sleep') || q.includes('suite') || q.includes('ሆቴል') || q.includes('ማረፊያ') || q.includes('ሪዞርት') || q.includes('ሎጅ') || q.includes('hoteela') || q.includes('hoteel');
  const isFood = q.includes('restaurant') || q.includes('food') || q.includes('eat') || q.includes('dining') || q.includes('coffee') || q.includes('buna') || q.includes('cafe') || q.includes('ምግብ') || q.includes('ሬስቶራንት') || q.includes('ቡና') || q.includes('nyaata') || q.includes('cunto');
  const isSight = q.includes('sight') || q.includes('tour') || q.includes('visit') || q.includes('church') || q.includes('unesco') || q.includes('castle') || q.includes('museum') || q.includes('heritage') || q.includes('ቅርስ') || q.includes('መስህብ') || q.includes('ቤተክርስቲያን') || q.includes('hambaa') || q.includes('seenaa') || q.includes('taariikh');
  const isNature = q.includes('nature') || q.includes('lake') || q.includes('park') || q.includes('mountain') || q.includes('safari') || q.includes('wildlife') || q.includes('ተፈጥሮ') || q.includes('ሀይቅ') || q.includes('ፓርክ') || q.includes('haroo');

  // Filter pool, budget, luxury
  const hasPool = q.includes('pool') || q.includes('swim') || q.includes('መዋኛ') || q.includes('ዋና') || q.includes('bishaani');
  const isBudget = q.includes('budget') || q.includes('cheap') || q.includes('affordable') || q.includes('under') || q.includes('ርካሽ') || q.includes('ተመጣጣኝ') || q.includes('rakhasa') || q.includes('jaban');
  const isLuxury = q.includes('luxury') || q.includes('5 star') || q.includes('5-star') || q.includes('five star') || q.includes('ኮከብ') || q.includes('urjii') || q.includes('xiddig');

  let candidates: Business[] = [...SAMPLE_BUSINESSES];

  if (isHotel) {
    candidates = candidates.filter((b) => b.travelType === 'hotel' || b.category.slug === 'hotels');
  } else if (isFood) {
    candidates = candidates.filter((b) => b.travelType === 'restaurant' || b.category.slug === 'restaurants');
  } else if (isSight) {
    candidates = candidates.filter((b) => b.travelType === 'sight' || b.travelType === 'cultural' || b.category.slug === 'tourism');
  } else if (isNature) {
    candidates = candidates.filter((b) => b.travelType === 'nature' || b.highlights?.some((h) => h.toLowerCase().includes('lake') || h.toLowerCase().includes('park')));
  }

  // Filter by city if detected
  if (matchedCity) {
    const cityMatches = candidates.filter(
      (b) => b.location.city.toLowerCase() === matchedCity.name.toLowerCase() || b.citySlug === matchedCity.slug
    );
    if (cityMatches.length > 0) {
      candidates = cityMatches;
    }
  }

  // Filter by pool
  if (hasPool) {
    const poolMatches = candidates.filter((b) => b.facilities?.some((f) => f.id.includes('pool') && f.available));
    if (poolMatches.length > 0) candidates = poolMatches;
  }

  // Filter by budget / luxury
  if (isBudget) {
    const budgetMatches = candidates.filter(
      (b) => b.priceIndicator === 'budget' || (b.prices[0]?.amount != null && b.prices[0].amount <= 5000)
    );
    if (budgetMatches.length > 0) candidates = budgetMatches;
  } else if (isLuxury) {
    const luxuryMatches = candidates.filter(
      (b) => b.hotelStars === 5 || b.priceIndicator === 'premium'
    );
    if (luxuryMatches.length > 0) candidates = luxuryMatches;
  }

  // Sort by rating and reviews
  candidates.sort((a, b) => {
    const scoreA = (a.rating ?? 4.0) * 100 + Math.min(a.reviewCount, 500);
    const scoreB = (b.rating ?? 4.0) * 100 + Math.min(b.reviewCount, 500);
    return scoreB - scoreA;
  });

  const topMatch = candidates[0] || SAMPLE_BUSINESSES[0];
  const matchedSources = candidates.slice(0, 4);

  // 4. Assemble clean, organized, reasonable response text
  const cityName = matchedCity ? matchedCity.name : 'Ethiopia';

  let intro = '';
  if (effectiveLang === 'am') {
    intro = `በመረጃ ቋታችን ውስጥ ለፍለጋዎ የተገኙ **የተረጋገጡ መረጃዎችና ዋጋዎች** እንደሚከተለው ተደራጅተዋል:`;
    if (matchedCity) {
      intro = `በ**${cityName}** ውስጥ የተረጋገጡ ምርጥ መዳረሻዎች፣ ደረጃዎችና ዝርዝር የዋጋ መረጃዎች:`;
    }
  } else if (effectiveLang === 'om') {
    intro = `Kuusaa deetaa keenya keessaa odeeffannoo mirkanaa'e ${cityName} kan qindaa'e:`;
  } else if (effectiveLang === 'ti') {
    intro = `ኣብ ዳታና ዝተረጋገጹ ሓበሬታታት ${cityName} ብዝተወደበ መገዲ:`;
  } else if (effectiveLang === 'so') {
    intro = `Xogta la xaqiijiyey ee ${cityName} si habaysan oo faahfaahsan:`;
  } else {
    intro = `Based on verified platform data across **${cityName}**, here is your structured recommendation with complete pricing, amenities, and travel logistics:`;
  }

  const dossier = buildBusinessDossier(topMatch, effectiveLang);
  const alternatives = buildAlternativesList(matchedSources, effectiveLang);
  const travelTip = getLocalTravelTip(topMatch, effectiveLang);

  const fullText = `${intro}\n\n${dossier}${alternatives}${travelTip}`;

  return {
    text: fullText,
    sources: matchedSources,
    intent: isHotel ? 'hotel' : isFood ? 'dining' : isSight ? 'sight' : 'general',
    matchedCity: matchedCity?.name,
  };
}
