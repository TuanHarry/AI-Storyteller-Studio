import { GoogleGenerativeAI, Part } from "@google/generative-ai";
import { generateContentWithFallback } from "~~/server/utils/gemini";

const config = useRuntimeConfig();
const genAI = new GoogleGenerativeAI(config.geminiApiKey);

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { marketingIdea, sceneDescription, characterImage, productImage } =
    body;

  if (!sceneDescription) {
    throw createError({
      statusCode: 400,
      statusMessage: "Scene description is required",
    });
  }

  // Step 1: Analyze anchors and create a consistent prompt using Gemini Flash with Fallback
  const promptParts: (string | Part)[] = [
    `Role: Expert AI Image Prompter.
    Task: Create a highly detailed image generation prompt for a scene.
    
    Context:
    - Marketing Idea: "${marketingIdea}"
    - Scene Description: "${sceneDescription}"
    `,
  ];

  if (characterImage) {
    try {
      const base64Data = characterImage.includes("base64,")
        ? characterImage.split(",")[1]
        : characterImage;
      promptParts.push({
        inlineData: {
          data: base64Data,
          mimeType: "image/jpeg",
        },
      });
      promptParts.push(
        "Start by analyzing this Character image. Describe their key visual features (hair, clothes, style) so they can be recreated consistently.",
      );
    } catch (e) {
      console.error("Invalid character image format", e);
    }
  }

  if (productImage) {
    try {
      const base64Data = productImage.includes("base64,")
        ? productImage.split(",")[1]
        : productImage;
      promptParts.push({
        inlineData: {
          data: base64Data,
          mimeType: "image/jpeg",
        },
      });
      promptParts.push(
        "Analyze this Product image. Describe it in detail so it appears correctly in the scene.",
      );
    } catch (e) {
      console.error("Invalid product image format", e);
    }
  }

  promptParts.push(`
    Final Output: Write a SINGLE, cohesive image generation prompt (in English) that depicts the Scene Description, incorporating the visual details of the Character (if present) and Product (if present).
    The prompt should be photorealistic, cinematic lighting, 8k resolution.
    Do NOT include any conversational text. Return ONLY the prompt string.
  `);

  try {
    const finalPrompt = await generateContentWithFallback(
      genAI,
      "gemini-flash-latest",
      promptParts,
    );

    console.log("Generated Prompt:", finalPrompt);

    // Step 2: Generate Image using Imagen 4
    const imagenUrl = `https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-001:predict?key=${config.geminiApiKey}`;

    const imagenResponse = await fetch(imagenUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        instances: [{ prompt: finalPrompt }],
        parameters: {
          sampleCount: 1,
          aspectRatio: "16:9",
        },
      }),
    });

    if (!imagenResponse.ok) {
      const err = await imagenResponse.json();
      console.warn("Imagen generation failed. Returning prompt only.", err);
      return {
        prompt: finalPrompt,
        image: null,
        error: `Image generation failed: ${err.error?.message || "Unknown error"}. Prompt generated successfully.`,
      };
    }

    const imagenData = await imagenResponse.json();
    const generatedBase64 = imagenData.predictions?.[0]?.bytesBase64Encoded;
    const mimeType = imagenData.predictions?.[0]?.mimeType || "image/png";

    if (!generatedBase64) {
      return {
        prompt: finalPrompt,
        image: null,
        error: "No image data returned from provider.",
      };
    }

    return {
      prompt: finalPrompt,
      image: `data:${mimeType};base64,${generatedBase64}`,
    };
  } catch (error: any) {
    console.error("Gemini/Imagen API Error Detail:", {
      message: error.message,
      status: error.status,
      statusText: error.statusText,
    });
    throw createError({
      statusCode: 500,
      statusMessage: `Failed to generate image: ${error.message || "Unknown error"}`,
    });
  }
});
