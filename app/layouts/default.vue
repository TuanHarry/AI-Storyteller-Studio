<template>
  <div class="min-h-screen bg-gray-50 font-sans text-gray-900">
    <nav class="bg-white border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex">
            <div class="flex-shrink-0 flex items-center">
              <NuxtLink to="/" class="text-xl font-bold text-indigo-600"
                >AI Storyteller</NuxtLink
              >
            </div>
          </div>
          <div class="flex items-center">
            <ClientOnly>
              <div v-if="!accessToken">
                <button
                  @click="handleLogin"
                  class="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition"
                >
                  Sign in with Google
                </button>
              </div>
              <div v-else class="flex items-center space-x-4">
                <div v-if="userProfile" class="flex items-center space-x-2">
                  <img
                    :src="userProfile.picture"
                    alt="User"
                    class="h-8 w-8 rounded-full"
                  />
                  <span class="text-sm font-medium text-gray-700">{{
                    userProfile.name
                  }}</span>
                </div>
                <button
                  @click="handleLogout"
                  class="text-gray-500 hover:text-gray-700 text-sm"
                >
                  Sign out
                </button>
              </div>
            </ClientOnly>
          </div>
        </div>
      </div>
    </nav>

    <main class="py-10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <slot />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useGoogleAuth } from "~/composables/useGoogleAuth";

const { accessToken, login } = useGoogleAuth();
// In a real app we'd decode the token or fetch user info. For now just auth state.
const userProfile = ref<any>(null); // Placeholder

const handleLogin = async () => {
  try {
    await login();
    // Here we would ideally fetch user profile from Google UserInfo endpoint
  } catch (e) {
    console.error("Login failed", e);
  }
};

const handleLogout = () => {
  accessToken.value = null; // Simple logout
};
</script>
