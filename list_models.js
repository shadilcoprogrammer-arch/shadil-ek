require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function listModels() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // The listModels method might not be in the top-level SDK directly in all versions, 
        // but we can try to find where it is or just use a known good one.
        // Actually, we can just try to call a simple probe.
        console.log("Testing with gemini-1.5-flash...");
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent("test");
        console.log("Success with gemini-1.5-flash!");
    } catch (error) {
        console.log("Error with gemini-1.5-flash:", error.message);
        if (error.response) {
            console.log("Status:", error.status);
        }
    }

    try {
        console.log("Testing with gemini-pro...");
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent("test");
        console.log("Success with gemini-pro!");
    } catch (error) {
        console.log("Error with gemini-pro:", error.message);
    }
}

listModels();
