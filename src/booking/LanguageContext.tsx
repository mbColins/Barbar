import { createContext, useContext, useState, type ReactNode } from 'react';
import { STRINGS, type Language } from './strings';

const LanguageContext = createContext<{
  language: Language;
  setLanguage: (language: Language) => void;
}>({ language: 'EN', setLanguage: () => {} });

// Keeps the EN / FR choice across the booking steps.
export function BookingLanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('EN');

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useBookingLanguage() {
  const { language, setLanguage } = useContext(LanguageContext);
  return { language, setLanguage, text: STRINGS[language] };
}
