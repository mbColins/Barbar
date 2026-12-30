// Sample data. Replace with the customer's photos from the backend.
import type { ImageSourcePropType } from 'react-native';

export const PHOTO_STYLES = [
  'Low Fade',
  'Mid Fade',
  'High Fade',
  'Taper Fade',
  'Skin Fade',
  'Textured Crop',
  'Buzz Cut',
  'Waves',
  'Afro',
  'Beard & Cut',
] as const;

export const COLLECTIONS = ['fade', 'beard', 'weekend', 'future'] as const;

export type PhotoStyle = (typeof PHOTO_STYLES)[number];
export type Collection = (typeof COLLECTIONS)[number];

export type ReferencePhoto = {
  id: string;
  source: ImageSourcePropType;
  title: string; // optional, may be empty
  style: PhotoStyle;
  notes: string;
  favorite: boolean;
  addedAt: string; // YYYY-MM-DD
  collection?: Collection;
};

export const samplePhotos: ReferencePhoto[] = [
  {
    id: 'low-taper',
    source: require('../assets/saved/low-taper.png'),
    title: 'Clean Low Taper',
    style: 'Low Fade',
    notes: '',
    favorite: true,
    addedAt: '2026-12-30',
    collection: 'fade',
  },
  {
    id: 'mid-temple',
    source: require('../assets/saved/mid-temple.png'),
    title: 'Mid Fade Temple',
    style: 'Mid Fade',
    notes: '',
    favorite: true,
    addedAt: '2026-12-28',
    collection: 'fade',
  },
  {
    id: 'beard-fade',
    source: require('../assets/saved/beard-fade.png'),
    title: 'Sharp Beard & Fade',
    style: 'Beard & Cut',
    notes: '',
    favorite: false,
    addedAt: '2026-12-24',
    collection: 'beard',
  },
  {
    id: 'high-fade',
    source: require('../assets/saved/high-fade.png'),
    title: 'High Skin Contrast',
    style: 'High Fade',
    notes: '',
    favorite: true,
    addedAt: '2026-12-18',
    collection: 'fade',
  },
  {
    id: 'textured-crop',
    source: require('../assets/saved/textured-crop.png'),
    title: 'Textured Crop',
    style: 'Textured Crop',
    notes: '',
    favorite: false,
    addedAt: '2026-12-14',
    collection: 'weekend',
  },
  {
    id: 'classic-low',
    source: require('../assets/saved/classic-low.png'),
    title: 'Classic Low Fade',
    style: 'Skin Fade',
    notes: '',
    favorite: true,
    addedAt: '2026-12-09',
    collection: 'future',
  },
  {
    id: 'buzz-cut',
    source: require('../assets/saved/buzz-cut.png'),
    title: 'Clean Buzz Cut',
    style: 'Buzz Cut',
    notes: '',
    favorite: false,
    addedAt: '2026-12-02',
  },
  {
    id: 'afro-taper',
    source: require('../assets/saved/afro-taper.png'),
    title: 'Afro Taper Volume',
    style: 'Afro',
    notes: '',
    favorite: true,
    addedAt: '2026-11-25',
    collection: 'future',
  },
];
