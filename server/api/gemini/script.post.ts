import { GoogleGenerativeAI } from "@google/generative-ai";
import { generateContentWithFallback } from "~~/server/utils/gemini";

const config = useRuntimeConfig();
const genAI = new GoogleGenerativeAI(config.geminiApiKey);

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { marketingIdea } = body;

  if (!marketingIdea) {
    throw createError({
      statusCode: 400,
      statusMessage: "Marketing idea is required",
    });
  }

  const generationConfig = {
    responseMimeType: "application/json",
  };

  const prompt = `
    Role: Creative Director for a high-end video marketing agency.
    Task: Create 3 distinct video marketing concepts based on the following product/idea: "${marketingIdea}".
    
    Output Format: JSON object with a "concepts" array.
    
    Each concept must have:
    - title: A catchy title.
    - style: Visual style (e.g., Cinematic, Minimalist, Energetic).
    - scenes: Array of 3-5 scenes.
    
    Each scene must have:
    - description: Detailed visual description in English for an AI image generator (Midjourney/Flux style). Focus on lighting, composition, and subject details.
    - narration: Voiceover script in Vietnamese (Natural, engaging tone).
    - shot_type: Camera angle (e.g., Wide shot, Close-up, Drone shot).
    
    Example JSON Structure:
    {
      "concepts": [
        {
          "title": "...",
          "style": "...",
          "scenes": [
            {
              "description": "...",
              "narration": "...",
              "shot_type": "..."
            }
          ]
        }
      ]
    }
  `;

  try {
    const text = await generateContentWithFallback(
      genAI,
      "gemini-flash-latest",
      [prompt],
      generationConfig,
    );
    return JSON.parse(text);
  } catch (error: any) {
    console.error("Gemini API Error Detail:", {
      message: error.message,
      status: error.status,
      statusText: error.statusText,
    });
    throw createError({
      statusCode: 500,
      statusMessage: `Failed to generate scripts: ${error.message || "Unknown error"}`,
    });
  }
});
