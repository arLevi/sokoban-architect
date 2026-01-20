
import { GoogleGenAI, Type } from "@google/genai";

export async function generateSokobanLevel(prompt: string, rows: number, cols: number) {
  const apiKey = process.env.API_KEY;
  
  // Prevent initialization error if API key is missing
  if (!apiKey) {
    console.error("Gemini API key is not configured.");
    return null;
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a valid Sokoban level of size ${rows}x${cols}. 
      Prompt: ${prompt}.
      Use these characters:
      # = Wall
      . = Floor
      x = Target/Goal
      o = Box
      O = Box on target
      p = Player
      (space) = Space/void
      Ensure the level is enclosed by walls and has an equal number of boxes and targets.
      Return a 2D array of characters.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            grid: {
              type: Type.ARRAY,
              items: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            }
          },
          required: ["grid"]
        }
      }
    });

    const data = JSON.parse(response.text);
    return data.grid as string[][];
  } catch (e) {
    console.error("Failed to generate or parse AI response", e);
    return null;
  }
}
