/** Browser storage for Supabase sessions outside any hosted editor preview. */
export function brokeredPreviewStorage(): Storage | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    window.localStorage.getItem("__csr_storage_probe__");
    return window.localStorage;
  } catch {
    return undefined;
  }
}
