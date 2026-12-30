import { createContext, useContext, useState, type ReactNode } from 'react';
import { sampleNotices, type Notice } from './data/notifications';

type Notifications = {
  notices: Notice[];
  unread: number;
  markRead: (id?: string) => void; // no id marks everything
  clearAll: () => void;
};

const NotificationsContext = createContext<Notifications>({
  notices: sampleNotices,
  unread: sampleNotices.filter(item => item.unread).length,
  markRead: () => {},
  clearAll: () => {},
});

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [notices, setNotices] = useState(sampleNotices);

  const value: Notifications = {
    notices,
    unread: notices.filter(item => item.unread).length,
    markRead: id =>
      setNotices(current =>
        current.map(item =>
          id === undefined || item.id === id
            ? { ...item, unread: false }
            : item,
        ),
      ),
    clearAll: () => setNotices([]),
  };

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
}

export const useNotifications = () => useContext(NotificationsContext);
