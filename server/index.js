import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Bugungi yangiliklar endpoint
app.get('/api/news', async (req, res) => {
  try {
    const NEWS_API_KEY = process.env.NEWS_API_KEY;
    
    if (!NEWS_API_KEY) {
      // Agar API key bo'lmasa, demo yangiliklar qaytaramiz
      console.log('NEWS_API_KEY topilmadi, demo yangiliklar qaytarilmoqda...');
      return res.json({
        articles: [
          {
            title: "AI Breakthrough: New Neural Network Achieves Human-Level Performance",
            description: "Artificial intelligence researchers have developed a groundbreaking neural network that matches human performance in complex reasoning tasks.",
            url: "https://example.com",
            urlToImage: "https://picsum.photos/400/300?random=1",
            publishedAt: new Date().toISOString(),
            category: "technology"
          },
          {
            title: "Champions League: Record-Breaking Goal Stuns Football World",
            description: "An incredible 40-yard strike in the Champions League semifinal has football fans around the globe talking about the goal of the season.",
            url: "https://example.com",
            urlToImage: "https://picsum.photos/400/300?random=2",
            publishedAt: new Date().toISOString(),
            category: "sports"
          },
          {
            title: "Tech Giants Unveil Revolutionary Quantum Computing Chip",
            description: "Major technology companies announce breakthrough in quantum computing that could revolutionize data processing and encryption.",
            url: "https://example.com",
            urlToImage: "https://picsum.photos/400/300?random=3",
            publishedAt: new Date().toISOString(),
            category: "technology"
          },
          {
            title: "World Cup Qualifiers: Underdog Team Secures Historic Victory",
            description: "In a stunning upset, the underdog national team defeated the favorites 3-1 in World Cup qualifying action.",
            url: "https://example.com",
            urlToImage: "https://picsum.photos/400/300?random=4",
            publishedAt: new Date().toISOString(),
            category: "sports"
          }
        ]
      });
    }

    // NewsAPI.org dan turli kategoriyalardan yangiliklar
    console.log('Turli kategoriyalardan yangiliklar so\'ralmoqda...');
    
    const categories = ['technology', 'sports', 'science'];
    const allArticles = [];
    
    // Har bir kategoriyadan yangiliklar olish
    for (const category of categories) {
      try {
        const newsUrl = `https://newsapi.org/v2/top-headlines?category=${category}&language=en&pageSize=5&apiKey=${NEWS_API_KEY}`;
        const response = await fetch(newsUrl);
        
        if (response.ok) {
          const data = await response.json();
          if (data.status === 'ok' && data.articles) {
            // Kategoriya qo'shish
            const articlesWithCategory = data.articles.map(article => ({
              ...article,
              category: category
            }));
            allArticles.push(...articlesWithCategory);
          }
        }
      } catch (err) {
        console.error(`${category} kategoriyasidan xato:`, err.message);
      }
    }
    
    // Qo'shimcha: AI va futbol bo'yicha maxsus qidiruv
    try {
      const searchQueries = ['artificial intelligence', 'football'];
      
      for (const query of searchQueries) {
        const searchUrl = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&language=en&sortBy=publishedAt&pageSize=3&apiKey=${NEWS_API_KEY}`;
        const response = await fetch(searchUrl);
        
        if (response.ok) {
          const data = await response.json();
          if (data.status === 'ok' && data.articles) {
            const articlesWithQuery = data.articles.map(article => ({
              ...article,
              searchQuery: query
            }));
            allArticles.push(...articlesWithQuery);
          }
        }
      }
    } catch (err) {
      console.error('Qidiruv xatosi:', err.message);
    }
    
    // Takrorlanuvchilarni olib tashlash (title bo'yicha)
    const uniqueArticles = [];
    const seenTitles = new Set();
    
    for (const article of allArticles) {
      if (!seenTitles.has(article.title)) {
        seenTitles.add(article.title);
        uniqueArticles.push(article);
      }
    }
    
    if (uniqueArticles.length > 0) {
      // Yangilarni birinchi qo'yish (publishedAt bo'yicha)
      uniqueArticles.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
      console.log(`✓ ${uniqueArticles.length} ta yangilik topildi (technology, sports, AI, football)`);
      res.json({ articles: uniqueArticles });
    } else {
      throw new Error('Yangiliklar topilmadi');
    }
    
  } catch (error) {
    console.error('Yangiliklar olishda xato:', error);
    
    // Xatolik bo'lsa, demo yangiliklar qaytaramiz
    res.json({
      articles: [
        {
          title: "AI Breakthrough: New Neural Network Achieves Human-Level Performance",
          description: "Artificial intelligence researchers have developed a groundbreaking neural network that matches human performance in complex reasoning tasks.",
          url: "https://example.com",
          urlToImage: "https://picsum.photos/400/300?random=1",
          publishedAt: new Date().toISOString(),
          category: "technology"
        },
        {
          title: "Champions League: Record-Breaking Goal Stuns Football World",
          description: "An incredible 40-yard strike in the Champions League semifinal has football fans around the globe talking about the goal of the season.",
          url: "https://example.com",
          urlToImage: "https://picsum.photos/400/300?random=2",
          publishedAt: new Date().toISOString(),
          category: "sports"
        }
      ]
    });
  }
});

// AI rasm generatsiya endpoint (Pollinations.ai)
// Bir promptdan 3-4 ta turli rasm yaratadi
app.post('/api/generate-image', async (req, res) => {
  try {
    const { prompt, count = 4 } = req.body; // Default 4 ta rasm
    
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt talab qilinadi' });
    }

    console.log(`${count} ta AI rasm yaratish boshlanmoqda...`);
    console.log('Original prompt:', prompt);

    // Prompt'ni tozalash va optimallash
    let cleanPrompt = prompt
      .trim()
      .replace(/\s+/g, ' ')  // Ko'p bo'sh joylarni bitta bo'sh joyga
      .replace(/[""]/g, '"')  // Turli qo'shtirnoqlarni standartga
      .replace(/['']/g, "'"); // Turli apostroflarni standartga
    
    // Mavzuga oid kalit so'zlarni kuchaytirish
    const lowerPrompt = cleanPrompt.toLowerCase();
    let enhancedPrompt = cleanPrompt;
    
    if (lowerPrompt.includes('ai') || lowerPrompt.includes('artificial intelligence') || lowerPrompt.includes('robot') || lowerPrompt.includes('neural')) {
      // AI mavzusi - AI elementlarni kuchaytirish
      if (!lowerPrompt.includes('robot') && !lowerPrompt.includes('ai chip')) {
        enhancedPrompt = cleanPrompt + ', AI technology, futuristic robot, digital neural network visualization';
      }
      console.log('🤖 AI mavzusi aniqlandi - AI elementlar qo\'shildi');
    } else if (lowerPrompt.includes('football') || lowerPrompt.includes('soccer') || lowerPrompt.includes('stadium') || lowerPrompt.includes('player') || lowerPrompt.includes('sport')) {
      // Futbol/sport mavzusi - sport elementlarni kuchaytirish
      if (!lowerPrompt.includes('stadium') && !lowerPrompt.includes('player')) {
        enhancedPrompt = cleanPrompt + ', football stadium, soccer players in action, sports arena atmosphere';
      }
      console.log('⚽ Futbol/sport mavzusi aniqlandi - sport elementlar qo\'shildi');
    }
    
    cleanPrompt = enhancedPrompt;
    
    // Agar prompt juda uzun bo'lsa, qisqartirish (AI modellar uchun optimal)
    if (cleanPrompt.length > 250) {
      cleanPrompt = cleanPrompt.substring(0, 250).trim();
      console.log('Prompt qisqartirildi (250 belgi)');
    }
    
    console.log('Enhanced prompt:', cleanPrompt);

    const width = 1080;
    const height = 1920; // Instagram Reels 9:16 format
    
    // Imagen 4 yoki Pollinations.ai orqali rasm yaratish
    const USE_IMAGEN = process.env.USE_IMAGEN === 'true' && process.env.GOOGLE_CLOUD_PROJECT_ID;
    const imagePromises = [];
    
    if (USE_IMAGEN) {
      // Imagen 4.0 (Google Vertex AI) - Eng yangi va yuqori sifatli
      console.log('Imagen 4.0 ishlatilmoqda (Google Cloud)...');
      
      const { GoogleAuth } = await import('google-auth-library');
      const auth = new GoogleAuth({
        scopes: 'https://www.googleapis.com/auth/cloud-platform'
      });
      const authClient = await auth.getClient();
      const projectId = process.env.GOOGLE_CLOUD_PROJECT_ID;
      const location = 'us-central1';
      
      for (let i = 0; i < count; i++) {
        const seed = Date.now() + i;
        // imagen-4.0-generate-001 - Eng yangi Imagen 4 model
        const imagenUrl = `https://${location}-aiplatform.googleapis.com/v1/projects/${projectId}/locations/${location}/publishers/google/models/imagen-4.0-generate-001:predict`;
        
        console.log(`Imagen 4.0 rasm ${i + 1} yaratilmoqda...`);
        
        const promise = authClient.request({
          url: imagenUrl,
          method: 'POST',
          data: {
            instances: [{ prompt: cleanPrompt }],
            parameters: {
              sampleCount: 1,
              aspectRatio: '9:16',
              negativePrompt: 'blurry, low quality, distorted, ugly, text, watermark, signature',
              seed: seed,
              addWatermark: false,
              safetyFilterLevel: 'block_some',
              personGeneration: 'allow_adult'
            }
          }
        }).then(response => {
          const imageB64 = response.data.predictions[0].bytesBase64Encoded;
          console.log(`✓ Imagen 4.0 rasm ${i + 1} yaratildi`);
          return imageB64;
        }).catch(err => {
          console.error(`❌ Imagen 4.0 rasm ${i + 1} xatosi:`, err.message);
          throw err;
        });
        
        imagePromises.push(promise);
      }
    } else {
      // Pollinations.ai - Bepul AI rasm generatsiya
      console.log('Pollinations.ai ishlatilmoqda...');
      console.log('Rasm yaratish prompti:', cleanPrompt);
      
      for (let i = 0; i < count; i++) {
        const seed = Date.now() + i * 1000; // Har xil seed
        
        // Pollinations.ai - turli modellar bilan
        const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(cleanPrompt)}?width=${width}&height=${height}&seed=${seed}&nologo=true&model=flux`;
        
        console.log(`Rasm ${i + 1} yaratilmoqda (seed: ${seed})...`);
        
        const promise = fetch(pollinationsUrl, {
          method: 'GET',
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          },
          timeout: 60000 // 60 soniya timeout
        }).then(async (response) => {
          if (!response.ok) {
            console.error(`Pollinations.ai xatosi ${i + 1}: Status ${response.status}`);
            throw new Error(`Pollinations.ai xatosi: ${response.status}`);
          }
          
          const contentType = response.headers.get('content-type');
          console.log(`✓ Rasm ${i + 1} yaratildi (${contentType})`);
          
          const arrayBuffer = await response.arrayBuffer();
          const base64 = Buffer.from(arrayBuffer).toString('base64');
          
          // Rasm hajmini tekshirish
          const sizeKB = (base64.length * 0.75) / 1024;
          console.log(`  Rasm hajmi: ${sizeKB.toFixed(1)} KB`);
          
          // Agar rasm juda kichik bo'lsa (placeholder bo'lishi mumkin)
          if (sizeKB < 10) {
            console.warn(`⚠️ Rasm ${i + 1} juda kichik (${sizeKB.toFixed(1)} KB) - AI generatsiya ishlamagan bo'lishi mumkin`);
          }
          
          return base64;
        }).catch(async (err) => {
          console.error(`Rasm ${i + 1} yaratishda xato:`, err.message);
          
          // Muqobil: Pollinations turli URL format
          const altUrl = `https://pollinations.ai/p/${encodeURIComponent(cleanPrompt)}?width=${width}&height=${height}&seed=${seed}&nologo=1`;
          console.log(`Muqobil URL sinab ko'rilmoqda: ${i + 1}`);
          
          try {
            const altResponse = await fetch(altUrl, {
              headers: { 'User-Agent': 'Mozilla/5.0' },
              timeout: 30000
            });
            
            if (altResponse.ok) {
              const arrayBuffer = await altResponse.arrayBuffer();
              const base64 = Buffer.from(arrayBuffer).toString('base64');
              console.log(`✓ Muqobil URL orqali rasm ${i + 1} yaratildi`);
              return base64;
            }
          } catch (altErr) {
            console.error(`Muqobil URL ham ishlamadi: ${i + 1}`);
          }
          
          throw err;
        });
        
        imagePromises.push(promise);
      }
    }
    
    console.log(`${count} ta rasm parallel yaratilmoqda...`);
    
    // Barcha rasmlarni parallel yaratamiz
    const imagesB64 = await Promise.all(imagePromises);
    
    console.log(`✓ ${imagesB64.length} ta AI rasm muvaffaqiyatli yaratildi!`);
    res.json({ images: imagesB64 });

  } catch (error) {
    console.error('❌ AI rasm generatsiya xatosi:', error);
    console.error('Xato tafsiloti:', {
      message: error.message,
      stack: error.stack?.split('\n').slice(0, 3).join('\n')
    });
    
    // MUHIM: Faqat jiddiy xatoda placeholder ishlatamiz
    console.log('⚠️ AI rasm yaratish muvaffaqiyatsiz bo\'ldi!');
    console.log('⚠️ PLACEHOLDER rasmlar ISHLATILMAYDI - xato qaytariladi');
    
    return res.status(500).json({ 
      error: 'AI rasm yaratib bo\'lmadi. Iltimos qayta urinib ko\'ring.', 
      message: error.message,
      details: 'Pollinations.ai xizmati hozir ishlamayapti yoki prompt juda murakkab.'
    });
  }
});

