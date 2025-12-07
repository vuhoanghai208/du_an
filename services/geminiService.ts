import { GoogleGenAI } from "@google/genai";

// Initialize Gemini API client
// Note: In a real environment, ensure process.env.API_KEY is set.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateTrafficSafetyResponse = async (
  userMessage: string,
  history: { role: string; parts: { text: string }[] }[]
): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    
    // Convert simplified history to Gemini format if needed, 
    // but here we will just use a fresh chat session for simplicity or stateless calls
    // depending on the architecture. We'll use a stateless generateContent with system instruction.

    const systemInstruction = `
      You are a Global Traffic Safety Expert and Consultant.
      Your goal is to educate users on road safety, traffic laws, and accident prevention.
      You are helpful, empathetic (regarding accidents), and data-driven.
      Keep answers concise and actionable.
      If asked about the map or mind map, explain that the map shows simulated real-time global accident data based on WHO statistics, and the mind map is a tool for brainstorming safety strategies.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: [
        ...history.map(h => ({
          role: h.role,
          parts: h.parts
        })),
        {
          role: 'user',
          parts: [{ text: userMessage }]
        }
      ],
      config: {
        systemInstruction: systemInstruction,
      }
    });

    return response.text || "I apologize, I couldn't generate a safety recommendation at this moment.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I am currently having trouble connecting to the traffic safety database. Please check your API key configuration.";
  }
};