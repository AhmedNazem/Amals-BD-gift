# Amal · A room for art

An English-language artist portfolio and private birthday gift. Walk an original customizable character through a three dimensional atelier, explore a lateral exhibition, preview paintings through rose, leaf and music masks, and inspect prices and enquiry links. A complete HTML catalog works independently of WebGL.

The artist dashboard supports verified email and TOTP sign-in, private uploads, drafts and previews, editing, reordering, publication, contact settings and a private birthday note.

## Local preview

- Gallery: [http://127.0.0.1:3000/en](http://127.0.0.1:3000/en) · Arabic [/ar](http://127.0.0.1:3000/ar)
- Catalog: [http://127.0.0.1:3000/en/catalog](http://127.0.0.1:3000/en/catalog)
- Artist: [http://127.0.0.1:3000/en/admin](http://127.0.0.1:3000/en/admin)

Every page has an English (`/en/...`) and Arabic (`/ar/...`) address. Addresses without a language, including older links, redirect to the visitor's last language, otherwise English.
- Test inbox: [http://127.0.0.1:8025](http://127.0.0.1:8025)

The preview stays local. The generated test credentials are in ignored `.data/owner-access.txt`. The birthday note requires the invited, verified artist and a completed second factor.

## Getting started

```powershell
npm ci
npm run setup
npm run infra:up
npm run db:generate
npm run db:migrate
npm run seed
npm run owner:provision
npm run dev
```

See [setup and production notes](docs/SETUP.md), [architecture](docs/ARCHITECTURE.md), and [actual verification results](docs/VERIFICATION.md). The original requirements remain in [Blueprint.md](Blueprint.md), [Motion.md](Motion.md), and [AGENTS.md](AGENTS.md). The original handoff README is preserved in [docs/original-handoff.md](docs/original-handoff.md).

Three original ChatGPT generated studies and clearly marked sample prices are included. Actual paintings, contact details and final private dedication are replaceable through the artist space. Exact generation prompts are saved in [assets/studies/PROMPTS.md](assets/studies/PROMPTS.md).
