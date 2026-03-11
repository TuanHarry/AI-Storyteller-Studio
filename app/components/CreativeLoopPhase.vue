<template>
  <div class="space-y-8">
    <div class="border-b border-gray-200 pb-4">
      <h2 class="text-xl font-semibold leading-6 text-gray-900">
        Creative Loop: Storyboard & Visualization
      </h2>
      <p class="mt-2 max-w-4xl text-sm text-gray-500">
        Visualize each scene. Generate AI images consistent with your anchors,
        and get motion prompts for video generation.
      </p>
    </div>

    <!-- Error/Warning Display -->
    <div v-if="error" class="bg-red-50 p-4 rounded-md flex items-center">
      <div class="flex-shrink-0">
        <svg
          class="h-5 w-5 text-red-400"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fill-rule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
            clip-rule="evenodd"
          />
        </svg>
      </div>
      <div class="ml-3">
        <h3 class="text-sm font-medium text-red-800">{{ error }}</h3>
      </div>
    </div>

    <div v-if="!script" class="text-center py-10 text-gray-500">
      No script selected. Please go back to the Scripting phase.
    </div>

    <div v-else class="space-y-12">
      <div
        v-for="(scene, index) in script?.scenes || []"
        :key="index"
        class="relative"
      >
        <!-- Scene Card -->
        <div
          class="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden flex flex-col md:flex-row"
        >
          <!-- Scene Info (Left) -->
          <div class="p-6 md:w-1/2 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-lg font-medium text-gray-900">
                Scene {{ index + 1 }}
              </h3>
              <span
                class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
              >
                {{ scene.shot_type }}
              </span>
            </div>

            <div>
              <h4
                class="text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Visual Description
              </h4>
              <p class="mt-1 text-sm text-gray-900">{{ scene.description }}</p>
            </div>

            <div>
              <h4
                class="text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Narration (VI)
              </h4>
              <p class="mt-1 text-sm text-gray-600 italic">
                "{{ scene.narration }}"
              </p>
            </div>

            <!-- Motion Prompt Action -->
            <div class="pt-4">
              <button
                @click="generateMotionPrompt(index)"
                type="button"
                class="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <svg
                  class="-ml-0.5 mr-2 h-4 w-4 text-gray-500"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
                {{
                  motionPrompts[index]
                    ? "Copy Motion Prompt"
                    : "Generate Motion Prompt"
                }}
              </button>
              <p
                v-if="motionPrompts[index]"
                class="mt-2 text-xs text-gray-500 bg-gray-50 p-2 rounded border border-gray-100 font-mono"
              >
                {{ motionPrompts[index] }}
              </p>
            </div>
          </div>

          <!-- Image Slot (Right) -->
          <div
            class="md:w-1/2 bg-gray-50 border-t md:border-t-0 md:border-l border-gray-200 flex flex-col justify-center items-center min-h-[300px] relative"
          >
            <img
              v-if="sceneImages[index]"
              :src="sceneImages[index]"
              class="absolute inset-0 w-full h-full object-cover"
            />

            <div v-if="!sceneImages[index]" class="text-center p-6 z-10 w-full">
              <button
                @click="generateImage(index)"
                :disabled="generating[index]"
                type="button"
                class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
              >
                <svg
                  v-if="generating[index]"
                  class="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    class="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    stroke-width="4"
                  ></circle>
                  <path
                    class="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                {{
                  generating[index] ? "Generating..." : "Generate Scene Image"
                }}
              </button>
              <p class="mt-2 text-xs text-gray-500">
                Uses Character & Product anchors
              </p>
            </div>

            <!-- Regenerate Button (Overlay) -->
            <div v-if="sceneImages[index]" class="absolute top-2 right-2 z-20">
              <button
                @click="generateImage(index)"
                :disabled="generating[index]"
                class="bg-white/80 backdrop-blur-sm text-gray-700 hover:text-indigo-600 rounded-full p-2 hover:shadow-md transition"
                title="Regenerate"
              >
                <svg
                  class="h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Connector Line -->
        <div
          v-if="index < (script?.scenes?.length || 0) - 1"
          class="absolute left-1/2 -ml-0.5 w-0.5 h-12 bg-gray-200 -bottom-12 z-0 hidden md:block"
        ></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useDriveStore } from "~/stores/driveStore";

