import { GoogleGenerativeAI } from "@google/generative-ai";

const config = useRuntimeConfig();
const genAI = new GoogleGenerativeAI(config.geminiApiKey);

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { currentScene, nextScene } = body;

  if (!currentScene) {
    throw createError({
      statusCode: 400,
      statusMessage: "Current scene description is required",
    });
  }

  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `
    Role: Professional Video Editor / Cinematographer.
    Task: Write a concise, high-quality motion prompt for an AI Video Generator (like Runway Gen-2 or Luma Dream Machine).
    
    Current Scene Description: "${currentScene}"
    ${nextScene ? `Next Scene Description: "${nextScene}"` : ""}
    
    Output Requirements:
    - Describe camera movement (e.g., "Slow zoom in", "Pan right", "Drone flyover").
    - Describe subject motion (e.g., "Walking towards camera", "Smiling", "Wind blowing hair").
    - If a Next Scene is provided, describe a smooth transition or cutting action.
    - Keep it under 40 words.
    - English only.
    - Format: purely the prompt string.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return { prompt: response.text().trim() };
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to generate motion prompt",
    });
  }
});
