"""
Konfiguratsiya Moduli
.env faylidan muhit o'zgaruvchilarini yuklash
"""
import os
from dotenv import load_dotenv

# .env faylini yuklash
load_dotenv()

# API Kalitlari
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY")

# Instagram Hisobdagi Ma'lumotlar
INSTA_USERNAME = os.environ.get("INSTA_USERNAME")
INSTA_PASSWORD = os.environ.get("INSTA_PASSWORD")

# Sozlamalar
SESSION_FILE = "insta_session.json"
LOG_FILE = "bot.log"

# Vaqtinchalik Fayllar
TEMP_IMAGE = "temp_image.png"
TEMP_AUDIO = "temp_audio.wav"
FINAL_VIDEO = "final_video.mp4"

# Gemini API Endpoints
GEMINI_TEXT_MODEL = "gemini-2.5-flash-preview-09-2025"
GEMINI_IMAGE_MODEL = "imagen-3.0-generate-002"
GEMINI_TTS_MODEL = "gemini-2.5-flash-preview-tts"

# Video Parametrlari
VIDEO_WIDTH = 1080
VIDEO_HEIGHT = 1920
VIDEO_FPS = 30

# Instagram Sozlamalari
DELAY_RANGE = [3, 10]  # Pauzalar oralig'i (sekundlar)

def validate_config():
    """Muhim konfiguratsiyalarni tekshirish"""
    if not GEMINI_API_KEY:
        raise ValueError("GEMINI_API_KEY .env faylida topilmadi!")
    if not INSTA_USERNAME or not INSTA_PASSWORD:
        raise ValueError("Instagram ma'lumotlari (.env) topilmadi!")
    return True
