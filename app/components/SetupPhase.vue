<template>
  <div class="space-y-8 divide-y divide-gray-200">
    <div class="space-y-8 divide-y divide-gray-200">
      <div>
        <h3 class="text-lg leading-6 font-medium text-gray-900">
          Project Setup
        </h3>
        <p class="mt-1 text-sm text-gray-500">
          Upload your assets and define your marketing idea to get started.
        </p>
      </div>

      <div class="mt-6 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
        <!-- Marketing Idea -->
        <div class="sm:col-span-6">
          <label
            for="marketing-idea"
            class="block text-sm font-medium text-gray-700"
          >
            Marketing Idea
          </label>
          <div class="mt-1">
            <textarea
              id="marketing-idea"
              name="marketing-idea"
              rows="3"
              class="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border border-gray-300 rounded-md p-2"
              v-model="marketingIdea"
              placeholder="Describe your video concept..."
              @change="saveProject"
            ></textarea>
          </div>
          <p class="mt-2 text-sm text-gray-500">
            Briefly describe the product and the story you want to tell.
          </p>
        </div>

        <!-- Character Image -->
        <div class="sm:col-span-3">
          <label class="block text-sm font-medium text-gray-700"
            >Character Image</label
          >
          <div
            class="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md relative hover:bg-gray-50 transition"
          >
            <div class="space-y-1 text-center" v-if="!characterImage">
              <svg
                class="mx-auto h-12 w-12 text-gray-400"
                stroke="currentColor"
                fill="none"
                viewBox="0 0 48 48"
                aria-hidden="true"
              >
                <path
                  d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <div class="flex text-sm text-gray-600">
                <label
                  for="character-upload"
                  class="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
                >
                  <span>Upload a file</span>
                  <input
                    id="character-upload"
                    name="character-upload"
                    type="file"
                    class="sr-only"
                    accept="image/*"
                    @change="handleImageUpload($event, 'character')"
                  />
                </label>
                <p class="pl-1">or drag and drop</p>
              </div>
              <p class="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
            </div>
            <div v-else class="relative w-full h-48">
              <img
                :src="characterImage"
                class="w-full h-full object-contain rounded-md"
              />
              <button
                @click="
                  characterImage = null;
                  saveProject();
                "
                class="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1 m-1 hover:bg-red-600"
              >
                <svg
                  class="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M6 18L18 6M6 6l12 12"
                  ></path>
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Product Image -->
        <div class="sm:col-span-3">
          <label class="block text-sm font-medium text-gray-700"
            >Product Image</label
          >
          <div
            class="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md relative hover:bg-gray-50 transition"
          >
            <div class="space-y-1 text-center" v-if="!productImage">
              <svg
                class="mx-auto h-12 w-12 text-gray-400"
                stroke="currentColor"
                fill="none"
                viewBox="0 0 48 48"
                aria-hidden="true"
              >
                <path
                  d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <div class="flex text-sm text-gray-600">
                <label
                  for="product-upload"
                  class="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
                >
                  <span>Upload a file</span>
                  <input
                    id="product-upload"
                    name="product-upload"
                    type="file"
                    class="sr-only"
                    accept="image/*"
                    @change="handleImageUpload($event, 'product')"
                  />
                </label>
                <p class="pl-1">or drag and drop</p>
              </div>
              <p class="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
            </div>
            <div v-else class="relative w-full h-48">
              <img
                :src="productImage"
                class="w-full h-full object-contain rounded-md"
              />
              <button
                @click="
                  productImage = null;
                  saveProject();
                "
                class="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1 m-1 hover:bg-red-600"
              >
                <svg
                  class="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M6 18L18 6M6 6l12 12"
                  ></path>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="pt-5">
      <div class="flex justify-end">
        <p
          v-if="saving"
          class="mr-4 text-sm text-gray-500 animate-pulse self-center"
        >
          Saving to Drive...
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useDriveStore } from "~/stores/driveStore";

const driveStore = useDriveStore();
const marketingIdea = ref("");
const characterImage = ref<string | null>(null);
const productImage = ref<string | null>(null);
const saving = ref(false);

// Initialize from store if available
const init = () => {
  if (driveStore.currentProjectMetadata) {
    marketingIdea.value = driveStore.currentProjectMetadata.marketingIdea || "";
    characterImage.value =
      driveStore.currentProjectMetadata.characterImage || null;
    productImage.value = driveStore.currentProjectMetadata.productImage || null;
  }
};

watch(() => driveStore.currentProjectMetadata, init, { deep: true });
onMounted(init);

const handleImageUpload = (event: Event, type: "character" | "product") => {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const result = e.target?.result as string;
      if (type === "character") characterImage.value = result;
      else productImage.value = result;

      // Upload to Drive immediately as file or just keep in metadata if small?
      // Requirement says "Uploading Base64 images as files to Drive".
      // So we should upload and store the ID/Link in metadata.
      // BUT for preview we need the base64.
      // Let's store base64 in metadata for MVP simplicity unless it's too huge,
      // OR store base64 in local state and upload to Drive in background, saving the Drive ID in metadata.
      // Requirement: "Uploading Base64 images as files to Drive".
      // Let's implement the upload.

      saving.value = true;
      try {
        // Upload to Drive
        const fileName = `${type}_${Date.now()}.jpg`; // simplified
        const driveFile = await driveStore.uploadImage(result, fileName);
        // We might want to store the driveFile.id in metadata, but for now user req said "Persistence: Save these to the metadata.json on Drive immediately."
        // And Phase 3 says "Multi-modal prompt (Character Base64...)".
        // So we probably want to keep the Base64 handy.
        // Storing huge Base64 in metadata.json might bloat it but for a prototype it's fastest.
        // However, "Uploading Base64 images as files to Drive" implies separate files.
        // Let's do both: Upload for persistence/backup, and keep Base64 in metadata for easy access in app?
        // Or better: Just save the Base64 in metadata for now to ensure "Persistence... immediately" works easily without complex ID referencing
        // Wait, "Uploading Base64 images as files to Drive" is a specific requirement in Phase 1.
        // So I will upload it.

        // Let's just save the project state.
        await saveProject();
      } catch (e) {
        console.error(e);
      } finally {
        saving.value = false;
      }
    };
    reader.readAsDataURL(input.files[0]);
  }
};

const saveProject = async () => {
  saving.value = true;
  try {
    const metadata = {
      ...driveStore.currentProjectMetadata,
      marketingIdea: marketingIdea.value,
      characterImage: characterImage.value,
      productImage: productImage.value,
      updatedAt: new Date().toISOString(),
    };
    await driveStore.saveMetadata(metadata);
  } finally {
    saving.value = false;
  }
};
</script>
