// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2024-04-03",
  devtools: { enabled: true },
  modules: ["@nuxtjs/tailwindcss", "@pinia/nuxt"],
  css: ["~/assets/css/main.css"],
  future: {
    compatibilityVersion: 4,
  },
  runtimeConfig: {
    // Private keys (server-side)
    geminiApiKey: process.env.GEMINI_API_KEY,
    // Public keys (client-side)
    public: {
      googleClientId: process.env.GOOGLE_CLIENT_ID,
    },
  },
});
