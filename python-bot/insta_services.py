"""
Instagram Integratsiya Servisi
OGOHLANTIRISH: Bu norasmiy API. Faqat TEST AKKAUNTDA ishlating!
"""
import logging
import os
import time
import random
from instagrapi import Client
from instagrapi.exceptions import (
    LoginRequired,
    ChallengeRequired,
    TwoFactorRequired,
    PleaseWaitFewMinutes
)
from config import (
    INSTA_USERNAME,
    INSTA_PASSWORD,
    SESSION_FILE,
    DELAY_RANGE
)

logger = logging.getLogger(__name__)


class InstagramUploader:
    """Instagram Reel yuklash uchun sinf"""
    
    def __init__(self):
        self.client = Client()
        self.client.delay_range = DELAY_RANGE
        
    def login(self):
        """
        Instagramga kirish (sessiya keshi bilan)
        """
        logger.info(f"Instagram'ga kirish: @{INSTA_USERNAME}")
        
        try:
            # Avval sessiya faylini yuklashga harakat
            if os.path.exists(SESSION_FILE):
                logger.info("Sessiya fayli topildi, yuklanmoqda...")
                self.client.load_settings(SESSION_FILE)
                
                try:
                    # Sessiya hali amal qilayotganini tekshirish
                    self.client.get_timeline_feed()
                    logger.info("Sessiya hali amal qilmoqda!")
                    return True
                except LoginRequired:
                    logger.warning("Sessiya eskirgan, qayta login qilinmoqda...")
                    os.remove(SESSION_FILE)
            
            # Yangi login
            logger.info("Yangi login qilinmoqda...")
            self.humanize_delay(3, 7)  # Login oldidan pauza
            
            self.client.login(INSTA_USERNAME, INSTA_PASSWORD)
            
            # Sessiyani saqlash
            self.client.dump_settings(SESSION_FILE)
            logger.info("Login muvaffaqiyatli! Sessiya saqlandi.")
            
            return True
            
        except TwoFactorRequired:
            logger.error("2FA yoqilgan! Kodni kiriting:")
            # Bu yerda 2FA kodni qo'lda kiritish logikasi bo'lishi mumkin
            raise Exception("2FA talab qilinmoqda")
            
        except ChallengeRequired as e:
            logger.error(f"Instagram challenge talab qilmoqda: {e}")
            raise Exception("Challenge talab qilinmoqda. Brauzerda tizimga kiring.")
            
        except PleaseWaitFewMinutes as e:
            logger.error(f"Instagram kutishni so'ramoqda: {e}")
            raise Exception("Instagram blokladi. Biroz kuting.")
            
        except Exception as e:
            logger.error(f"Login xatosi: {str(e)}")
            raise
    
    def humanize_delay(self, min_sec=None, max_sec=None):
        """
        Insoniy pauza (tasodifiy)
        """
        min_sec = min_sec or DELAY_RANGE[0]
        max_sec = max_sec or DELAY_RANGE[1]
        delay = random.uniform(min_sec, max_sec)
        logger.info(f"Humanize: {delay:.1f}s pauza...")
        time.sleep(delay)
    
    def upload_reel(self, video_path, caption):
        """
        Instagram Reels yuklash
        
        Args:
            video_path (str): Video fayli yo'li
            caption (str): Video tavsifi
            
        Returns:
            dict: Yuklangan media ma'lumotlari
        """
        logger.info("Reel yuklanmoqda...")
        
        try:
            # Login tekshirish
            if not hasattr(self.client, 'user_id') or not self.client.user_id:
                self.login()
            
            # Yuklashdan oldin pauza
            self.humanize_delay(5, 10)
            
            # Hashtag qo'shish (ixtiyoriy)
            full_caption = f"{caption}\n\n#uzbekistan #aiart #reels #instagram"
            
            # Reel yuklash
            media = self.client.clip_upload(
                video_path,
                caption=full_caption,
                extra_data={
                    "custom_accessibility_caption": "AI tomonidan yaratilgan video",
                    "disable_comments": False,
                }
            )
            
            logger.info(f"Reel muvaffaqiyatli yuklandi! Media ID: {media.pk}")
            
            return {
                "media_id": media.pk,
                "media_code": media.code,
                "url": f"https://www.instagram.com/reel/{media.code}/"
            }
            
        except Exception as e:
            logger.error(f"Yuklashda xato: {str(e)}")
            raise Exception(f"Instagram'ga yuklashda xatolik: {str(e)}")
    
    def logout(self):
        """Tizimdan chiqish (ixtiyoriy)"""
        try:
            self.client.logout()
            logger.info("Logout muvaffaqiyatli")
        except Exception as e:
            logger.warning(f"Logout xatosi: {str(e)}")


def upload_to_instagram(video_path, caption):
    """
    Oson interfeysli yuklash funksiyasi
    
    Args:
        video_path (str): Video fayli yo'li
        caption (str): Video tavsifi
        
    Returns:
        dict: Yuklangan media ma'lumotlari
    """
    uploader = InstagramUploader()
    
    try:
        uploader.login()
        result = uploader.upload_reel(video_path, caption)
        return result
        
    except Exception as e:
        logger.error(f"Instagram yuklashda umumiy xato: {str(e)}")
        raise
    
    finally:
        # Sessiyani saqlab qolish uchun logout qilmaslik tavsiya etiladi
        pass
