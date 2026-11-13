# Around Ethiopia 🌍

**Everything Around You, In One Place.**

Around Ethiopia is an Ethiopia-first, location-based discovery, search, comparison, and AI assistant platform. It helps visitors, residents, tourists, students, and businesses find hotels, restaurants, hospitals, shops, transport, entertainment, real estate, and hundreds of local services across Ethiopian cities.

---

## 🚀 Current Phase: Phase 1 — Foundation & Homepage

| Phase | Status | Description |
|-------|--------|-------------|
| 1 | ✅ **Active** | Homepage, Header, Hero Search, Categories, Featured, Compare, AI section, Cities, Footer |
| 2 | 🔜 Next | Search page, filters, business cards, category pages, business detail |
| 3 | ⏳ Planned | MongoDB, Node/Express backend, real data models |
| 4 | ⏳ Planned | Authentication, user dashboard, favorites, reviews |
| 5 | ⏳ Planned | Business dashboard, registration, verification |
| 6 | ⏳ Planned | Maps, location search, nearby results |
| 7 | ⏳ Planned | Python FastAPI AI service, AI chat, comparison |
| 8 | ⏳ Planned | Notifications, analytics, promotions |
| 9 | ⏳ Planned | Testing, security audit, SEO, performance, deployment |

---

## 🛠️ Technology Stack

### Frontend
- **Next.js 16** — App Router, Server Components, TypeScript
- **React 19**
- **Tailwind CSS v4**
- **TypeScript 5**

### Backend (Phase 3+)
- **Node.js + Express.js** — REST API
- **MongoDB** (Atlas compatible)

### AI Service (Phase 7+)
- **Python 3.11+**
- **FastAPI**
- Connects to Google Gemini / other LLM provider

### Maps (Phase 6+)
- Abstraction layer supporting **OpenStreetMap**, **Mapbox**, or **Google Maps**
- No provider hard-coded — swap via `NEXT_PUBLIC_MAP_PROVIDER`

---

## 📁 Project Structure

```
ethiopia-platform/
│
├── app/                         # Next.js App Router pages
│   ├── layout.tsx               # Root layout with metadata
│   ├── page.tsx                 # Homepage
│   ├── globals.css              # Global styles + Tailwind v4
│   ├── search/                  # /search
│   ├── cities/                  # /cities + /cities/[slug]
│   ├── business/[slug]/         # /business/[slug]
│   ├── ai/                      # /ai
│   ├── login/                   # /login
│   ├── register/                # /register
│   └── business-dashboard/      # /business-dashboard
│
├── components/
│   ├── layout/
│   │   ├── Header.tsx           # Sticky navigation header
│   │   └── Footer.tsx           # Site-wide footer
│   ├── home/
│   │   ├── HeroSearch.tsx       # Animated hero + search box
│   │   ├── CategoryGrid.tsx     # Main category cards
│   │   ├── NearbySection.tsx    # Location discovery + map placeholder
│   │   ├── FeaturedPlaces.tsx   # Featured business cards
│   │   ├── CompareSection.tsx   # Comparison feature explanation
│   │   ├── AISection.tsx        # AI assistant feature + mock chat
│   │   ├── ForBusinessSection.tsx  # Business CTA
│   │   └── CitiesSection.tsx    # Ethiopian cities grid
│   ├── business/
│   │   └── BusinessCard.tsx     # Reusable business/place card
│   └── ui/
│       ├── Badge.tsx            # Status badges
│       └── StarRating.tsx       # Read-only star rating
│
├── types/
│   └── index.ts                 # All TypeScript interfaces & types
│
├── lib/
│   └── sampleData.ts            # ⚠️ Demo data (not real businesses)
│
├── public/                      # Static assets
│
├── .env.example                 # Environment variable template
├── .gitignore
├── next.config.ts
├── tsconfig.json
├── postcss.config.mjs
└── README.md
```

> **Planned (future phases):**
> ```
> backend/        # Node.js + Express API
> ai-service/     # Python + FastAPI
> docs/           # Technical documentation
> ```

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js 20+
- npm (or pnpm / yarn)

### 1. Clone the repository
```bash
git clone https://github.com/your-org/around-ethiopia.git
cd around-ethiopia
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
```bash
cp .env.example .env.local
# Edit .env.local and fill in your values
```

### 4. Run development server (One-Click)

On Windows, double-click or run:
```bat
start-all.bat
```
*(This automatically checks Node.js, creates `.env.local` if missing, installs dependencies if needed, starts the dev server, and opens your browser.)*

Or manually:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 🧪 Development Commands

```bash
start-all.bat    # Windows 1-click startup (checks env + starts dev + opens browser)
npm run dev      # Start development server (Turbopack)
npm run build    # Production build
npm run start    # Start production server
npm run lint     # ESLint check
```

---

## 🌍 Ethiopian Cities Supported

| City | Region | Status |
|------|--------|--------|
| Jimma | Oromia | ✅ Active Hub |
| Addis Ababa | Addis Ababa | ✅ Active Hub |
| Hawassa | Sidama | ✅ Active Hub |
| Adama | Oromia | ✅ Active Hub |
| Bahir Dar | Amhara | ✅ Active Hub |
| Dire Dawa | Dire Dawa | ✅ Active Hub |
| Gondar | Amhara | ✅ Active Hub |
| Mekelle | Tigray | ✅ Active Hub |

---

## 🔒 Environment Variables

See [`.env.example`](.env.example) for a full reference.

**Never commit real secrets, API keys, or database credentials to version control.**

Key variables:
- `NEXT_PUBLIC_MAP_PROVIDER` — `openstreetmap | mapbox | google`
- `MONGODB_URI` — MongoDB connection string
- `JWT_SECRET` — Secret for JWT signing (64+ random chars)
- `AI_SERVICE_URL` — URL of the Python/FastAPI AI microservice
- `CLOUDINARY_*` — Image storage credentials

---

## ⚠️ Data Disclaimer

All sample/demo business listings currently shown in the UI are **invented for demonstration purposes only**. They are flagged with `isSample: true` internally. Real business listings will replace them when the backend and data management features are built.

The platform is designed to **never fabricate** prices, availability, or business information. Every external data record will support `source`, `lastUpdated`, and `verificationStatus` fields.

---

## 🗺️ Future Roadmap

- [ ] Real MongoDB data models and backend API
- [ ] User authentication (email + social OAuth)
- [ ] Business registration and verification workflow
- [ ] Interactive map integration (OpenStreetMap / Mapbox)
- [ ] Python FastAPI AI service with natural language search
- [ ] Amharic and Afaan Oromoo language support
- [ ] Mobile app (React Native)
- [ ] Business analytics dashboard
- [ ] Booking / contact integration

---

## 📄 License

Proprietary — All rights reserved. Around Ethiopia, 2025.
