<template>
  <div class="space-y-6">
    <div class="border-b border-gray-200 pb-4">
      <h2 class="text-xl font-semibold leading-6 text-gray-900">
        Scripting Phase
      </h2>
      <p class="mt-2 max-w-4xl text-sm text-gray-500">
        Generate creative concepts based on your marketing idea.
      </p>
    </div>

    <!-- Context -->
    <div class="bg-gray-50 p-4 rounded-md">
      <h3 class="text-sm font-medium text-gray-700">Your Marketing Idea:</h3>
      <p class="mt-1 text-gray-900 italic">"{{ marketingIdea }}"</p>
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

    <!-- Action -->
    <div v-if="!concepts.length && !loading" class="flex justify-center py-8">
      <button
        @click="generateConcepts"
        type="button"
        class="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
      >
        <svg
          v-if="!loading"
          class="-ml-1 mr-3 h-5 w-5"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fill-rule="evenodd"
            d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.634-.734l-.358-1.075h-2.28a1 1 0 000-2h.5l.441 1.325a3.991 3.991 0 01-.732 2.766A3.99 3.99 0 018 15a3.99 3.99 0 01-3-1.353 3.99 3.99 0 01-.732-2.766l.441-1.325h.5a1 1 0 000-2h-2.28l-.358 1.075a1 1 0 01-.634.734A3.989 3.989 0 01-1 15a3.989 3.989 0 012.667-1.019 1 1 0 01.285-1.05l1.738-5.42-1.233-.616a1 1 0 01.894-1.79l1.599.8L9 4.323V3a1 1 0 011-1z"
            clip-rule="evenodd"
          />
        </svg>
        Generate Concepts
      </button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="space-y-4">
      <div class="animate-pulse flex space-x-4">
        <div class="flex-1 space-y-4 py-1">
          <div class="h-4 bg-gray-200 rounded w-3/4"></div>
          <div class="space-y-2">
            <div class="h-4 bg-gray-200 rounded"></div>
            <div class="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
      <p class="text-center text-gray-500">
        Consulting our AI Creative Director...
      </p>
    </div>

    <!-- Concepts Grid -->
    <div
      v-if="concepts.length"
      class="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:gap-8"
    >
      <div
        v-for="(concept, index) in concepts"
        :key="index"
        class="relative bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow flex flex-col"
      >
        <div class="p-6 flex-1">
          <div class="flex items-center justify-between">
            <span
              class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800"
            >
              {{ concept.style }}
            </span>
          </div>
          <h3 class="mt-4 text-lg font-medium text-gray-900">
            {{ concept.title }}
          </h3>
          <div class="mt-4 space-y-4">
            <div class="text-sm text-gray-500">
              <span class="font-medium text-gray-900">Scenes:</span>
              {{ concept.scenes?.length || 0 }}
            </div>
            <!-- Scene Preview -->
            <ul class="text-xs text-gray-500 space-y-2">
              <li
                v-for="(scene, i) in (concept.scenes || []).slice(0, 3)"
                :key="i"
                class="line-clamp-2"
              >
                {{ i + 1 }}. {{ scene.description }}
              </li>
            </ul>
          </div>
        </div>
        <div class="bg-gray-50 px-6 py-4 rounded-b-lg">
          <button
            @click="selectConcept(concept)"
            class="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Select & Continue
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useDriveStore } from "~/stores/driveStore";

interface Scene {
  description: string;
  [key: string]: any;
}

interface Concept {
  title: string;
  style: string;
  scenes?: Scene[];
  [key: string]: any;
}

const emit = defineEmits(["next"]);
const driveStore = useDriveStore();
const marketingIdea = computed(
  () => driveStore.currentProjectMetadata?.marketingIdea || "",
);

const loading = ref(false);
const concepts = ref<Concept[]>([]);
const error = ref<string | null>(null);

const generateConcepts = async () => {
  loading.value = true;
  error.value = null;
  try {
    const data = await $fetch<any>("/api/gemini/script", {
      method: "POST",
      body: { marketingIdea: marketingIdea.value },
    });

    if (data && data.concepts) {
      concepts.value = data.concepts;
    } else {
      throw new Error("Invalid response from AI service");
    }
  } catch (e: any) {
    console.error("Failed to generate concepts", e);
    error.value = e.message || "Generation failed. Please try again.";
  } finally {
    loading.value = false;
  }
};

const selectConcept = async (concept: any) => {
  if (!confirm(`Select conceptual direction: "${concept.title}"?`)) return;

  loading.value = true;
  error.value = null;

  try {
    if (!driveStore.currentProjectMetadata) {
      throw new Error("Project metadata not loaded");
    }

    // 1. Update local store
    driveStore.currentProjectMetadata.script = concept;

    // 2. Sync to Drive
    await driveStore.updateProjectMetadata();

    // 3. Move to next phase
    emit("next");
  } catch (e: any) {
    console.error("Failed to save selection", e);
    error.value = e.message || "Failed to save selection.";
  } finally {
    loading.value = false;
  }
};
</script>
