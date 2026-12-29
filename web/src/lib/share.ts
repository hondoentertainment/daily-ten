/** Web Share on touch devices, clipboard everywhere else. */
export async function shareText(text: string): Promise<"shared" | "copied"> {
  if (navigator.share && matchMedia("(pointer: coarse)").matches) {
    try {
      await navigator.share({ text });
      return "shared";
    } catch (e) {
      if ((e as Error).name === "AbortError") return "shared";
    }
  }
  if (!navigator.clipboard?.writeText) throw new Error("Share not available");
  await navigator.clipboard.writeText(text);
  return "copied";
}
