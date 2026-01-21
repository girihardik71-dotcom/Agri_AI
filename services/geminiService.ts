
import { GoogleGenAI, Type } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getStructuredAnalysis = async (
  input: string,
  image?: string
) => {
  const ai = getAI();
  const model = 'gemini-3-flash-preview';

  const systemInstruction = `Expert Plant Doctor. Tone: Friendly, concise.
  Task: Analyze plant/soil health.
  Output JSON format with:
  - healthRating: Healthy/Fair/Poor/Critical.
  - plantHealth: Brief summary of observations.
  - quickSolutions: Immediate advice.
  - actionSteps: Array of 3-5 specific tasks.
  - soilAnalysis: Brief soil/growth environment notes.
  - expertConsultation: Detailed answer to specific user query.`;

  const response = await ai.models.generateContent({
    model,
    contents: image 
      ? { parts: [{ text: input }, { inlineData: { mimeType: 'image/jpeg', data: image.split(',')[1] } }] }
      : { parts: [{ text: input }] },
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      thinkingConfig: { thinkingBudget: 0 },
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          healthRating: { type: Type.STRING },
          plantHealth: { type: Type.STRING },
          quickSolutions: { type: Type.STRING },
          actionSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
          soilAnalysis: { type: Type.STRING },
          expertConsultation: { type: Type.STRING }
        },
        required: ["healthRating", "plantHealth", "quickSolutions", "actionSteps", "expertConsultation"]
      }
    }
  });

  return JSON.parse(response.text || '{}');
};
