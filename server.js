const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// ── Gemini setup ──────────────────────────────────────────────────────────────
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const geminiModel = genAI.getGenerativeModel({ 
    model: "gemini-1.5-flash",
    systemInstruction: "You are Shadil AI, an intelligent, helpful, and concise assistant. Explain things briefly and understandably. When users ask who you are, say you are Shadil AI. Keep responses formatted clearly with markdown."
});

// ── Gemini route ──────────────────────────────────────────────────────────────
app.post('/api/chat', async (req, res) => {
    try {
        const { query } = req.body;
        console.log("--- Gemini Request ---");
        console.log("Query:", query);

        const result = await geminiModel.generateContent(query);
        const response = await result.response;
        const text = response.text();

        console.log("Gemini Response Length:", text.length);
        res.json({ reply: text });
    } catch (error) {
        console.error("Gemini Error:", error.message);
        let errorMessage = 'Failed to communicate with Gemini';
        if (error.message && error.message.includes('429')) {
            errorMessage = 'Gemini is a bit busy right now. Please try again in a few seconds!';
        } else if (error.message && error.message.includes('404')) {
            errorMessage = 'Gemini model not found. Please check configuration.';
        }
        res.status(500).json({ error: errorMessage, details: error.message });
    }
});

// ── Pollinations AI route ─────────────────────────────────────────────────────
app.post('/api/chat/pollinations', async (req, res) => {
    try {
        const { query } = req.body;
        console.log("--- Pollinations Request ---");
        console.log("Query:", query);

        const response = await fetch('https://text.pollinations.ai/openai', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'openai',
                messages: [
                    {
                        role: 'system',
                        content: 'You are Shadil AI, an intelligent, helpful, and concise assistant. Explain things briefly and understandably. When users ask who you are, say you are Shadil AI. Keep responses formatted clearly with markdown.'
                    },
                    { role: 'user', content: query }
                ]
            })
        });

        if (!response.ok) {
            const errText = await response.text();
            console.error("Pollinations Error:", errText);
            return res.status(500).json({ error: 'Pollinations AI failed to respond', details: errText });
        }

        const data = await response.json();
        const text = data.choices?.[0]?.message?.content || 'No response from Pollinations AI';
        console.log("Pollinations Response Length:", text.length);
        res.json({ reply: text });

    } catch (error) {
        console.error("Pollinations Error:", error.message);
        res.status(500).json({ error: 'Failed to communicate with Pollinations AI', details: error.message });
    }
});

const server = app.listen(port, () => {
    console.log(`\x1b[32m%s\x1b[0m`, `🚀 Shadil AI Backend v4.0 (Core Chat Mode) running at http://localhost:${port}`);
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`\x1b[31m%s\x1b[0m`, `❌ ERROR: Port ${port} is already in use by another instance!`);
        console.error(`\x1b[33m%s\x1b[0m`, `Please run: Taskkill /F /IM node.exe   and then start the server again.`);
        process.exit(1);
    }
});
