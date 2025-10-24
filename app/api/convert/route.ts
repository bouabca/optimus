import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(request: Request) {
  try {
    const { n8nScript, credentials } = await request.json();

    if (!n8nScript) {
      return Response.json({ error: "n8n script is required" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    
    // Debug: Check if API key exists
    console.log("API Key exists:", !!apiKey);
    console.log("API Key length:", apiKey?.length);
    
    if (!apiKey) {
      return Response.json({ error: "API key missing from environment" }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

    const prompt = `Convert this n8n workflow to production-ready FastAPI Python code with proper error handling, type hints, and best practices.

n8n Workflow:
${n8nScript}

Credentials: ${JSON.stringify(credentials || {})}

Return ONLY the Python code, no markdown or explanations.`;

    const result = await model.generateContent(prompt);
    const pythonCode = result.response.text().replace(/```python\n?/g, '').replace(/```\n?/g, '').trim();

    return Response.json({ pythonCode });

  } catch (error) {
    console.error("Full error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ 
      error: "Conversion failed", 
      details: errorMessage 
    }, { status: 500 });
  }
}