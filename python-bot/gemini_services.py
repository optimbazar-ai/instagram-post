"""
Gemini AI Servislari
Matn, Rasm va Audio generatsiyasi
"""
import logging
import base64
import time
import json
import wave
import requests
from config import (
    GEMINI_API_KEY,
    GEMINI_TEXT_MODEL,
    GEMINI_IMAGE_MODEL,
    GEMINI_TTS_MODEL,
    TEMP_IMAGE,
    TEMP_AUDIO
)

logger = logging.getLogger(__name__)

# Gemini API Base URL
GEMINI_BASE_URL = f"https://generativelanguage.googleapis.com/v1beta"


def make_gemini_request(url, payload, max_retries=3):
    """
    Gemini API ga so'rov yuborish (exponential backoff bilan)
    """
    for attempt in range(max_retries):
        try:
            response = requests.post(url, json=payload, timeout=60)
            
            if response.status_code == 200:
                return response.json()
            elif response.status_code == 429:
                # Rate limit
                wait_time = (2 ** attempt)  # 1s, 2s, 4s
                logger.warning(f"Rate limit. {wait_time}s kutilmoqda...")
                time.sleep(wait_time)
                continue
            else:
                logger.error(f"API xatosi: {response.status_code} - {response.text}")
                response.raise_for_status()
                
        except requests.exceptions.RequestException as e:
            logger.error(f"So'rov xatosi (attempt {attempt + 1}): {str(e)}")
            if attempt < max_retries - 1:
                time.sleep(2 ** attempt)
            else:
                raise
    
    raise Exception("Maksimal urinishlar soni oshdi")


def generate_article_and_prompt(topic):
    """
    Mavzu asosida ssenariy va rasm promptini yaratish
    
    Args:
        topic (str): Video mavzusi
        
    Returns:
        dict: {"script": str, "image_prompt": str}
    """
    logger.info(f"Mavzu uchun kontent yaratilmoqda: {topic}")
    
    url = f"{GEMINI_BASE_URL}/models/{GEMINI_TEXT_MODEL}:generateContent?key={GEMINI_API_KEY}"
    
    system_instruction = """Siz qisqa, 1 daqiqalik Instagram Reels uchun kontent yaratadigan ijodiy yordamchisiz.

Javobingiz ikkita maydondan iborat JSON ob'ekti bo'lishi kerak:
1. "script": O'ZBEK TILIDA yozilgan, 100-150 so'zdan iborat qiziqarli va ixcham ssenariy. Ssenariy tabiiy va ravon o'qilishi, tinglovchilarni qiziqtirishi kerak. Hashtag va emoji ishlatmang.
2. "image_prompt": Ssenariyni vizual tarzda ifodalovchi, rasm yaratish modeli uchun batafsil, yuqori sifatli, fotorealistik yoki kinematik tavsif (ingliz tilida). Tavsif aniq, batafsil va vizual jihatdan boy bo'lishi kerak.

Faqat JSON qaytaring, boshqa matn qo'shmang."""

    payload = {
        "contents": [{
            "parts": [{
                "text": f"Mavzu uchun Instagram Reel kontent yarating: {topic}"
            }]
        }],
        "systemInstruction": {
            "parts": [{
                "text": system_instruction
            }]
        },
        "generationConfig": {
            "temperature": 0.9,
            "topK": 40,
            "topP": 0.95,
            "maxOutputTokens": 1024,
            "responseMimeType": "application/json"
        }
    }
    
    try:
        response_data = make_gemini_request(url, payload)
        
        # JSON parslar
        content_text = response_data["candidates"][0]["content"]["parts"][0]["text"]
        result = json.loads(content_text)
        
        if "script" not in result or "image_prompt" not in result:
            raise ValueError("API'dan noto'g'ri JSON strukturasi qaytdi")
        
        logger.info("Kontent muvaffaqiyatli yaratildi")
        return result
        
    except (KeyError, json.JSONDecodeError, ValueError) as e:
        logger.error(f"Javobni parse qilishda xato: {str(e)}")
        raise Exception("Gemini'dan ssenariy yaratib bo'lmadi")


def generate_image(prompt):
    """
    Rasm prompti asosida rasm yaratish (Imagen 3)
    
    Args:
        prompt (str): Rasm tavsifi
        
    Returns:
        bool: Muvaffaqiyatli saqlansa True
    """
    logger.info("Rasm yaratilmoqda...")
    
    url = f"{GEMINI_BASE_URL}/models/{GEMINI_IMAGE_MODEL}:predict?key={GEMINI_API_KEY}"
    
    payload = {
        "instances": [{
            "prompt": prompt
        }],
        "parameters": {
            "sampleCount": 1,
            "aspectRatio": "9:16",  # Instagram Reels formati
            "safetyFilterLevel": "block_some",
            "personGeneration": "allow_adult"
        }
    }
    
    try:
        response_data = make_gemini_request(url, payload)
        
        # Base64 rasmni dekodlash
        image_b64 = response_data["predictions"][0]["bytesBase64Encoded"]
        image_data = base64.b64decode(image_b64)
        
        # Faylga saqlash
        with open(TEMP_IMAGE, "wb") as f:
            f.write(image_data)
        
        logger.info(f"Rasm saqlandi: {TEMP_IMAGE}")
        return True
        
    except (KeyError, base64.binascii.Error) as e:
        logger.error(f"Rasmni saqlashda xato: {str(e)}")
        raise Exception("Imagen'dan rasm yaratib bo'lmadi")


def generate_audio(script):
    """
    Ssenariy asosida audio yaratish (Gemini TTS)
    
    Args:
        script (str): Ovozlashtiradigan matn
        
    Returns:
        bool: Muvaffaqiyatli saqlansa True
    """
    logger.info("Audio yaratilmoqda...")
    
    url = f"{GEMINI_BASE_URL}/models/{GEMINI_TTS_MODEL}:generateContent?key={GEMINI_API_KEY}"
    
    payload = {
        "contents": [{
            "parts": [{
                "text": script
            }]
        }],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {
                        "voiceName": "Kore"
                    }
                }
            }
        }
    }
    
    try:
        response_data = make_gemini_request(url, payload)
        
        # Audio ma'lumotlarini olish
        inline_data = response_data["candidates"][0]["content"]["parts"][0]["inlineData"]
        audio_b64 = inline_data["data"]
        mime_type = inline_data["mimeType"]  # "audio/L16;rate=24000"
        
        # Sample rate ni ajratib olish
        sample_rate = 24000  # Default
        if "rate=" in mime_type:
            sample_rate = int(mime_type.split("rate=")[1])
        
        # Base64 ni dekodlash
        audio_data = base64.b64decode(audio_b64)
        
        # WAV faylga yozish (PCM-16 bit)
        with wave.open(TEMP_AUDIO, "wb") as wav_file:
            wav_file.setnchannels(1)  # Mono
            wav_file.setsampwidth(2)  # 16-bit
            wav_file.setframerate(sample_rate)
            wav_file.writeframes(audio_data)
        
        logger.info(f"Audio saqlandi: {TEMP_AUDIO}")
        return True
        
    except (KeyError, base64.binascii.Error, wave.Error) as e:
        logger.error(f"Audio yaratishda xato: {str(e)}")
        raise Exception("TTS modelidan audio yaratib bo'lmadi")
