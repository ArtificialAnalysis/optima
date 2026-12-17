export const COPIED_HOLD_MS = 1500;

export async function writeClipboard(
  text: string,
  clipboard: Pick<Clipboard, 'writeText'> | undefined
): Promise<boolean> {
  try {
    if (clipboard == null) return false;
    await clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