// Test endpoint - Pollinations.ai test qilish
app.get('/api/test-image', async (req, res) => {
  try {
    console.log('🧪 Test: Pollinations.ai tekshirilmoqda...');
    
    const testPrompt = 'beautiful sunset over mountains, realistic, 4k';
    const width = 1080;
    const height = 1920;
    const seed = Date.now();
    
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(testPrompt)}?width=${width}&height=${height}&seed=${seed}&nologo=true&model=flux`;
    
    console.log('Test URL:', url);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));
    
    if (!response.ok) {
      return res.status(500).json({ 
        error: 'Pollinations.ai ishlamayapti',
        status: response.status,
        statusText: response.statusText
      });
    }
    
    const arrayBuffer = await response.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    const sizeKB = (base64.length * 0.75) / 1024;
    
    console.log(`✓ Test rasm yaratildi: ${sizeKB.toFixed(1)} KB`);
    
    res.json({
      success: true,
      imageSize: `${sizeKB.toFixed(1)} KB`,
      message: 'Pollinations.ai ishlayapti! ✅'
    });
    
  } catch (error) {
    console.error('❌ Test xato:', error.message);
    res.status(500).json({ 
      error: error.message,
      message: 'Pollinations.ai ishlamayapti yoki internet ulanishi yo\'q'
    });
  }
});

// Bugungi futbol o'yinlarini olish
app.get('/api/football-today', async (req, res) => {
  try {
    console.log('⚽ Bugungi futbol o\'yinlari so\'ralmoqda...');
    
    // TheSportsDB API (bepul, lekin cheklangan)
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    
    // Fallback: Agar API key bo'lmasa, demo data
    const FOOTBALL_API_KEY = process.env.FOOTBALL_API_KEY;
    
    if (!FOOTBALL_API_KEY) {
      console.log('FOOTBALL_API_KEY yo\'q, demo o\'yinlar qaytarilmoqda...');
      return res.json({
        matches: [
          {
            league: 'Premier League',
            homeTeam: 'Manchester United',
            awayTeam: 'Liverpool',
            time: '15:00',
            venue: 'Old Trafford'
          },
          {
            league: 'La Liga',
            homeTeam: 'Real Madrid',
            awayTeam: 'Barcelona',
            time: '18:30',
            venue: 'Santiago Bernabéu'
          },
          {
            league: 'Champions League',
            homeTeam: 'Bayern Munich',
            awayTeam: 'PSG',
            time: '20:00',
            venue: 'Allianz Arena'
          }
        ]
      });
    }
    
    // API-Football (RapidAPI) - Real data
    const apiUrl = 'https://api-football-v1.p.rapidapi.com/v3/fixtures';
    const params = new URLSearchParams({
      date: today,
      timezone: 'Asia/Tashkent'
    });
    
    const response = await fetch(`${apiUrl}?${params}`, {
      method: 'GET',
      headers: {
        'X-RapidAPI-Key': FOOTBALL_API_KEY,
        'X-RapidAPI-Host': 'api-football-v1.p.rapidapi.com'
      }
    });
    
    if (!response.ok) {
      throw new Error(`Football API xatosi: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Muhim ligalarni filter qilish
    const topLeagues = ['Premier League', 'La Liga', 'Serie A', 'Bundesliga', 'Champions League', 'UEFA Europa League'];
    
    const matches = data.response
      .filter(fixture => {
        const leagueName = fixture.league.name;
        return topLeagues.some(league => leagueName.includes(league));
      })
      .slice(0, 10) // Faqat 10 ta o'yin
      .map(fixture => ({
        league: fixture.league.name,
        homeTeam: fixture.teams.home.name,
        awayTeam: fixture.teams.away.name,
        time: new Date(fixture.fixture.date).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
        venue: fixture.fixture.venue.name || 'TBA',
        status: fixture.fixture.status.short
      }));
    
    console.log(`✓ ${matches.length} ta bugungi o\'yin topildi`);
    res.json({ matches });
    
  } catch (error) {
    console.error('❌ Futbol o\'yinlari xatosi:', error);
    
    // Fallback demo data
    res.json({
      matches: [
        {
          league: 'Premier League',
          homeTeam: 'Manchester City',
          awayTeam: 'Arsenal',
          time: '16:00',
          venue: 'Etihad Stadium'
        },
        {
          league: 'La Liga',
          homeTeam: 'Atletico Madrid',
          awayTeam: 'Sevilla',
          time: '19:00',
          venue: 'Wanda Metropolitano'
        }
      ]
    });
  }
});

