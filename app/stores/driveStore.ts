import { defineStore } from "pinia";

export const useDriveStore = defineStore("drive", () => {
  const { accessToken } = useGoogleAuth();
  const rootFolderName = "AI Storyteller Studio";
  const rootFolderId = ref<string | null>(null);
  const currentProjectFolderId = ref<string | null>(null);
  const currentProjectMetadata = ref<any>(null);

  // Helper to make authenticated requests to Drive API
  async function driveRequest(endpoint: string, options: RequestInit = {}) {
    if (!accessToken.value) throw new Error("Not authenticated");

    const headers = {
      Authorization: `Bearer ${accessToken.value}`,
      "Content-Type": "application/json",
      ...options.headers,
    };

    const response = await fetch(
      `https://www.googleapis.com/drive/v3/${endpoint}`,
      {
        ...options,
        headers,
      },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || "Drive API Error");
    }

    return response.json();
  }

  async function findOrCreateRootFolder() {
    // 1. Search for folder
    const query = `mimeType='application/vnd.google-apps.folder' and name='${rootFolderName}' and trashed=false`;
    const searchResult = await driveRequest(
      `files?q=${encodeURIComponent(query)}`,
    );

    if (searchResult.files && searchResult.files.length > 0) {
      rootFolderId.value = searchResult.files[0].id;
    } else {
      // 2. Create folder if not found
      const createResult = await driveRequest("files", {
        method: "POST",
        body: JSON.stringify({
          name: rootFolderName,
          mimeType: "application/vnd.google-apps.folder",
        }),
      });
      rootFolderId.value = createResult.id;
    }
  }

  async function createProject(projectName: string) {
    if (!rootFolderId.value) await findOrCreateRootFolder();

    // Create project subfolder
    const folderMetadata = {
      name: projectName,
      mimeType: "application/vnd.google-apps.folder",
      parents: [rootFolderId.value],
    };

    const folder = await driveRequest("files", {
      method: "POST",
      body: JSON.stringify(folderMetadata),
    });

    currentProjectFolderId.value = folder.id;

    // Initialize metadata.json
    const metadata = {
      name: projectName,
      createdAt: new Date().toISOString(),
      marketingIdea: "",
      characters: [],
      products: [],
      script: [],
      scenes: [],
    };

    await saveMetadata(metadata);
    return folder.id;
  }

  async function listProjects() {
    if (!rootFolderId.value) await findOrCreateRootFolder();

    const query = `mimeType='application/vnd.google-apps.folder' and '${rootFolderId.value}' in parents and trashed=false`;
    const result = await driveRequest(
      `files?q=${encodeURIComponent(query)}&fields=files(id, name, createdTime)`,
    );
    return result.files;
  }

  async function loadProject(projectId: string) {
    currentProjectFolderId.value = projectId;
    // Find metadata.json in this folder
    const query = `name='metadata.json' and '${projectId}' in parents and trashed=false`;
    const searchResult = await driveRequest(
      `files?q=${encodeURIComponent(query)}`,
    );

    if (searchResult.files && searchResult.files.length > 0) {
      const fileId = searchResult.files[0].id;
      // Get file content
      const content = await driveRequest(`files/${fileId}?alt=media`);
      currentProjectMetadata.value = content; // driveRequest parses JSON
    }
  }

  async function saveMetadata(data: any) {
    if (!currentProjectFolderId.value) throw new Error("No project selected");

    currentProjectMetadata.value = data;

    // Check if metadata.json exists
    const query = `name='metadata.json' and '${currentProjectFolderId.value}' in parents and trashed=false`;
    const searchResult = await driveRequest(
      `files?q=${encodeURIComponent(query)}`,
    );

    const fileMetadata = {
      name: "metadata.json",
      mimeType: "application/json",
    };

    // For update, we use PATCH /files/fileId?uploadType=media isn't quite right for pure JSON updates via API v3 standard endpoint
    // Actually the standard way to update content is slightly more complex with multipart, but for small JSON:
    // We can use the upload endpoint or just Create if simple.
    // Let's keep it simple: Create or Update.

    if (searchResult.files && searchResult.files.length > 0) {
      // Update existing file
      const fileId = searchResult.files[0].id;
      return fetch(
        `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${accessToken.value}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        },
      );
    } else {
      // Create new file
      // This requires a multipart request to set both metadata (parent) and content
      const boundary = "-------314159265358979323846";
      const delimiter = "\r\n--" + boundary + "\r\n";
      const close_delim = "\r\n--" + boundary + "--";

      const contentType = "application/json";

      const metadata = {
        name: "metadata.json",
        parents: [currentProjectFolderId.value],
      };

      const multipartRequestBody =
        delimiter +
        "Content-Type: application/json\r\n\r\n" +
        JSON.stringify(metadata) +
        delimiter +
        "Content-Type: " +
        contentType +
        "\r\n\r\n" +
        JSON.stringify(data) +
        close_delim;

      return fetch(
        "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken.value}`,
            "Content-Type": 'multipart/related; boundary="' + boundary + '"',
          },
          body: multipartRequestBody,
        },
      );
    }
  }

  async function uploadImage(base64: string, filename: string) {
    if (!currentProjectFolderId.value) throw new Error("No project selected");

    // Basic base64 cleanup
    const base64Data = base64.replace(/^data:image\/\w+;base64,/, "");
    // For now, assuming jpeg/png.

    const boundary = "-------314159265358979323846";
    const delimiter = "\r\n--" + boundary + "\r\n";
    const close_delim = "\r\n--" + boundary + "--";

    const metadata = {
      name: filename,
      parents: [currentProjectFolderId.value],
    };

    const multipartRequestBody =
      delimiter +
      "Content-Type: application/json\r\n\r\n" +
      JSON.stringify(metadata) +
      delimiter +
      "Content-Type: image/jpeg\r\n" +
      "Content-Transfer-Encoding: base64\r\n\r\n" +
      base64Data +
      close_delim;

    return fetch(
      "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
          "Content-Type": 'multipart/related; boundary="' + boundary + '"',
        },
        body: multipartRequestBody,
      },
    );
  }

  async function updateProjectMetadata() {
    if (!currentProjectMetadata.value) return;
    await saveMetadata(currentProjectMetadata.value);
  }

  async function fetchImageAsBase64(fileId: string): Promise<string> {
    if (!accessToken.value) throw new Error("Not authenticated");

    const response = await fetch(
      `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
      {
        headers: {
          Authorization: `Bearer ${accessToken.value}`,
        },
      },
    );

    if (!response.ok) throw new Error("Failed to fetch image");

    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  return {
    rootFolderId,
    currentProjectFolderId,
    currentProjectMetadata,
    findOrCreateRootFolder,
    createProject,
    listProjects,
    loadProject,
    saveMetadata,
    updateProjectMetadata,
    uploadImage,
    fetchImageAsBase64,
  };
});
