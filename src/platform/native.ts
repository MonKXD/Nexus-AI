import { Capacitor } from '@capacitor/core';

/** True only inside the Android/iOS app shell (never in a normal browser). */
export function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

/**
 * Save a file on the phone and open the system Share sheet (Save to Files, Drive, WhatsApp...).
 * Needed because WebViews cannot do normal browser downloads.
 * `base64` is the file content WITHOUT a "data:...;base64," prefix.
 */
export async function saveAndShareFile(
  filename: string,
  base64: string,
  title: string = filename
): Promise<void> {
  const { Filesystem, Directory } = await import('@capacitor/filesystem');
  const { Share } = await import('@capacitor/share');
  const written = await Filesystem.writeFile({
    path: filename,
    data: base64,
    directory: Directory.Cache,
  });
  await Share.share({ title, url: written.uri, dialogTitle: title });
}

export function textToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}
