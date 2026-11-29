/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AZAM_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
