# 🌿 AgriScan IA (MVP)

**AgriScan IA** is a rich Progressive Web Application (PWA) designed to support smallholder farmers in West Africa (especially Burkina Faso). By simply taking a photo, farmers can instantly diagnose crop illnesses, receive **organic, scientifically-validated remedies**, listen to instructions parsed as **speech (TTS) in local languages (including Bambara)**, and coordinate regional alerts to block disease propagation.

---

## 🎨 Design Theme & Core Colors

The visual system uses a natural, high-contrast, nature-inspired palette tailored for display legibility in outdoor fields or low-lit sahel regions:
- **Deep Forest Green** (`#1B5E20`): Brand accents, primary buttons, and headers.
- **Harvest Gold / Mango** (`#F9A825`): Critical alarms, warnings, and audio highlights.
- **Vibrant Leaf Green** (`#4CAF50`): Success checks and diagnostic status.
- **Earthy Brown** (`#5D4037`): Readability borders and card descriptions.
- **Fresh Cream** (`#FFF8E1`): Background soft warmth, preventing blue-light eye strain under the sun.

---

## ⚙️ Quick Installation & Setup

### 1. Repository Installation
Ensure you have Node.js (v18+) installed. Clone your workspace and install dependencies:
```bash
npm install
```

### 2. Launching Development Server
Start the Express + Vite full-stack server on port 3000:
```bash
npm run dev
```

### 3. Build Compiled Production Asset
Build Vite static compilation bundles and bundle the Node backend with Esbuild:
```bash
npm run build
npm start
```

---

## 🗺️ Environment Variables Setup

Define your configuration variables inside `.env` or in your Cloud Run Secrets settings:

| Variable Name | Description | Default Pre-filled Coordinate |
| :--- | :--- | :--- |
| `SUPABASE_URL` | Your Supabase Project API endpoint | https://lennboiuxahaskaqiewj.supabase.co |
| `SUPABASE_ANON_KEY` | Public Supabase API anon key | *Automatically provided to client* |
| `HUGGINGFACE_API_KEY` | HuggingFace Inference API token | `hf_JcYb...` (Fully Configured) |
| `OPENWEATHER_API_KEY` | OpenWeatherMap 5-day weather key | `df69c0...` (Fully Configured) |

---

## 🗄️ Supabase Schema & Seed Data

Access your Supabase SQL editor on the console dashboard and execute the instructions parsed in `/supabase-tables.sql` to instantiate the required schema and populate natural remedies (M1-M10) and local organic supplier shops.

---

## 📱 Progressive Web App (PWA) Caching

AgriScan IA includes a standalone `manifest.json` and client-first Service Worker caching standard web components locally. If farmers lose internet coverage, they can still inspect previous diagnostic sheets and local contact coordinates!
