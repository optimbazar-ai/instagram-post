# 🎬 O'zbek Kontent Fabrikasi

**Instagram uchun To'liq Avtomatlashtirilgan AI Video Generatori**

Bu loyiha Python va Google Gemini AI yordamida har kuni avtomatik ravishda Instagram Reels yaratadi va yuklaydi.

---

## ⚠️ MUHIM OGOHLANTIRISH

- **FAQAT TEST AKKAUNT ISHLATILSIN!** Asosiy yoki mijoz akkauntida sinov QILMANG!
- Bu norasmiy API (instagrapi) ishlatadi - Instagram ToS'ga zid
- Noto'g'ri ishlatilsa, akkaunt bloklanishi mumkin
- **Kuniga faqat 1 ta post** - ko'p post spam hisoblanadi

---

## 📋 Xususiyatlar

✅ **Matn Generatsiyasi** - Gemini AI yordamida qiziqarli ssenariy  
✅ **Rasm Yaratish** - Imagen 3.0 bilan sifatli vizual  
✅ **Audio Sintezi** - Gemini TTS bilan professional ovoz  
✅ **Video Kompilyatsiya** - MoviePy bilan 9:16 format  
✅ **Instagram Yuklash** - Avtomatik Reels yuklash  
✅ **Bloklanishdan Himoya** - Sessiya keshi, humanization

---

## 🚀 O'rnatish

### 1. Python 3.10+ talab qilinadi

```bash
python --version  # 3.10 yoki yuqori bo'lishi kerak
```

### 2. Loyihani clone qiling (yoki yuklab oling)

```bash
git clone https://github.com/sizning-repo/uzbek-content-factory.git
cd uzbek-content-factory/python-bot
```

### 3. Virtual muhit yaratish (tavsiya etiladi)

```bash
python -m venv venv
source venv/bin/activate  # Linux/Mac
# yoki
venv\Scripts\activate     # Windows
```

### 4. Kutubxonalarni o'rnatish

```bash
pip install -r requirements.txt
```

### 5. Sozlamalar (.env fayli)

```bash
# example.env ni nusxalang
copy example.env .env  # Windows
# yoki
cp example.env .env    # Linux/Mac
```

`.env` faylini tahrirlang va quyidagilarni to'ldiring:

```env
GEMINI_API_KEY=AIzaSyD_sizning_gemini_api_kalitingiz
INSTA_USERNAME=test_akkount_username
INSTA_PASSWORD=test_akkount_parol
```

**Gemini API kalitni olish:**
1. https://aistudio.google.com/app/apikey ga kiring
2. "Create API Key" tugmasini bosing
3. Kalitni nusxalab `.env` ga qo'ying

---

## 🎯 Ishga Tushirish

### Birinchi marta ishga tushirish

```bash
python main.py
```

Bot quyidagi bosqichlarni bajaradi:

1. ✓ Konfiguratsiyani tekshirish
2. ✓ Mavzuni belgilash
3. ✓ AI kontent yaratish (ssenariy + rasm prompti)
4. ✓ Rasm generatsiya qilish
5. ✓ Audio yaratish
6. ✓ Video kompilyatsiya qilish
7. ✓ Instagram'ga yuklash

### Natijalar

- `bot.log` - Barcha loglar
- `final_video.mp4` - Yaratilgan video (vaqtinchalik)
- `insta_session.json` - Instagram sessiyasi (kesh)

---

## 🔧 Konfiguratsiya

### Mavzuni o'zgartirish

`main.py` faylini oching va `daily_topic` o'zgaruvchisini tahrirlang:

```python
daily_topic = "O'zingizning mavzungiz"
```

### Video sozlamalari

`config.py` faylida:

```python
VIDEO_WIDTH = 1080   # Kenglik (piksel)
VIDEO_HEIGHT = 1920  # Balandlik (piksel)
VIDEO_FPS = 30       # Kadrlar soni
```

### Instagram sozlamalari

```python
DELAY_RANGE = [3, 10]  # Pauzalar oralig'i (sekundlar)
```

---

## 📅 Avtomatik Ishga Tushirish (Kunlik)

