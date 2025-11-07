# Imagen 4 bilan Yuqori Sifatli Rasm Generatsiya

Bu loyihada ikki xil rasm generatsiya usuli mavjud:

1. **Pollinations.ai** (Default) - Bepul, o'rtacha sifat, API kaliti kerak emas
2. **Imagen 4** (Optional) - Google Cloud, yuqori sifat, pullik

Agar yuqori sifatli professional rasmlar kerak bo'lsa, Imagen 4'ni sozlang.

## 1. Google Cloud Project Yaratish

1. [Google Cloud Console](https://console.cloud.google.com/)ga kiring
2. Yangi project yarating yoki mavjud projectni tanlang
3. Project ID ni nusxalab oling (masalan: `my-project-12345`)

## 2. Vertex AI API'ni Yoqish

1. Cloud Console'da **APIs & Services** > **Enable APIs and Services**ga o'ting
2. "Vertex AI API" ni qidiring
3. **Enable** tugmasini bosing

## 3. Authentication Sozlash

Imagen 3 ishlatish uchun ikkita usul bor:

### Usul 1: Service Account (Tavsiya etiladi)

1. Cloud Console'da **IAM & Admin** > **Service Accounts**ga o'ting
2. **Create Service Account** ni bosing
3. Nom bering va **Create and Continue** ni bosing
4. Role qo'shing: **Vertex AI User**
5. **Done** ni bosing
6. Yaratilgan service account'ni bosing
7. **Keys** tabga o'ting
8. **Add Key** > **Create new key** > **JSON** ni tanlang
9. JSON faylni yuklab oling va `service-account-key.json` nomida saqlang
10. `.env` faylida quyidagini qo'shing:
```
GOOGLE_APPLICATION_CREDENTIALS=./service-account-key.json
```

### Usul 2: API Key (Oson lekin kamroq xavfsiz)

1. Cloud Console'da **APIs & Services** > **Credentials**ga o'ting
2. **Create Credentials** > **API Key** ni tanlang
3. Yaratilgan API key'ni nusxalab, `.env` faylida `GEMINI_API_KEY` ga qo'ying

## 4. .env Faylini To'ldirish

`.env` faylini oching va quyidagilarni to'ldiring:

```bash
# Gemini API key (https://aistudio.google.com/app/apikey)
GEMINI_API_KEY=your_api_key_here

# Google Cloud Project ID
GOOGLE_CLOUD_PROJECT_ID=my-project-12345

# Backend porti
PORT=3001

# Frontend backend URL
VITE_BACKEND_URL=http://localhost:3001
```

## 5. Dependencies O'rnatish

```bash
npm install
```

## 6. Loyihani Ishga Tushirish

Backend va frontend'ni birga ishga tushirish:

```bash
npm start
```

Yoki alohida ishga tushirish:

```bash
# Terminal 1: Backend
npm run server

# Terminal 2: Frontend
npm run dev
```

## 7. Test Qilish

1. Brauzerda http://localhost:5173 ni oching
2. Mavzu kiriting (masalan: "Tog'da quyosh chiqishi")
3. "Reel Yaratish" tugmasini bosing
4. Imagen 3 orqali haqiqiy rasm yaratilishini kuzating

## Xatoliklarni Hal Qilish

### "GEMINI_API_KEY sozlanmagan"
- `.env` faylida `GEMINI_API_KEY` to'g'ri kiritilganini tekshiring

### "Project ID not found"
- `.env` faylida `GOOGLE_CLOUD_PROJECT_ID` to'g'ri kiritilganini tekshiring
- Google Cloud Console'da project mavjudligini tasdiqlang

### "Permission denied" yoki 403 xatosi
- Vertex AI API yoqilganini tekshiring
- Service account'da "Vertex AI User" role borligini tekshiring

### Backend serveri ishlamayapti
- `npm run server` bilan backendni alohida ishga tushiring
- Console'da xatoliklarni o'qing

## 8. Imagen 4'ni Yoqish

`.env` faylida `USE_IMAGEN` ni `true` ga o'zgartiring:

```bash
USE_IMAGEN=true
GOOGLE_CLOUD_PROJECT_ID=your_project_id_here
```

Serverni qayta ishga tushiring:
```bash
npm start
```

Backend console'da ko'rasiz:
```
Imagen 4 ishlatilmoqda (Google Cloud)...
✓ 4 ta AI rasm muvaffaqiyatli yaratildi!
```

## 9. Sifat Taqqoslash

### Pollinations.ai (Default)
- ✅ Bepul
- ✅ Tez
- ✅ API kaliti kerak emas
- ⚠️ O'rtacha sifat
- ⚠️ Ba'zan noaniq rasmlar

### Imagen 4 (Google Cloud)
- ✅ Professional sifat
- ✅ Aniq va detallangan
- ✅ Prompt'ni yaxshi tushunadi
- ✅ Consistent natijalar
- ⚠️ Pullik ($0.02 - $0.08 per rasm)
- ⚠️ Google Cloud sozlash kerak

## Qo'shimcha Ma'lumot

- Imagen 4 API: https://cloud.google.com/vertex-ai/docs/generative-ai/image/generate-images
- Vertex AI Pricing: https://cloud.google.com/vertex-ai/pricing
- Gemini API: https://ai.google.dev/
- Pollinations.ai: https://pollinations.ai/
