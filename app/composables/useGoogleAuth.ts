declare global {
  interface Window {
    google: any;
  }
}

export const useGoogleAuth = () => {
  const config = useRuntimeConfig();
  const accessToken = useCookie<string | null>("google_access_token", {
    default: () => null,
    maxAge: 60 * 60 * 24 * 7, // 1 week
  });
  const isInitialized = useState<boolean>(
    "google_auth_initialized",
    () => false,
  );

  const initGoogleAuth = () => {
    return new Promise<void>((resolve, reject) => {
      if (isInitialized.value) return resolve();

      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = () => {
        isInitialized.value = true;
        resolve();
      };
      script.onerror = (err) => reject(err);
      document.head.appendChild(script);
    });
  };

  const login = () => {
    return new Promise<string>((resolve, reject) => {
      if (!window.google) {
        reject(new Error("Google Identity Services not loaded"));
        return;
      }

      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: config.public.googleClientId,
        scope: "https://www.googleapis.com/auth/drive.file",
        callback: (response: any) => {
          if (response.access_token) {
            accessToken.value = response.access_token;
            resolve(response.access_token);
          } else {
            reject(new Error("Failed to obtain access token"));
          }
        },
      });

      client.requestAccessToken();
    });
  };

  return {
    accessToken,
    initGoogleAuth,
    login,
  };
};
