// There is no server yet, so the photo stays where the picker put it. Send it
// to storage here, reporting progress from 0 to 1, and resolve with its URL.
// The upload screen already shows the progress and offers Retry on rejection.
export async function uploadPhoto(
  uri: string,
  onProgress: (progress: number) => void,
): Promise<string> {
  onProgress(1);
  return uri;
}
