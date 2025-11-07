"""
O'zbek Kontent Fabrikasi - Instagram AI Video Bot
Asosiy ishga tushiruvchi skript

OGOHLANTIRISH: Faqat TEST AKKAUNTDA ishlating!
"""
import os
import logging
import sys
from datetime import datetime

# Servislarni import qilish
from config import (
    validate_config,
    LOG_FILE,
    TEMP_IMAGE,
    TEMP_AUDIO,
    FINAL_VIDEO
)
from gemini_services import (
    generate_article_and_prompt,
    generate_image,
    generate_audio
)
from video_services import create_video_from_audio_and_image
from insta_services import upload_to_instagram


# Logging sozlash
def setup_logging():
    """Logging tizimini sozlash"""
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        handlers=[
            logging.FileHandler(LOG_FILE, encoding='utf-8'),
            logging.StreamHandler(sys.stdout)
        ]
    )


def cleanup_temp_files():
    """Vaqtinchalik fayllarni tozalash"""
    logger = logging.getLogger(__name__)
    
    files_to_remove = [TEMP_IMAGE, TEMP_AUDIO, FINAL_VIDEO]
    
    for file_path in files_to_remove:
        try:
            if os.path.exists(file_path):
                os.remove(file_path)
                logger.info(f"Tozalandi: {file_path}")
        except Exception as e:
            logger.warning(f"Faylni o'chirishda xato {file_path}: {str(e)}")


def main():
    """Asosiy ishga tushiruvchi funksiya"""
    
    # Logging sozlash
    setup_logging()
    logger = logging.getLogger(__name__)
    
    logger.info("=" * 60)
    logger.info("O'ZBEK KONTENT FABRIKASI - AI VIDEO BOT BOSHLANDI")
    logger.info("=" * 60)
    logger.info(f"Sana va vaqt: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    try:
        # 1. Konfiguratsiyani tekshirish
        logger.info("\n[1/7] Konfiguratsiya tekshirilmoqda...")
        validate_config()
        logger.info("✓ Konfiguratsiya to'g'ri")
        
        # 2. Mavzuni belgilash
        logger.info("\n[2/7] Mavzu belgilanmoqda...")
        # TODO: Kelajakda fayldan yoki API'dan olish mumkin
        daily_topic = "Sun'iy intellekt nima va u qanday ishlaydi?"
        logger.info(f"Bugungi mavzu: {daily_topic}")
        
        # 3. Ssenariy va rasm promptini yaratish
        logger.info("\n[3/7] AI kontent yaratilmoqda...")
        content = generate_article_and_prompt(daily_topic)
        script = content["script"]
        image_prompt = content["image_prompt"]
        
        logger.info(f"Ssenariy uzunligi: {len(script)} belgi")
        logger.info(f"Rasm prompti: {image_prompt[:100]}...")
        
        # 4. Rasm yaratish
        logger.info("\n[4/7] Rasm generatsiya qilinmoqda...")
        generate_image(image_prompt)
        logger.info(f"✓ Rasm saqlandi: {TEMP_IMAGE}")
        
        # 5. Audio yaratish
        logger.info("\n[5/7] Audio generatsiya qilinmoqda...")
        generate_audio(script)
        logger.info(f"✓ Audio saqlandi: {TEMP_AUDIO}")
        
        # 6. Video yaratish
        logger.info("\n[6/7] Video kompilyatsiya qilinmoqda...")
        video_path, duration = create_video_from_audio_and_image(
            TEMP_IMAGE,
            TEMP_AUDIO
        )
        logger.info(f"✓ Video tayyor: {video_path} ({duration:.2f}s)")
        
        # 7. Instagram'ga yuklash
        logger.info("\n[7/7] Instagram'ga yuklanmoqda...")
        logger.warning("⚠️  OGOHLANTIRISH: Faqat TEST AKKAUNT ishlatilmoqda!")
        
        result = upload_to_instagram(video_path, script)
        
        logger.info("=" * 60)
        logger.info("✅ MUVAFFAQIYAT!")
        logger.info(f"Video URL: {result['url']}")
        logger.info(f"Media ID: {result['media_id']}")
        logger.info("=" * 60)
        
        # Tozalash
        logger.info("\nVaqtinchalik fayllar tozalanmoqda...")
        cleanup_temp_files()
        
        logger.info("\n🎉 Bot muvaffaqiyatli yakunlandi!")
        return True
        
    except KeyboardInterrupt:
        logger.warning("\n⚠️  Foydalanuvchi tomonidan to'xtatildi")
        return False
        
    except Exception as e:
        logger.error("=" * 60)
        logger.error(f"❌ XATOLIK YUZ BERDI: {str(e)}")
        logger.error("=" * 60)
        logger.exception("To'liq xato ma'lumoti:")
        
        # Xato bo'lganda ham tozalash
        cleanup_temp_files()
        
        return False


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
