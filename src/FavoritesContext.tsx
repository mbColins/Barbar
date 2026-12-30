import { createContext, useContext, useState, type ReactNode } from 'react';

// Sample favorites from the design, so the screen has something to show.
const SAMPLE = [
  'low-fade',
  'mid-fade',
  'skin-fade',
  'taper-fade',
  'buzz-cut',
  'textured-crop',
  'burst-fade',
  'curly-top-fade',
];

type Favorites = {
  favoriteIds: string[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
};

const FavoritesContext = createContext<Favorites | null>(null);

// Shared by Home and Haircut Details. Kept in memory only for now.
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState(SAMPLE);

  const value: Favorites = {
    favoriteIds: ids,
    isFavorite: id => ids.includes(id),
    toggleFavorite: id =>
      setIds(current =>
        current.includes(id)
          ? current.filter(item => item !== id)
          : [id, ...current],
      ),
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const favorites = useContext(FavoritesContext);
  if (!favorites) {
    throw new Error('useFavorites must be used inside FavoritesProvider');
  }
  return favorites;
}
