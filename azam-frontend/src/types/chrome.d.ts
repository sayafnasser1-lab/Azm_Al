interface Window {
  chrome?: {
    runtime?: { id?: string; getURL: (path: string) => string };
    tabs?: { create: (properties: { url: string }) => Promise<unknown> | void };
    storage?: {
      local?: {
        get: (keys: string | string[]) => Promise<Record<string, unknown>>;
        set: (items: Record<string, unknown>) => Promise<void>;
      };
      onChanged?: {
        addListener: (listener: (changes: Record<string, { newValue?: unknown }>, areaName: string) => void) => void;
        removeListener: (listener: (changes: Record<string, { newValue?: unknown }>, areaName: string) => void) => void;
      };
    };
  };
}