// Define types for better typing
interface Scene {
  description: string;
  narration: string;
  shot_type: string;
  imageId?: string;
  imagePrompt?: string;
  [key: string]: any;
}

interface Script {
  title: string;
  style: string;
  scenes: Scene[];
  [key: string]: any;
}

const driveStore = useDriveStore();

// Allow safe access if metadata is not fully populated yet
const script = computed<Script | undefined>(
  () => driveStore.currentProjectMetadata?.script as Script | undefined,
);
const metadata = computed(() => driveStore.currentProjectMetadata);

const generating = ref<Record<number, boolean>>({});
const sceneImages = ref<Record<number, string>>({}); // Stores Base64 for display
const motionPrompts = ref<Record<number, string>>({});
const error = ref<string | null>(null);

// Initialize images from metadata if they exist
onMounted(async () => {
  if (script.value?.scenes) {
    for (let i = 0; i < script.value.scenes.length; i++) {
      const scene = script.value.scenes[i];
      if (!scene) continue;

      // If we have an imageId, fetch it
      if (scene.imageId && !sceneImages.value[i]) {
        try {
          // Ensure we have access token before fetching
          if (!driveStore.currentProjectFolderId) continue;

          const b64 = await driveStore.fetchImageAsBase64(scene.imageId);
          sceneImages.value[i] = b64;
        } catch (e) {
          console.error(`Failed to load image for scene ${i + 1}`, e);
        }
      }
    }
  }
});

const generateImage = async (index: number) => {
  if (!script.value?.scenes?.[index]) return;
  const scene = script.value.scenes[index];

  generating.value[index] = true;
  error.value = null;

  try {
    const response = await $fetch<any>("/api/gemini/generate-image", {
      method: "POST",
      body: {
        marketingIdea: metadata.value?.marketingIdea || "Video Marketing",
        sceneDescription: scene.description,
        characterImage: metadata.value?.characterImage || null,
        productImage: metadata.value?.productImage || null,
      },
    });

    const { prompt, image, error: apiError } = response;

    // If API returned a prompt but no image (e.g. Imagen failed), let the user know
    if (!image) {
      error.value =
        apiError || "Image generation failed. Prompt generated successfully.";
      console.warn("Prompt generated:", prompt);
      // We could optionally save the prompt even if image failed
      scene.imagePrompt = prompt;
      await driveStore.updateProjectMetadata();
      return;
    }

    if (image) {
      // 1. Upload to Drive
      const fileName = `scene_${index + 1}_${Date.now()}.png`;
      // Note: uploadImage returns a Response object (Promise<Response>)
      const driveFileResponse = await driveStore.uploadImage(image, fileName);

      if (!driveFileResponse.ok) {
        throw new Error("Failed to upload image to Drive");
      }

      const fileData = await driveFileResponse.json();

      // 2. Update Metadata
      scene.imageId = fileData.id;
      scene.imagePrompt = prompt;

      // 3. Update Local Display
      sceneImages.value[index] = image;

      await driveStore.updateProjectMetadata();
    }
  } catch (e: any) {
    console.error("Failed to generate image", e);
    error.value = e.message || "Failed to generate image.";
  } finally {
    generating.value[index] = false;
  }
};

const generateMotionPrompt = async (index: number) => {
  if (!script.value?.scenes?.[index]) return;
  const scene = script.value.scenes[index];
  const nextScene = script.value.scenes[index + 1];

  try {
    const { prompt } = await $fetch<any>("/api/gemini/motion-prompt", {
      method: "POST",
      body: {
        currentScene: scene.description,
        nextScene: nextScene?.description || null,
      },
    });

    motionPrompts.value[index] = prompt;

    // Copy to clipboard
    navigator.clipboard.writeText(prompt);
    // Toast notification could go here
  } catch (e) {
    console.error("Failed to generate motion prompt", e);
    error.value = "Failed to generate motion prompt.";
  }
};
</script>