// Audio generatsiya endpoint (Gemini TTS)
app.post('/api/generate-audio', async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text) {
      console.error('❌ Text parametri yo\'q');
      return res.status(400).json({ error: 'Text majburiy' });
    }
    
    console.log('🎤 Audio yaratish boshlandi...');
    console.log('📝 Text uzunligi:', text.length, 'belgi');
    console.log('📝 Text mazmuni:', text.substring(0, 100) + '...');
    
    // Gemini TTS API ishlatish
    console.log('Gemini TTS (gemini-2.5-flash-preview-tts) ishlatilmoqda...');
    
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.API_KEY;
    
    if (!GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY yoki API_KEY .env faylida topilmadi');
    }
    
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${GEMINI_API_KEY}`;
    
    const payload = {
      contents: [{
        parts: [{ text: text }]
      }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }
          }
        }
      }
    };
    
    console.log('Gemini API ga so\'rov yuborilmoqda...');
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || `Gemini API xatosi: ${response.status}`);
    }
    
    const result = await response.json();
    console.log('✓ Gemini API javob berdi');
    
    // Audio data'ni olish
    const part = result?.candidates?.[0]?.content?.parts?.[0];
    const audioData = part?.inlineData?.data;
    const mimeType = part?.inlineData?.mimeType;
    
    if (!audioData) {
      console.error('❌ Audio data topilmadi. Response:', JSON.stringify(result).substring(0, 500));
      throw new Error('Gemini\'dan audio data olinmadi');
    }
    
    console.log(`✓ Audio data olindi:`);
    console.log(`  - MIME type: ${mimeType}`);
    console.log(`  - Base64 uzunligi: ${audioData.length}`);
    
    // PCM'ni WAV'ga o'tkazish
    const rateMatch = mimeType?.match(/rate=(\d+)/);
    const sampleRate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;
    
    console.log(`  - Sample rate: ${sampleRate} Hz`);
    
    // Base64'dan ArrayBuffer'ga
    const pcmBuffer = Buffer.from(audioData, 'base64');
    const pcm16 = new Int16Array(pcmBuffer.buffer, pcmBuffer.byteOffset, pcmBuffer.length / 2);
    
    // WAV header yaratish
    const wavBuffer = pcmToWav(pcm16, sampleRate, 1);
    const wavBase64 = wavBuffer.toString('base64');
    
    const sizeKB = (wavBase64.length * 0.75) / 1024;
    console.log(`✓ Audio yaratildi (WAV format):`);
    console.log(`  - Fayl hajmi: ${sizeKB.toFixed(1)} KB`);
    
    res.json({ audio: wavBase64 });
    
  } catch (error) {
    console.error('❌ Audio generatsiya xatosi:');
    console.error('   Xato:', error.message);
    console.error('   Stack:', error.stack?.split('\n').slice(0, 3).join('\n'));
    
    res.status(500).json({ 
      error: 'Audio yaratib bo\'lmadi',
      message: error.message,
      details: 'Gemini TTS API ishlamayapti. API key va internet ulanishini tekshiring.'
    });
  }
});

// PCM'ni WAV formatiga o'tkazish
function pcmToWav(pcmData, sampleRate, numChannels) {
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = pcmData.length * bytesPerSample;
  const buffer = Buffer.alloc(44 + dataSize);
  
  // WAV header
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  
  // PCM data
  for (let i = 0; i < pcmData.length; i++) {
    buffer.writeInt16LE(pcmData[i], 44 + i * 2);
  }
  
  return buffer;
}

app.listen(PORT, () => {
  console.log(`Backend server ${PORT} portda ishlamoqda`);
  console.log(`API: http://localhost:${PORT}/api`);
});
