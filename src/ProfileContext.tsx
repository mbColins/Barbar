import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import { samplePhotos, type ReferencePhoto } from './data/referencePhotos';
import { user } from './data/user';

export type Profile = {
  fullName: string;
  countryCode: string;
  phone: string; // without the dialling code
  email: string;
  birthDate: string; // MM/DD/YYYY, optional
  gender: 'male' | 'female' | 'undisclosed' | null;
  about: string;
  // undefined: the sample photo. null: removed.
  photoUri?: string | null;
};

const initial: Profile = {
  fullName: user.fullName,
  countryCode: 'CM',
  phone: user.phone.replace('+237 ', ''),
  email: user.email,
  birthDate: '05/14/1996',
  gender: null,
  about: 'Prefer quiet morning appointments when available.',
};

export const FADES = ['low', 'mid', 'high', 'skin', 'none'] as const;
export const LENGTHS = ['veryShort', 'short', 'medium', 'long'] as const;
export const BEARDS = ['none', 'short', 'full', 'shaping'] as const;

export type Preferences = {
  fade: (typeof FADES)[number];
  length: (typeof LENGTHS)[number];
  beard: (typeof BEARDS)[number];
  instructions: string;
};

export type HaircutProfile = {
  preferredId: string;
  preferences: Preferences;
  photos: ReferencePhoto[];
};

const initialHaircut: HaircutProfile = {
  preferredId: 'low-taper',
  preferences: {
    fade: 'low',
    length: 'short',
    beard: 'short',
    instructions:
      'Keep the top slightly longer, maintain a low fade and avoid cutting too much around the temples.',
  },
  photos: samplePhotos,
};

const ProfileContext = createContext<{
  haircut: HaircutProfile;
  saveHaircut: Dispatch<SetStateAction<HaircutProfile>>;
  profile: Profile;
  saveProfile: (profile: Profile) => void;
}>({
  profile: initial,
  saveProfile: () => {},
  haircut: initialHaircut,
  saveHaircut: () => {},
});

// Kept in memory until there is a backend.
export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, saveProfile] = useState(initial);
  const [haircut, saveHaircut] = useState(initialHaircut);

  return (
    <ProfileContext.Provider
      value={{ profile, saveProfile, haircut, saveHaircut }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export const useProfile = () => useContext(ProfileContext);
