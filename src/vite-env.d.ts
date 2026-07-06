/// <reference types="vite/client" />
/// <reference types="react" />
/// <reference types="react/jsx-runtime" />
/// <reference types="react/jsx-dev-runtime" />
/// <reference types="react-dom" />

interface ImportMetaEnv {
  readonly VITE_ADS_ENABLED: string;
  readonly VITE_ADS_SHOW_PLACEHOLDERS: string;
  readonly VITE_ADSENSE_PUBLISHER_ID: string;
  readonly VITE_ADSENSE_SLOT_BANNER: string;
  readonly VITE_ADSENSE_SLOT_CONTENT: string;
  readonly VITE_ADSENSE_SLOT_FOOTER: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Window {
  adsbygoogle: Record<string, unknown>[];
}
