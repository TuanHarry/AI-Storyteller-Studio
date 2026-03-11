<template>
  <div v-if="loading" class="text-center py-20">
    <svg
      class="animate-spin -ml-1 mr-3 h-8 w-8 text-indigo-600 mx-auto"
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
    <p class="mt-2 text-gray-500">Loading project...</p>
  </div>
  <div v-else>
    <div class="mb-6 border-b border-gray-200 pb-4">
      <div
        class="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h1 class="text-3xl font-bold text-gray-900">{{ projectName }}</h1>
          <span class="text-xs text-gray-500">ID: {{ $route.params.id }}</span>
        </div>
        <div
          class="flex space-x-2 bg-gray-100 p-1 rounded-lg self-start md:self-auto"
        >
          <button
            @click="currentPhase = 'setup'"
            :class="{
              'bg-white shadow text-indigo-600': currentPhase === 'setup',
              'text-gray-500 hover:text-gray-700': currentPhase !== 'setup',
            }"
            class="px-4 py-2 rounded-md text-sm font-medium transition-all"
          >
            1. Setup
          </button>
          <button
            @click="currentPhase = 'scripting'"
            :disabled="!hasSetup"
            :class="{
              'bg-white shadow text-indigo-600': currentPhase === 'scripting',
              'text-gray-500 hover:text-gray-700': currentPhase !== 'scripting',
              'opacity-50 cursor-not-allowed': !hasSetup,
            }"
            class="px-4 py-2 rounded-md text-sm font-medium transition-all"
          >
            2. Scripting
          </button>
          <button
            @click="currentPhase = 'creative'"
            :disabled="!hasScript"
            :class="{
              'bg-white shadow text-indigo-600': currentPhase === 'creative',
              'text-gray-500 hover:text-gray-700': currentPhase !== 'creative',
              'opacity-50 cursor-not-allowed': !hasScript,
            }"
            class="px-4 py-2 rounded-md text-sm font-medium transition-all"
          >
            3. Visualization
          </button>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-lg shadow min-h-[500px] p-6">
      <Transition name="fade" mode="out-in">
        <SetupPhase v-if="currentPhase === 'setup'" />
        <ScriptingPhase
          v-else-if="currentPhase === 'scripting'"
          @next="currentPhase = 'creative'"
        />
        <CreativeLoopPhase v-else-if="currentPhase === 'creative'" />
      </Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useDriveStore } from "~/stores/driveStore";
import { useRoute } from "vue-router";

const route = useRoute();
const driveStore = useDriveStore();
const { accessToken, initGoogleAuth } = useGoogleAuth();

const loading = ref(true);
const currentPhase = ref<"setup" | "scripting" | "creative">("setup");

const projectName = computed(
  () => driveStore.currentProjectMetadata?.name || "Untitled Project",
);

const hasSetup = computed(() => {
  const m = driveStore.currentProjectMetadata;
  return m && m.marketingIdea && (m.characterImage || m.productImage);
});

const hasScript = computed(() => {
  const m = driveStore.currentProjectMetadata;
  return m && m.script && m.script.scenes && m.script.scenes.length > 0;
});

onMounted(async () => {
  const projectId = route.params.id as string;
  await initGoogleAuth();

  if (accessToken.value) {
    try {
      await driveStore.loadProject(projectId);
      // Auto navigate to latest phase
      if (hasScript.value) currentPhase.value = "creative";
      else if (hasSetup.value) currentPhase.value = "scripting";
    } catch (e) {
      console.error("Failed to load project", e);
      alert("Failed to load project info. Check console.");
    } finally {
      loading.value = false;
    }
  } else {
    // Handle unauth
    loading.value = false;
  }

  watch(accessToken, async (newVal) => {
    if (newVal) {
      loading.value = true;
      try {
        await driveStore.loadProject(projectId);
        if (hasScript.value) currentPhase.value = "creative";
        else if (hasSetup.value) currentPhase.value = "scripting";
      } catch (e) {
        console.error("Failed to load project", e);
      } finally {
        loading.value = false;
      }
    }
  });
});
</script>
