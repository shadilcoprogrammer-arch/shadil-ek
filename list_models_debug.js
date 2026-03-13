require('dotenv').config();
const https = require('https');

const apiKey = process.env.GEMINI_API_KEY;
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

https.get(url, (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
        const parsed = JSON.parse(data);
        if (parsed.models) {
            console.log("Full Model List:");
            parsed.models.forEach(m => {
                console.log(`${m.name} | Methods: ${m.supportedGenerationMethods.join(',')}`);
            });
        }
    });
});
