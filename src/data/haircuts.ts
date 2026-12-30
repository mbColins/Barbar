// Sample data. Replace with real data from the backend.
import type { ImageSourcePropType } from 'react-native';

export const CATEGORIES = [
  'Fades',
  'Tapers',
  'Classic Cuts',
  'Modern Cuts',
  'Short Hair',
] as const;

export type Category = (typeof CATEGORIES)[number];

export type Haircut = {
  id: string;
  name: string;
  category: Category;
  trending?: boolean;
  featured?: boolean; // shown on Home
  tagline?: string;
  cover?: ImageSourcePropType; // photo used on Explore
  coverRatio?: number;
  popular: boolean;
  available: boolean;
  // Unknown until the shop sets them.
  price?: string;
  minutes?: number;
  image: ImageSourcePropType;
  views: { label: string; image: ImageSourcePropType }[];
  description?: string;
  details: { label: string; value: string }[];
};

export const haircuts: Haircut[] = [
  {
    id: 'low-fade',
    name: 'Low Fade',
    category: 'Fades',
    trending: true,
    featured: true,
    tagline: 'Modern and clean.',
    coverRatio: 156 / 142,
    popular: true,
    available: true,
    price: '3,000 XAF',
    minutes: 35,
    image: require('../assets/home/low-fade.png'),
    views: [
      {
        label: 'Front View',
        image: require('../assets/haircuts/low-fade-front.png'),
      },
      {
        label: 'Side View',
        image: require('../assets/haircuts/low-fade-side.png'),
      },
      {
        label: 'Back View',
        image: require('../assets/haircuts/low-fade-back.png'),
      },
    ],
    description:
      'A clean and modern low fade haircut featuring gradually tapered sides and back, blending smoothly into the longer hair on top. Perfect for a stylish and polished everyday look.',
    details: [
      { label: 'Style', value: 'Modern' },
      { label: 'Fade Level', value: 'Low' },
      { label: 'Hair Length', value: 'Short to Medium' },
      { label: 'Maintenance', value: 'Moderate' },
      { label: 'Suitable For', value: 'Everyday and professional looks' },
    ],
  },
  {
    id: 'textured-crop',
    name: 'Textured Crop',
    category: 'Modern Cuts',
    trending: true,
    tagline: 'Contemporary textured style.',
    price: '4,500 XAF',
    minutes: 45,
    popular: false,
    available: true,
    image: require('../assets/explore/textured-crop.png'),
    coverRatio: 156 / 140,
    views: [
      {
        label: 'Front View',
        image: require('../assets/explore/textured-crop.png'),
      },
    ],
    details: [],
  },
  {
    id: 'burst-fade',
    name: 'Burst Fade',
    category: 'Fades',
    price: '4,000 XAF',
    minutes: 45,
    popular: false,
    available: true,
    image: require('../assets/explore/burst-fade.png'),
    coverRatio: 165 / 183,
    views: [
      {
        label: 'Front View',
        image: require('../assets/explore/burst-fade.png'),
      },
    ],
    details: [],
  },
  {
    id: 'curly-top-fade',
    name: 'Curly Top Fade',
    category: 'Modern Cuts',
    price: '4,500 XAF',
    minutes: 50,
    popular: false,
    available: false,
    image: require('../assets/explore/curly-top-fade.png'),
    coverRatio: 165 / 135,
    views: [
      {
        label: 'Front View',
        image: require('../assets/explore/curly-top-fade.png'),
      },
    ],
    details: [],
  },
  {
    id: 'buzz-cut',
    name: 'Buzz Cut',
    category: 'Short Hair',
    price: '2,500 XAF',
    minutes: 30,
    popular: false,
    available: true,
    image: require('../assets/explore/buzz-cut.png'),
    coverRatio: 165 / 160,
    views: [
      { label: 'Front View', image: require('../assets/explore/buzz-cut.png') },
    ],
    details: [],
  },
  {
    id: 'afro-taper',
    name: 'Afro Taper',
    category: 'Tapers',
    popular: false,
    available: true,
    image: require('../assets/explore/afro-taper.png'),
    coverRatio: 165 / 224,
    views: [
      {
        label: 'Front View',
        image: require('../assets/explore/afro-taper.png'),
      },
    ],
    details: [],
  },
  {
    id: 'low-taper',
    name: 'Low Taper',
    category: 'Tapers',
    price: '3,000 XAF',
    minutes: 30,
    description:
      'Clean temple and neckline taper preserving fullness and natural shape around the crown.',
    popular: false,
    available: true,
    image: require('../assets/explore/low-taper.png'),
    coverRatio: 165 / 208,
    views: [
      {
        label: 'Front View',
        image: require('../assets/explore/low-taper.png'),
      },
    ],
    details: [],
  },
  {
    id: 'high-fade',
    name: 'High Fade',
    category: 'Fades',
    popular: false,
    available: true,
    image: require('../assets/explore/high-fade.png'),
    coverRatio: 165 / 176,
    views: [
      {
        label: 'Front View',
        image: require('../assets/explore/high-fade.png'),
      },
    ],
    details: [],
  },
  {
    id: 'mid-fade',
    name: 'Mid Fade',
    category: 'Fades',
    featured: true,
    coverRatio: 156 / 142,
    popular: false,
    available: true,
    price: '3,500 XAF',
    minutes: 40,
    image: require('../assets/home/mid-fade.png'),
    views: [
      { label: 'Front View', image: require('../assets/home/mid-fade.png') },
    ],
    // Temporary text: there is no design for this haircut yet.
    description:
      'A balanced fade that starts midway up the sides and back, blending into the longer hair on top.',
    details: [
      { label: 'Style', value: 'Modern' },
      { label: 'Fade Level', value: 'Mid' },
      { label: 'Hair Length', value: 'Short to Medium' },
      { label: 'Maintenance', value: 'Moderate' },
    ],
  },
  {
    id: 'skin-fade',
    name: 'Skin Fade',
    category: 'Fades',
    popular: false,
    available: true,
    price: '4,000 XAF',
    minutes: 45,
    image: require('../assets/explore/skin-fade.png'),
    coverRatio: 161 / 144,
    views: [
      {
        label: 'Front View',
        image: require('../assets/explore/skin-fade.png'),
      },
    ],
    details: [],
  },
  {
    id: 'taper-fade',
    name: 'Taper Fade',
    category: 'Tapers',
    popular: false,
    available: true,
    price: '4,000 XAF',
    minutes: 45,
    image: require('../assets/explore/taper-fade.png'),
    coverRatio: 161 / 144,
    views: [
      {
        label: 'Front View',
        image: require('../assets/explore/taper-fade.png'),
      },
    ],
    details: [],
  },
];
