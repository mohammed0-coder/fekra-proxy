// server.js (كود الخادم الوسيط الآمن)

const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// =======================================================
// إعدادات API والموديلات (التي كانت في ملفك HTML)
// =======================================================
// المفتاح يتم سحبه بأمان من متغيرات البيئة (Vercel)
const GEMINI_API_KEY = process.env.GEMINI_API_KEY; 

const TEXT_MODEL = "gemini-2.5-flash-preview-09-2025"; 
const IMAGE_MODEL = "imagen-4.0-generate-001"; 
// رابط موقعك الأمامي على GitHub Pages (للسماح بالاتصال)
const GITHUB_PAGES_URL = "https://mohammed0-coder.github.io"; 

// =======================================================
// Middleware (CORS & JSON)
// =======================================================
// السماح بالوصول فقط لموقعك الأمامي
app.use(cors({ 
  origin: GITHUB_PAGES_URL, 
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
}));
app.use(express.json());

// =======================================================
// 1. نقطة نهاية توليد النصوص: /api/gemini-text
// =======================================================
app.post('/api/gemini-text', async (req, res) => {
    if (!GEMINI_API_KEY) return res.status(500).json({ error: "Server API Key Missing" });
    
    // البيانات القادمة من الواجهة الأمامية
    const { contents, systemInstruction, tools } = req.body;
    
    try {
        const geminiResponse = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${TEXT_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // تمرير البيانات مباشرة إلى Gemini API
                body: JSON.stringify({ 
                    contents, 
                    tools, 
                    config: { systemInstruction: systemInstruction.parts[0].text } // لاحظ تنسيق System Instruction
                })
            }
        );

        const data = await geminiResponse.json();
        res.json(data); // إرسال الرد إلى الواجهة الأمامية
        
    } catch (error) {
        console.error('Text API Call Failed:', error);
        res.status(500).json({ error: 'Communication error with AI service.' });
    }
});

// =======================================================
// 2. نقطة نهاية توليد الصور: /api/gemini-image
// =======================================================
app.post('/api/gemini-image', async (req, res) => {
    if (!GEMINI_API_KEY) return res.status(500).json({ error: "Server API Key Missing" });
    
    // البيانات القادمة من الواجهة الأمامية
    const { prompt, sampleCount } = req.body; 
    
    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${IMAGE_MODEL}:predict?key=${GEMINI_API_KEY}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    instances: [{ prompt: prompt }], 
                    parameters: { "sampleCount": sampleCount } 
                })
            }
        );

        const data = await response.json();
        res.json(data); // إرسال الرد إلى الواجهة الأمامية
        
    } catch (error) {
        console.error('Image API Call Failed:', error);
        res.status(500).json({ error: 'Image generation failed on server.' });
    }
});

app.get('/', (req, res) => {
    res.send('Fekra AI Proxy Server is running!');
});

app.listen(PORT, () => console.log(`Proxy running on port ${PORT}`));