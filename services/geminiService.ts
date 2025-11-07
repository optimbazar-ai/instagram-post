import { GoogleGenAI, Type, Modality } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateScriptAndImagePrompt(topic: string, context?: string): Promise<{ script: string; imagePrompt: string; captions: string[] }> {
  try {
    // Agar futbol mavzusi bo'lsa, real o'yinlar ma'lumotini olish
    let additionalContext = '';
    if (context) {
      additionalContext = `\n\nQO'SHIMCHA MA'LUMOT (Real data):\n${context}`;
    } else if (topic.toLowerCase().includes('futbol') || topic.toLowerCase().includes('football') || topic.toLowerCase().includes('sport')) {
      try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
        const response = await fetch(`${backendUrl}/api/football-today`);
        if (response.ok) {
          const data = await response.json();
          if (data.matches && data.matches.length > 0) {
            const matchList = data.matches.slice(0, 5).map((m: any) => 
              `${m.league}: ${m.homeTeam} vs ${m.awayTeam} (${m.time})`
            ).join('\n');
            additionalContext = `\n\nBUGUNGI REAL FUTBOL O'YINLARI:\n${matchList}\n\nBu aniq o'yinlar haqida gapirishingiz SHART!`;
          }
        }
      } catch (err) {
        console.error('Futbol ma\'lumotlarini olishda xato:', err);
      }
    }
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
MAVZU: ${topic}${additionalContext}

Bu mavzu haqida Instagram Reels uchun kontent yarating.

MUHIM: imagePrompt mavzuga TO'LIQ BOG'LIQ bo'lishi SHART!
- Agar mavzu AI/sun'iy intellekt haqida bo'lsa: FAQAT AI, robot, neural network, chip, futuristic tech rasmini tasvirlang
- Agar mavzu futbol/sport haqida bo'lsa: FAQAT futbol maydoni, o'yinchi, to'p, stadion, fans rasmini tasvirlang
- Agar mavzu texnologiya haqida bo'lsa: FAQAT gadget, smartphone, kompyuter, zamonaviy qurilma rasmini tasvirlang

${additionalContext ? 'MUHIM: Bugungi REAL o\'yinlar ma\'lumotidan foydalanib, ANIQ jamoalar va vaqtlarni aytib o\'ting!' : ''}
`,
      config: {
        systemInstruction: `Siz qisqa, 1 daqiqalik Instagram Reels uchun kontent yaratadigan ijodiy yordamchisiz.
Javobingiz uchta maydondan iborat JSON ob'ekti bo'lishi kerak:

1. "script": O'ZBEK TILIDA yozilgan, 100-150 so'zdan iborat qiziqarli va ixcham ssenariy. Ssenariy tabiiy va ravon o'qilishi kerak.

2. "imagePrompt": AI rasm generatsiya modeli uchun INGLIZ TILIDA, ANIQ va QISQA tavsif (40-60 so'z).

3. "captions": Video ekranida ko'rsatiladigan 4 ta QISQA sarlavha array ko'rinishida (har biri 3-5 so'z, INGLIZ TILIDA yoki O'ZBEK TILIDA). Har bir caption mavzuni qisqacha ifodalashi kerak.
   Misol AI uchun: ["AI Revolution", "Neural Networks", "Future Tech", "Smart Machines"]
   Misol Futbol uchun: ["Goal!", "Match Action", "Champions League", "Victory"]

IMAGEPROMT QOIDALARI:
- MAVZUGA TO'LIQO'G'RI BOG'LIQ konkret sahna tasvirlanishi SHART!
- Agar mavzu AI haqida bo'lsa: robots, AI chips, neural networks, digital brain, futuristic tech
- Agar mavzu sport/futbol haqida bo'lsa: football players, stadium, soccer ball, match action, fans
- Agar mavzu texnologiya haqida bo'lsa: gadgets, screens, modern devices, innovation
- Aniq kompozitsiya: "close-up", "wide shot", "action shot", "aerial view"
- Stil: "photorealistic", "cinematic", "professional photography", "4K quality"
- Sifat: "high quality", "detailed", "sharp focus", "professional"
- Yorug'lik: "dramatic lighting", "stadium lights", "neon glow", "natural light"

MISOLLAR:
❌ YOMON: "A beautiful scene that represents technology"
✅ YAXSHI (AI): "Close-up of futuristic AI robot face with glowing blue eyes, digital neural network patterns, dark background, cinematic lighting, high-tech atmosphere, 4K quality"
✅ YAXSHI (Futbol): "Dynamic action shot of football player kicking soccer ball in packed stadium, dramatic lighting, fans cheering, professional sports photography, motion blur effect"
✅ YAXSHI (Texnologiya): "Modern smartphone on desk with holographic display, sleek design, blue ambient lighting, futuristic workspace, professional product photography"`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            script: { type: Type.STRING },
            imagePrompt: { type: Type.STRING },
            captions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
          },
          required: ["script", "imagePrompt", "captions"],
        },
      },
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);

    if (result.script && result.imagePrompt && result.captions) {
      // Agar captions 4 tadan kam bo'lsa, to'ldirish
      while (result.captions.length < 4) {
        result.captions.push(result.captions[0] || 'Content');
      }
      // Faqat 4 ta caption qoldirish
      result.captions = result.captions.slice(0, 4);
      return result;
    } else {
      throw new Error("API'dan noto'g'ri JSON strukturasi qabul qilindi.");
    }
  } catch (error) {
    console.error("Ssenariy va tavsif yaratishda xato:", error);
    throw new Error("Gemini'dan ssenariy va tavsif yaratib bo'lmadi.");
  }
}

export async function generateImage(prompt: string, count: number = 4): Promise<string[]> {
    try {
        // Backend API orqali bir nechta AI rasm yaratamiz
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
        const response = await fetch(`${backendUrl}/api/generate-image`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ prompt, count }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || 'Rasm yaratishda xatolik');
        }

        const data = await response.json();
        
        if (!data.images || !Array.isArray(data.images) || data.images.length === 0) {
            throw new Error('Javobda rasmlar topilmadi');
        }
        
        return data.images;
    } catch (error) {
        console.error("Rasm yaratishda xato:", error);
        throw new Error(error instanceof Error ? error.message : "Rasm yaratib bo'lmadi. Iltimos, qayta urinib ko'ring.");
    }
}

export async function generateAudio(script: string): Promise<string> {
    try {
        console.log('🎤 Audio yaratish boshlandi...');
        console.log('📝 Ssenariy uzunligi:', script.length, 'belgi');
        
        // Backend API orqali audio yaratamiz
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
        const response = await fetch(`${backendUrl}/api/generate-audio`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text: script }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || 'Audio yaratishda xatolik');
        }

        const data = await response.json();
        
        if (!data.audio) {
            throw new Error('Javobda audio topilmadi');
        }
        
        const audioSizeKB = (data.audio.length * 0.75) / 1024;
        console.log(`✓ Audio yaratildi (${audioSizeKB.toFixed(1)} KB)`);
        
        return data.audio;
    } catch(error: any) {
        console.error("❌ Audio yaratishda xato:", error);
        throw new Error(`TTS modelidan audio yaratib bo'lmadi: ${error.message || 'Noma\'lum xato'}`);
    }
}