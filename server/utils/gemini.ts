import {
  GoogleGenerativeAI,
  Part,
  GenerationConfig,
} from "@google/generative-ai";

export async function generateContentWithFallback(
  genAI: GoogleGenerativeAI,
  primaryModelName: string,
  promptParts: (string | Part)[],
  config?: GenerationConfig,
) {
  const models = [primaryModelName, "gemini-flash-lite-latest"];
  const maxRetries = 2;
  const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

  let lastError: any = null;

  for (const modelName of models) {
    const model = genAI.getGenerativeModel({
      model: modelName,
      generationConfig: config,
    });

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        console.log(
          `[Gemini] Calling ${modelName} (Attempt ${attempt + 1})...`,
        );
        const result = await model.generateContent(promptParts);
        const response = await result.response;
        return response.text();
      } catch (error: any) {
        lastError = error;
        const status = error.status || 0;

        // Retry on 503 (Unavailable), 429 (Rate Limit), or 500 (Internal Server Error)
        const shouldRetry = status === 503 || status === 429 || status === 500;

        if (shouldRetry && attempt < maxRetries) {
          const waitTime = Math.pow(2, attempt) * 1000;
          console.warn(
            `[Gemini] ${modelName} failed (${status}). Retrying in ${waitTime}ms...`,
          );
          await delay(waitTime);
          continue;
        }

        console.error(
          `[Gemini] ${modelName} failed final attempt or non-retryable error:`,
          error.message,
        );
        break; // Move to next model if available
      }
    }
  }

  throw lastError || new Error("All Gemini models failed to generate content.");
}
