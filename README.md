<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# AI Instagram Reels Yararuvchisi

Instagram Reels uchun AI-powered kontent generatsiya ilovasi. Gemini va Imagen 3 yordamida ssenariy, rasm va audio yaratadi.

## Xususiyatlar

- 🎬 **Ssenariy Yaratish**: Gemini 2.5 Flash bilan O'zbek tilida ixcham ssenariy
- 🖼️ **Rasm Generatsiya**: Imagen 3 bilan 9:16 formatda professional rasmlar
- 🎙️ **Audio Yaratish**: Gemini TTS bilan ssenariyni ovozga aylantirish
- ⚡ **Real-time Progress**: Har bir bosqichni kuzatish imkoniyati

## Tezkor Boshlash

**Talablar:** Node.js 18+

### 1. Dependencies O'rnatish
```bash
npm install
```

### 2. Environment Variables Sozlash

`.env` faylini oching va quyidagilarni to'ldiring:

```bash
# Gemini API key (https://aistudio.google.com/app/apikey)
GEMINI_API_KEY=your_gemini_api_key

# Google Cloud Project ID (Imagen 3 uchun)
GOOGLE_CLOUD_PROJECT_ID=your_project_id

# Backend porti (optional)
PORT=3001

# Frontend backend URL
VITE_BACKEND_URL=http://localhost:3001
```

**Eslatma:** Imagen 3 uchun qo'shimcha sozlash kerak. [SETUP_IMAGEN.md](SETUP_IMAGEN.md) faylini o'qing.

### 3. Ilovani Ishga Tushirish

Backend va frontend'ni birga ishga tushirish:
```bash
npm start
```

Yoki alohida:
```bash
# Terminal 1: Backend
npm run server

# Terminal 2: Frontend  
npm run dev
```

Ilova http://localhost:5173 da ochiladi.

## Loyiha Strukturasi

```
instagramreels/
├── server/              # Express backend (Imagen 3 proxy)
│   └── index.js
├── services/            # Frontend services
│   └── geminiService.ts # Gemini API integration
├── components/          # React components
├── App.tsx              # Asosiy React ilova
└── .env                 # Environment variables
```

## Qo'shimcha Ma'lumot

- [Imagen 3 Sozlash](SETUP_IMAGEN.md) - Batafsil setup qo'llanma
- [AI Studio App](https://ai.studio/apps/drive/1P91yQnNZe2sbrcq5x9Yc1dVxXWoOGuOk)

## Xatoliklarni Hal Qilish

Agar rasm generatsiyada muammo bo'lsa, [SETUP_IMAGEN.md](SETUP_IMAGEN.md) faylini o'qing.
