import { Alert } from 'react-native';
import type {
  ImageLibraryOptions,
  ImagePickerResponse,
} from 'react-native-image-picker';
import type { STRINGS } from '../../booking/strings';

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
];
// The picker scales large photos down and re-encodes them.
const OPTIONS: ImageLibraryOptions = {
  mediaType: 'photo',
  maxWidth: 1600,
  maxHeight: 1600,
  quality: 0.8,
};

// Resolves with the chosen file, or null if there isn't a usable one.
export async function pickPhoto(
  launch: (options: ImageLibraryOptions) => Promise<ImagePickerResponse>,
  text: (typeof STRINGS)['EN'],
) {
  const result = await launch(OPTIONS);
  const asset = result.assets?.[0];
  let problem: string | null = null;
  if (result.errorCode) {
    problem = text.photoFailed;
  } else if (asset?.type && !TYPES.includes(asset.type)) {
    problem = text.gallery.badFormat;
  } else if ((asset?.fileSize ?? 0) > MAX_BYTES) {
    problem = text.gallery.tooLarge;
  }
  if (problem !== null) {
    Alert.alert(text.uploadPhoto, problem);
    return null;
  }
  return asset?.uri ?? null;
}
