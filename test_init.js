const { GoogleGenerativeAI } = require('@google/generative-ai');
try {
    const genAI = new GoogleGenerativeAI(undefined);
    console.log("Initialized without error");
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    console.log("Got model without error");
} catch (e) {
    console.error("Caught error:", e.message);
}
