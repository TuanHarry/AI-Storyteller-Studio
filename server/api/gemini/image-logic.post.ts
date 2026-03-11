import { GoogleGenerativeAI } from "@google/generative-ai";

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const body = await readBody(event);
  const {
    characterImage, // Base64
    productImage, // Base64
    sceneDescription,
    artStyle,
    previousFrame, // Base64 (optional)
  } = body;

  if (!config.geminiApiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: "Gemini API Key is not configured",
    });
  }

  const genAI = new GoogleGenerativeAI(config.geminiApiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" }); // Use Pro for better vision capabilities

  // Prepare prompt parts
  const promptParts: any[] = [];

  promptParts.push(`
        Act as a professional storyboard artist and cinematographer.
        
        Art Style: ${artStyle}
        Scene Description: ${sceneDescription}
        
        Task: data visualization of the described scene. 
        Synthesize the Character and Product into this scene seamlessly.
        Ensure consistent character features and product details.
        
        Output: A high-quality, detailed description of the visual that could be used for image generation, 
        AND a motion prompt describing the movement in the shot.
        
        Return JSON format:
        {
            "visualDescription": "Detailed visual description...",
            "motionPrompt": "Camera movement and subject action..."
        }
    `);

  // Helper to convert base64 to GenerativePart
  const fileToGenerativePart = (base64Data: string, mimeType: string) => {
    return {
      inlineData: {
        data: base64Data.split(",")[1],
        mimeType,
      },
    };
  };

  if (characterImage) {
    promptParts.push("Reference Character:");
    promptParts.push(fileToGenerativePart(characterImage, "image/jpeg"));
  }

  if (productImage) {
    promptParts.push("Reference Product:");
    promptParts.push(fileToGenerativePart(productImage, "image/jpeg"));
  }

  if (previousFrame) {
    promptParts.push("Previous Frame (for continuity):");
    promptParts.push(fileToGenerativePart(previousFrame, "image/jpeg"));
  }

  try {
    const result = await model.generateContent(promptParts);
    const response = await result.response;
    const text = response.text();

    const cleanedText = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    return JSON.parse(cleanedText);
  } catch (error) {
    console.error("Gemini Image Logic Error:", error);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to generate image logic",
    });
  }
});
