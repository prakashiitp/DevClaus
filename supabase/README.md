
# DevClaus — Make 2027 Count

A little place for big wishes.

DevClaus is an anonymous community wishboard where people can share what they want to build, learn, achieve, or make happen in 2027.

No accounts to create. No profiles. Just wishes from the community.

**Live Demo:** [DevClaus](https://devclaus.vercel.app)  
**Repository:** https://github.com/prakashiitp/DevClaus

---

## Features

- **Anonymous Wish Submission** — Share your wishes without revealing your identity.
- **Wish Categories** — Organize wishes into Build, Learn, Career, Open Source, and Personal.
- **Community Wishboard** — Explore wishes shared by others.
- **Trending Wishes** — Discover the top three most-supported wishes.
- **Like & Unlike** — Support wishes from the community.
- **Community Activity** — See total unique browser visitors, wishes published, and wishes shared in the last hour.
- **Live Updates** — Newly submitted wishes appear through Supabase Realtime.
- **Share on X** — Share community wishes with others.
- **Responsive Design** — Designed for desktop and mobile.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| React | Frontend |
| TypeScript | Type safety |
| Vite | Development and build |
| Tailwind CSS v4 | Styling |
| Supabase | Backend and database |
| Supabase Edge Functions | Wish submission and support |
| Zod | Input validation |
| Lucide React | Icons |
| Motion | UI animations |

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/prakashiitp/DevClaus.git
cd DevClaus
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
```

Use your own Supabase project credentials.

### 4. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

---

## Supabase Setup

DevClaus uses Supabase for:

- Storing community wishes.
- Anonymous authentication.
- Recording wish support (likes).
- Tracking unique browser visitors.
- Fetching community activity statistics.
- Realtime updates.

The project also uses Supabase Edge Functions:

- `submit-wish` — Validates and publishes wishes.
- `support-wish` — Handles liking and unliking wishes.

Make sure the required database tables, RPC functions, Row Level Security policies, and Edge Functions are configured in your Supabase project before using the application.

---

## Project Structure

```text
DevClaus/
├── public/
│   └── images/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── layout/
│   │   ├── tree/
│   │   ├── ui/
│   │   └── wishes/
│   ├── hooks/
│   │   ├── useCommunityActivity.ts
│   │   ├── useOrnaments.ts
│   │   └── useWishSupports.ts
│   ├── lib/
│   │   ├── data.ts
│   │   └── supabase.ts
│   ├── types/
│   │   ├── database.ts
│   │   └── index.ts
│   ├── devclaus.css
│   ├── App.tsx
│   └── main.tsx
├── .env.local
├── package.json
└── README.md
```

---

## Available Scripts

| Command | Description |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |

---

## Community Activity

The activity bar displays:

- **Visitors:** Unique browser IDs recorded by the application.
- **Wishes Made:** Total wishes published.
- **Last Hour:** Wishes published during the previous 60 minutes.

Visitor counts are browser-based estimates, not verified individual people. Clearing browser storage or using another browser can create another visitor ID.

---

## Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a new branch.
3. Make your changes.
4. Submit a pull request.

---

## Author

**Prakash Kumar Jha**

- GitHub: [@prakashiitp](https://github.com/prakashiitp)
- X: [@prkxh](https://x.com/prkxh)

---

Built with care for everyone making 2027 count.
