import { GoogleGenerativeAI } from "@google/generative-ai";
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("GEMINI_API_KEY not found in environment");
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);

async function test() {
  const model = genAI.getGenerativeModel({
    model: "gemini-flash-latest",
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const marketingIdea = "A luxury watch for adventurers";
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
    console.log("Generating content with gemini-flash-latest...");
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    console.log("Response text:", text);
    console.log("Parsed JSON:", JSON.stringify(JSON.parse(text), null, 2));
  } catch (error) {
    console.error("Gemini API Error:", error);
  }
}

test();
