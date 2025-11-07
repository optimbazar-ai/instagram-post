
import React, { useState, useRef, useEffect } from 'react';
import { decodeAndGetAudioBuffer } from '../utils/audioUtils';
import { IconComponents } from './IconComponents';

interface ReelPreviewProps {
  imageUrls: string[]; // Bir nechta rasm
  audioB64: string;
  captions?: string[]; // Video sarlavhalari
}

export const ReelPreview: React.FC<ReelPreviewProps> = ({ imageUrls, audioB64, captions }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [duration, setDuration] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const imageIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const setupAudio = async () => {
      try {
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
          gainNodeRef.current = audioContextRef.current.createGain();
          gainNodeRef.current.connect(audioContextRef.current.destination);
        }
        const { buffer, duration: audioDuration } = await decodeAndGetAudioBuffer(audioB64, audioContextRef.current);
        audioBufferRef.current = buffer;
        setDuration(audioDuration);
        setIsReady(true);
        setDownloadError(null);
      } catch (error) {
        console.error("Failed to decode audio:", error);
        setIsReady(false);
      }
    };

    setupAudio();

    return () => {
      audioSourceRef.current?.stop();
      audioSourceRef.current?.disconnect();
      // Do not close audio context, it can be reused
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioB64]);

  const playAudio = () => {
    if (!audioContextRef.current || !audioBufferRef.current || !gainNodeRef.current) return;

    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }

    // Stop any existing source
    if (audioSourceRef.current) {
      audioSourceRef.current.stop();
      audioSourceRef.current.disconnect();
    }

    audioSourceRef.current = audioContextRef.current.createBufferSource();
    audioSourceRef.current.buffer = audioBufferRef.current;
    audioSourceRef.current.connect(gainNodeRef.current);
    audioSourceRef.current.start(0);

    audioSourceRef.current.onended = () => {
      setIsPlaying(false);
      if (imageRef.current) {
        imageRef.current.classList.remove('animate-ken-burns');
      }
    };
  };

  const handlePlayPause = () => {
    if (isGeneratingVideo) return;

    if (isPlaying) {
      audioSourceRef.current?.stop();
      setIsPlaying(false);
      if (imageRef.current) {
        imageRef.current.classList.remove('animate-ken-burns');
      }
      // Stop image slideshow
      if (imageIntervalRef.current) {
        clearInterval(imageIntervalRef.current);
        imageIntervalRef.current = null;
      }
    } else {
      if (!isReady) return;
      playAudio();
      setIsPlaying(true);
      if (imageRef.current) {
        // Restart animation
        imageRef.current.classList.remove('animate-ken-burns');
        void imageRef.current.offsetWidth; // Trigger reflow
        imageRef.current.classList.add('animate-ken-burns');
      }
      
      // Start image slideshow - change image every few seconds
      if (imageUrls.length > 1) {
        const intervalTime = (duration * 1000) / imageUrls.length; // Distribute evenly
        imageIntervalRef.current = setInterval(() => {
          setCurrentImageIndex((prevIndex) => (prevIndex + 1) % imageUrls.length);
        }, intervalTime);
      }
    }
  };

  const handleMuteToggle = () => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = isMuted ? 1 : 0;
      setIsMuted(!isMuted);
    }
  };

  const handleDownload = async () => {
    if (!isReady || isGeneratingVideo) return;

    audioSourceRef.current?.stop();
    setIsPlaying(false);

    let generationContext: AudioContext | null = null;
    let generationSource: AudioBufferSourceNode | null = null;
    let destinationNode: MediaStreamAudioDestinationNode | null = null;
    let canvasStream: MediaStream | null = null;
    let combinedStream: MediaStream | null = null;
    let recorder: MediaRecorder | null = null;
    let animationFrameId: number | null = null;

    const cleanup = async () => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      if (canvasStream) {
        canvasStream.getTracks().forEach(track => track.stop());
        canvasStream = null;
      }
      if (combinedStream) {
        combinedStream.getTracks().forEach(track => track.stop());
        combinedStream = null;
      }
      if (destinationNode) {
        destinationNode.stream.getTracks().forEach(track => track.stop());
        destinationNode = null;
      }
      if (generationSource) {
        try {
          generationSource.stop();
        } catch (err) {
          console.warn('Audio source stop error:', err);
        }
        generationSource.disconnect();
        generationSource = null;
      }
      if (generationContext) {
        try {
          if (generationContext.state !== 'closed') {
            await generationContext.close();
          }
        } catch (err) {
          console.warn('Audio context close error:', err);
        }
        generationContext = null;
      }
    };

    try {
      if (typeof MediaRecorder === 'undefined') {
        throw new Error("Brauzer MediaRecorder funksiyasini qo'llab-quvvatlamaydi.");
      }

      setIsGeneratingVideo(true);
      setDownloadError(null);

      const AudioCtor = window.AudioContext || (window as any).webkitAudioContext;
      generationContext = new AudioCtor({ sampleRate: 24000 });
      const { buffer: audioBuffer, duration: audioDuration } = await decodeAndGetAudioBuffer(audioB64, generationContext);

      destinationNode = generationContext.createMediaStreamDestination();
      generationSource = generationContext.createBufferSource();
      generationSource.buffer = audioBuffer;
      generationSource.connect(destinationNode);

      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1920;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error("Canvas konteksti yaratilmagan.");
      }

      // Barcha rasmlarni yuklab olish
      const imageElements = await Promise.all(
        imageUrls.map((url) => 
          new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error("Rasmni yuklab bo'lmadi."));
            img.src = url;
          })
        )
      );

      const totalDurationMs = audioDuration * 1000;
      const imageDuration = totalDurationMs / imageUrls.length; // Har bir rasm uchun vaqt
      const fps = 30;
      const frameInterval = 1000 / fps;
      let frameCount = 0;
      const totalFrames = Math.floor((audioDuration * fps));
      
      console.log(`Video yaratish boshlandi:`);
      console.log(`- Umumiy davomiyligi: ${audioDuration.toFixed(1)}s`);
      console.log(`- Rasmlar soni: ${imageUrls.length}`);
      console.log(`- Har bir rasm: ${(imageDuration / 1000).toFixed(1)}s`);

      const drawFrame = (imageElement: HTMLImageElement, zoomFactor: number, opacity: number, caption?: string, captionOpacity?: number) => {
        const baseScale = Math.max(canvas.width / imageElement.width, canvas.height / imageElement.height);
        const scaledWidth = imageElement.width * baseScale * zoomFactor;
        const scaledHeight = imageElement.height * baseScale * zoomFactor;
        const offsetX = (canvas.width - scaledWidth) / 2;
        const offsetY = (canvas.height - scaledHeight) / 2;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Rasm chizish (opacity bilan)
        ctx.globalAlpha = opacity;
        ctx.drawImage(imageElement, offsetX, offsetY, scaledWidth, scaledHeight);
        ctx.globalAlpha = 1;
        
        // Text overlay (agar caption mavjud bo'lsa)
        if (caption && captionOpacity && captionOpacity > 0) {
          // Gradient background
          const gradient = ctx.createLinearGradient(0, canvas.height - 300, 0, canvas.height);
          gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
          gradient.addColorStop(1, 'rgba(0, 0, 0, 0.7)');
          ctx.fillStyle = gradient;
          ctx.fillRect(0, canvas.height - 300, canvas.width, 300);
          
          // Text
          ctx.globalAlpha = captionOpacity;
          ctx.font = 'bold 80px Arial, sans-serif';
          ctx.fillStyle = 'white';
          ctx.strokeStyle = 'black';
          ctx.lineWidth = 4;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          
          // Text shadow
          ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
          ctx.shadowBlur = 20;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 4;
          
          const yPosition = canvas.height - 150;
          ctx.strokeText(caption, canvas.width / 2, yPosition);
          ctx.fillText(caption, canvas.width / 2, yPosition);
          
          // Reset shadow
          ctx.shadowColor = 'transparent';
          ctx.shadowBlur = 0;
          ctx.globalAlpha = 1;
        }
      };

      let lastImageIndex = -1;
      const transitionDuration = 500; // 0.5 soniya transition
      const captionFadeDuration = 600; // 0.6 soniya caption fade
      
      const renderNextFrame = () => {
        if (frameCount >= totalFrames) {
          return; // Animatsiya tugadi
        }

        // Hozirgi vaqtni hisoblash (milliseconds)
        const currentTime = (frameCount / fps) * 1000;
        
        // Hozirgi rasmni aniqlash
        const currentImageIndex = Math.min(
          Math.floor(currentTime / imageDuration),
          imageUrls.length - 1
        );
        
        // Rasm o'zgarganda console'da ko'rsatish
        if (currentImageIndex !== lastImageIndex) {
          console.log(`Video: Rasm ${currentImageIndex + 1}/${imageUrls.length} (${Math.floor(currentTime / 1000)}s)`);
          lastImageIndex = currentImageIndex;
        }
        
        // Har bir rasm ichida zoom animatsiyasi
        const imageStartTime = currentImageIndex * imageDuration;
        const timeInCurrentImage = currentTime - imageStartTime;
        const imageProgress = timeInCurrentImage / imageDuration;
        const zoomFactor = 1 + (imageProgress * 0.08);
        
        // Transition opacity (fade in/out)
        let imageOpacity = 1;
        if (timeInCurrentImage < transitionDuration) {
          // Fade in
          imageOpacity = timeInCurrentImage / transitionDuration;
        } else if (timeInCurrentImage > imageDuration - transitionDuration) {
          // Fade out
          imageOpacity = (imageDuration - timeInCurrentImage) / transitionDuration;
        }
        
        // Caption animatsiyasi
        let captionOpacity = 0;
        const currentCaption = captions?.[currentImageIndex];
        if (currentCaption) {
          if (timeInCurrentImage < captionFadeDuration) {
            // Caption fade in
            captionOpacity = timeInCurrentImage / captionFadeDuration;
          } else if (timeInCurrentImage > imageDuration - captionFadeDuration) {
            // Caption fade out
            captionOpacity = (imageDuration - timeInCurrentImage) / captionFadeDuration;
          } else {
            // Caption to'liq ko'rinishda
            captionOpacity = 1;
          }
        }
        
        // Rasmni chizish (animatsiyalar bilan)
        drawFrame(imageElements[currentImageIndex], zoomFactor, imageOpacity, currentCaption, captionOpacity);
        
        frameCount++;
        
        // Keyingi frame uchun
        if (frameCount < totalFrames) {
          animationFrameId = requestAnimationFrame(renderNextFrame);
        }
      };
      
      // Birinchi rasmni ko'rsatish
      const firstCaption = captions?.[0];
      drawFrame(imageElements[0], 1, 1, firstCaption, 0);
      
      // Animatsiyani boshlash
      animationFrameId = requestAnimationFrame(renderNextFrame);

      canvasStream = canvas.captureStream(30);
      const audioTracks = destinationNode.stream.getAudioTracks();
      if (!audioTracks.length) {
        throw new Error("Audio oqimini yaratib bo'lmadi.");
      }

      combinedStream = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...audioTracks,
      ]);

      const mimeCandidates = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ];
      const selectedMime = mimeCandidates.find((type) => MediaRecorder.isTypeSupported(type));
      recorder = selectedMime
        ? new MediaRecorder(combinedStream, { mimeType: selectedMime })
        : new MediaRecorder(combinedStream);

      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      recorder.onerror = (event) => {
        console.error('MediaRecorder xatosi:', event);
        setDownloadError("Video yozib olishda xatolik yuz berdi.");
        if (recorder && recorder.state !== 'inactive') {
          recorder.stop();
        }
      };

      recorder.onstop = async () => {
        await cleanup();

        if (!chunks.length) {
          setDownloadError("Video faylini yaratib bo'lmadi.");
          setIsGeneratingVideo(false);
          return;
        }

        console.log(`✓ Video muvaffaqiyatli yaratildi! Hajmi: ${(chunks.reduce((acc, chunk: any) => acc + chunk.size, 0) / 1024 / 1024).toFixed(2)} MB`);

        const blob = new Blob(chunks, { type: selectedMime || recorder?.mimeType || 'video/webm' });
        const downloadUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = 'ai-reel.webm';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
        setIsGeneratingVideo(false);
      };

      if (generationContext.state === 'suspended') {
        await generationContext.resume();
      }

      recorder.start();
      generationSource.start(0);

      generationSource.onended = () => {
        if (recorder && recorder.state !== 'inactive') {
          recorder.stop();
        }
      };

      window.setTimeout(() => {
        if (recorder && recorder.state !== 'inactive') {
          recorder.stop();
        }
      }, totalDurationMs + 500);
    } catch (error) {
      console.error("Videoni yuklab olishda xato:", error);
      await cleanup();
      setIsGeneratingVideo(false);
      setDownloadError(error instanceof Error ? error.message : "Videoni yuklab bo'lmadi.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="aspect-[9/16] w-full max-w-[300px] mx-auto bg-black rounded-3xl shadow-2xl overflow-hidden relative border-4 border-slate-700">
        <img
          ref={imageRef}
          src={imageUrls[currentImageIndex]}
          alt="Generated content"
          className="w-full h-full object-cover transition-opacity duration-500"
          style={{ '--animation-duration': `${duration}s` } as React.CSSProperties}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>

        {!isReady && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <IconComponents.LoaderIcon className="w-10 h-10 text-white animate-spin" />
          </div>
        )}

        {isReady && (
          <div className="absolute inset-0 flex items-center justify-center">
            <button
              onClick={handlePlayPause}
              disabled={!isReady || isGeneratingVideo}
              className="w-20 h-20 rounded-full bg-black/40 text-white flex items-center justify-center backdrop-blur-sm transition hover:bg-black/60 focus:outline-none focus:ring-2 focus:ring-white disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label={isPlaying ? "Pauza" : "Ijro etish"}
            >
              {isPlaying ? <IconComponents.PauseIcon className="w-12 h-12" /> : <IconComponents.PlayIcon className="w-12 h-12 pl-1" />}
            </button>
          </div>
        )}

        <div className="absolute bottom-4 right-4">
          <button
            onClick={handleMuteToggle}
            disabled={isGeneratingVideo}
            className="w-10 h-10 rounded-full bg-black/40 text-white flex items-center justify-center backdrop-blur-sm transition hover:bg-black/60 focus:outline-none focus:ring-2 focus:ring-white disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label={isMuted ? "Ovozni yoqish" : "Ovozni o'chirish"}
          >
            {isMuted ? <IconComponents.MutedIcon className="w-6 h-6" /> : <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>}
          </button>
        </div>

        {isGeneratingVideo && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70 text-slate-100">
            <IconComponents.LoaderIcon className="w-10 h-10 animate-spin" />
            <span className="text-sm font-medium">Video tayyorlanmoqda...</span>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <button
          onClick={handleDownload}
          disabled={!isReady || isGeneratingVideo}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-indigo-600 text-white font-semibold shadow hover:bg-indigo-500 transition disabled:bg-indigo-800 disabled:text-slate-400 disabled:cursor-not-allowed"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          {isGeneratingVideo ? 'Yuklanmoqda...' : 'Videoni yuklab olish'}
        </button>

        {downloadError && (
          <p className="text-sm text-red-400 text-center">{downloadError}</p>
        )}
      </div>
    </div>
  );
};