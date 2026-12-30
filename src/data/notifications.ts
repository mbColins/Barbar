// Sample notifications from the design. Replace with data from the backend.
import type { IconName } from '../components/Icon';

export type Category = 'appointments' | 'queue' | 'account' | 'news';

export type Notice = {
  id: string;
  category: Category;
  day: 'today' | 'yesterday' | 'earlier';
  icon: IconName;
  unread: boolean;
  reference?: string;
  EN: { title: string; body: string; time: string };
  FR: { title: string; body: string; time: string };
};

const NEXT = 'BB-20270112-0048';

export const sampleNotices: Notice[] = [
  {
    id: 'one-ahead',
    category: 'queue',
    day: 'today',
    icon: 'bell',
    unread: true,
    reference: NEXT,
    EN: {
      title: 'One Customer Ahead',
      body: 'Get ready! There is only one customer ahead of you.',
      time: '5 min ago',
    },
    FR: {
      title: 'Un client avant vous',
      body: 'Préparez-vous ! Il ne reste qu’un client avant vous.',
      time: 'il y a 5 min',
    },
  },
  {
    id: 'two-ahead',
    category: 'queue',
    day: 'today',
    icon: 'clock',
    unread: true,
    reference: NEXT,
    EN: {
      title: 'Two Customers Ahead',
      body: 'Your turn is approaching. There are two customers ahead of you.',
      time: '28 min ago',
    },
    FR: {
      title: 'Deux clients avant vous',
      body: 'Votre tour approche. Il y a deux clients avant vous.',
      time: 'il y a 28 min',
    },
  },
  {
    id: 'confirmed',
    category: 'appointments',
    day: 'today',
    icon: 'calendar',
    unread: true,
    reference: NEXT,
    EN: {
      title: 'Appointment Confirmed',
      body: 'Your Low Taper Fade appointment has been confirmed for 14:00.',
      time: '2h ago',
    },
    FR: {
      title: 'Rendez-vous confirmé',
      body: 'Votre rendez-vous Low Taper Fade est confirmé à 14:00.',
      time: 'il y a 2 h',
    },
  },
  {
    id: 'security',
    category: 'account',
    day: 'today',
    icon: 'shieldLock',
    unread: true,
    EN: {
      title: 'Security Alert',
      body: 'Your account password was recently changed.',
      time: '4h ago',
    },
    FR: {
      title: 'Alerte de sécurité',
      body: 'Le mot de passe de votre compte a été modifié.',
      time: 'il y a 4 h',
    },
  },
  {
    id: 'reminder',
    category: 'appointments',
    day: 'yesterday',
    icon: 'calendarNote',
    unread: false,
    reference: NEXT,
    // This text was hidden in the design.
    EN: {
      title: 'Appointment Reminder',
      body: 'Remember your upcoming appointment at 14:00.',
      time: 'Yesterday · 18:00',
    },
    FR: {
      title: 'Rappel de rendez-vous',
      body: 'N’oubliez pas votre rendez-vous à 14:00.',
      time: 'Hier · 18:00',
    },
  },
  {
    id: 'new-style',
    category: 'news',
    day: 'yesterday',
    icon: 'star',
    unread: false,
    EN: {
      title: 'New Haircut Style',
      body: 'Discover our latest haircut models in the Inspiration Gallery.',
      time: 'Yesterday · 11:30',
    },
    FR: {
      title: 'Nouveau style',
      body: 'Découvrez nos derniers modèles dans la galerie.',
      time: 'Hier · 11:30',
    },
  },
  {
    id: 'rescheduled',
    category: 'appointments',
    day: 'earlier',
    icon: 'history',
    unread: false,
    reference: 'BB-20270124-0019',
    EN: {
      title: 'Appointment Rescheduled',
      body: 'Your appointment has been successfully rescheduled.',
      time: '26 Dec · 15:20',
    },
    FR: {
      title: 'Rendez-vous déplacé',
      body: 'Votre rendez-vous a bien été déplacé.',
      time: '26 déc. · 15:20',
    },
  },
  {
    id: 'profile',
    category: 'account',
    day: 'earlier',
    icon: 'person',
    unread: false,
    EN: {
      title: 'Profile Updated',
      body: 'Your account information was successfully updated.',
      time: '22 Dec · 09:45',
    },
    FR: {
      title: 'Profil mis à jour',
      body: 'Les informations de votre compte ont été mises à jour.',
      time: '22 déc. · 09:45',
    },
  },
];
