"""
Video Ishlov Berish Servisi
MoviePy yordamida rasm va audiodan video yaratish
"""
import logging
from moviepy.editor import ImageClip, AudioFileClip, CompositeVideoClip
from moviepy.video.fx.resize import resize
from config import VIDEO_WIDTH, VIDEO_HEIGHT, VIDEO_FPS, FINAL_VIDEO

logger = logging.getLogger(__name__)


def create_video_from_audio_and_image(image_path, audio_path, output_path=FINAL_VIDEO):
    """
    Rasm va audiodan Instagram Reels formatida video yaratish
    
    Args:
        image_path (str): Rasm fayli yo'li
        audio_path (str): Audio fayli yo'li
        output_path (str): Chiquvchi video yo'li
        
    Returns:
        tuple: (output_path, duration)
    """
    logger.info("Video yaratilmoqda...")
    
    try:
        # Audio yuklab, davomiyligini olish
        audio_clip = AudioFileClip(audio_path)
        duration = audio_clip.duration
        logger.info(f"Audio davomiyligi: {duration:.2f} sekund")
        
        # Rasmni yuklash
        image_clip = ImageClip(image_path).set_duration(duration)
        
        # Rasmni 9:16 formatga center-crop qilish
        target_aspect = VIDEO_WIDTH / VIDEO_HEIGHT  # 1080/1920 = 0.5625
        img_width, img_height = image_clip.size
        img_aspect = img_width / img_height
        
        if img_aspect > target_aspect:
            # Rasm juda keng - balandlikni to'ldir, yon tomonlarni kesish
            new_height = VIDEO_HEIGHT
            new_width = int(new_height * img_aspect)
            image_resized = image_clip.resize(height=new_height)
            
            # Markazdan kesish
            x_center = new_width // 2
            x1 = x_center - (VIDEO_WIDTH // 2)
            image_cropped = image_resized.crop(x1=x1, width=VIDEO_WIDTH)
        else:
            # Rasm juda baland - kenglikni to'ldir, yuqori/pastni kesish
            new_width = VIDEO_WIDTH
            new_height = int(new_width / img_aspect)
            image_resized = image_clip.resize(width=new_width)
            
            # Markazdan kesish
            y_center = new_height // 2
            y1 = y_center - (VIDEO_HEIGHT // 2)
            image_cropped = image_resized.crop(y1=y1, height=VIDEO_HEIGHT)
        
        # Ken Burns effekti (sekin kattalashish)
        def ken_burns_effect(get_frame, t):
            """Vaqt o'tishi bilan rasmni sekin kattalashtirish"""
            zoom_factor = 1 + (t / duration) * 0.1  # 10% gacha kattalashish
            frame = get_frame(t)
            return resize(frame, zoom_factor)(t)
        
        image_with_effect = image_cropped.fl(ken_burns_effect)
        
        # Audio qo'shish
        final_clip = image_with_effect.set_audio(audio_clip)
        
        # Video eksport qilish
        logger.info(f"Video eksport qilinmoqda: {output_path}")
        final_clip.write_videofile(
            output_path,
            fps=VIDEO_FPS,
            codec='libx264',
            audio_codec='aac',
            preset='medium',
            logger=None  # MoviePy loglarini o'chirish
        )
        
        # Resurslarni tozalash
        image_clip.close()
        audio_clip.close()
        final_clip.close()
        
        logger.info(f"Video muvaffaqiyatli yaratildi: {output_path}")
        return output_path, duration
        
    except Exception as e:
        logger.error(f"Video yaratishda xato: {str(e)}")
        raise Exception(f"Video kompilyatsiya qilishda xatolik: {str(e)}")


def get_video_info(video_path):
    """
    Video haqida ma'lumot olish
    
    Args:
        video_path (str): Video fayli yo'li
        
    Returns:
        dict: Video ma'lumotlari
    """
    try:
        from moviepy.editor import VideoFileClip
        
        clip = VideoFileClip(video_path)
        info = {
            "duration": clip.duration,
            "fps": clip.fps,
            "size": clip.size,
            "width": clip.w,
            "height": clip.h
        }
        clip.close()
        
        return info
        
    except Exception as e:
        logger.error(f"Video ma'lumotlarini olishda xato: {str(e)}")
        return None