### Linux/Mac (Cron)

```bash
crontab -e
```

Quyidagini qo'shing (har kuni soat 10:00 da):

```bash
0 10 * * * cd /yo'l/loyihaga/python-bot && /yo'l/venv/bin/python main.py
```

### Windows (Task Scheduler)

1. "Task Scheduler" ni oching
2. "Create Basic Task" tugmasini bosing
3. Nomi: "Instagram AI Bot"
4. Trigger: Daily, 10:00 AM
5. Action: Start a program
   - Program: `C:\yo'l\venv\Scripts\python.exe`
   - Arguments: `main.py`
   - Start in: `C:\yo'l\python-bot\`

---

## 🗂️ Loyiha Strukturasi

```
python-bot/
├── main.py                 # Asosiy ishga tushiruvchi
├── config.py               # Sozlamalar
├── gemini_services.py      # AI generatsiya (matn, rasm, audio)
├── video_services.py       # Video kompilyatsiya (MoviePy)
├── insta_services.py       # Instagram yuklash (Instagrapi)
├── requirements.txt        # Python kutubxonalari
├── example.env             # Sozlamalar namunasi
├── .env                    # Maxfiy sozlamalar (git'da yo'q)
├── .gitignore              # Git ignore qoidalari
└── README.md               # Bu fayl
```

---

## 🐛 Xatolarni Hal Qilish

### "API_KEY environment variable not set"

**Sabab:** `.env` fayli yo'q yoki noto'g'ri  
**Yechim:** `example.env` ni `.env` ga nusxalang va to'ldiring

### "Instagram challenge talab qilmoqda"

**Sabab:** Instagram shubhali faoliyat aniqladi  
**Yechim:** Brauzerda test akkauntga kiring va challenge'ni hal qiling

### "Rate limit" xatosi

**Sabab:** Juda ko'p so'rov yuborildi  
**Yechim:** Bir necha daqiqa kuting, bot avtomatik qayta urinadi

### Video yaratilmayapti

**Sabab:** MoviePy kutilmagan formatni qabul qildi  
**Yechim:** 
```bash
pip install --upgrade moviepy Pillow
```

### "Imagen'dan rasm yaratib bo'lmadi"

**Sabab:** Imagen API mavjud emas yoki prompt bloklangan  
**Yechim:** 
- API kalitni tekshiring
- Prompt oddiyroq qiling (violence, explicit kontent yo'q)
- Hududingiz Imagen'ni qo'llab-quvvatlamasa VPN ishlating

---

## 📊 Logging

Barcha loglar `bot.log` fayliga yoziladi:

```bash
tail -f bot.log  # Linux/Mac (real-time)
Get-Content bot.log -Wait  # Windows PowerShell
```

---

## 🔐 Xavfsizlik

- ✅ `.env` fayli `.gitignore` da
- ✅ Sessiya JSON fayli git'da yo'q
- ✅ Parollar kodda ochiq yozilmagan
- ⚠️ `insta_session.json` ni boshqalar bilan ulashmang

---

## 🚧 Kelajak Rejalar (v2.0)

- [ ] Mavzularni .txt fayldan o'qish
- [ ] Tashqi NewsAPI dan mavzu olish
- [ ] Web interfeys (Flask/FastAPI)
- [ ] Ko'p akkaunt qo'llab-quvvatlash
- [ ] Video shablonlar (intro/outro)
- [ ] Analytics va hisobotlar

---

## 📝 Litsenziya

Bu loyiha o'rganish maqsadida yaratilgan. Norasmiy API ishlatiladi.  
Instagram ToS'ni buzish sizning mas'uliyatingiz.

---

## 🤝 Yordam

Muammolar yoki savollar bo'lsa:
1. `bot.log` faylini tekshiring
2. GitHub Issues ga murojaat qiling
3. Dokumentatsiyani qayta o'qing

---

## 👨‍💻 Muallif

O'zbek Kontent Fabrikasi  
Instagram AI Video Generator

---

**🎉 Omad tilaymiz! Test akkauntda sinab ko'ring!**
