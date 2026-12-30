// Sample data. Published offers, and whether a customer may use one, must come
// from the backend.
import type { ImageSourcePropType } from 'react-native';
import type { Language } from '../booking/strings';

export const PROMO_CATEGORIES = [
  'haircuts',
  'beard',
  'combos',
  'exclusive',
] as const;

export type PromoCategory = (typeof PROMO_CATEGORIES)[number];

type Copy = {
  title: string;
  short: string;
  description: string;
  terms: string[];
};

export type Promotion = {
  id: string;
  // A percentage off, a fixed amount off, or a package for a set price.
  kind: 'percent' | 'fixed' | 'bundle';
  value: number; // percent, or XAF
  code?: string; // without one it is applied automatically
  start: string; // YYYY-MM-DD
  end: string;
  categories: PromoCategory[];
  haircutIds?: string[]; // every haircut when left out
  minSpend?: number; // XAF
  audience: 'all' | 'firstBooking' | 'gold';
  oncePerCustomer?: boolean;
  weekendOnly?: boolean;
  featured?: boolean;
  isNew?: boolean;
  image: ImageSourcePropType;
  copy: Record<Language, Copy>;
};

export const promotions: Promotion[] = [
  {
    id: 'fresh20',
    kind: 'percent',
    value: 20,
    code: 'FRESH20',
    start: '2026-12-01',
    end: '2027-01-31',
    categories: ['haircuts'],
    audience: 'all',
    oncePerCustomer: true,
    featured: true,
    isNew: true,
    image: require('../assets/explore/hero.png'),
    copy: {
      EN: {
        title: 'Fresh Look, Better Price',
        short: 'Enjoy 20% OFF your next haircut.',
        description:
          'Start the new year sharp. Book any haircut and take 20% off the price of the cut.',
        terms: [
          'Once per customer.',
          'Cannot be combined with another offer.',
          'No cash value.',
        ],
      },
      FR: {
        title: 'Nouveau look, meilleur prix',
        short: '20 % de réduction sur votre prochaine coupe.',
        description:
          'Commencez l’année avec style : 20 % sur le prix de la coupe de votre choix.',
        terms: [
          'Une fois par client.',
          'Non cumulable avec une autre offre.',
          'Aucune valeur en espèces.',
        ],
      },
    },
  },
  {
    id: 'weekend',
    kind: 'fixed',
    value: 500,
    start: '2026-12-01',
    end: '2027-02-28',
    categories: ['haircuts'],
    audience: 'all',
    weekendOnly: true,
    image: require('../assets/home/mid-fade.png'),
    copy: {
      EN: {
        title: 'Weekend Fresh Cut',
        short: 'Save 500 XAF on Saturday and Sunday appointments.',
        description:
          'Book a weekend slot and 500 XAF comes off automatically. No code needed.',
        terms: [
          'Saturday and Sunday appointments only.',
          'Cannot be combined with another offer.',
        ],
      },
      FR: {
        title: 'Coupe du week-end',
        short: '500 XAF de moins le samedi et le dimanche.',
        description:
          'Réservez le week-end : 500 XAF sont déduits automatiquement, sans code.',
        terms: [
          'Rendez-vous du samedi et du dimanche uniquement.',
          'Non cumulable avec une autre offre.',
        ],
      },
    },
  },
  {
    id: 'welcome',
    kind: 'fixed',
    value: 1000,
    code: 'WELCOME',
    start: '2026-11-01',
    end: '2027-03-31',
    categories: ['haircuts'],
    minSpend: 2500,
    audience: 'firstBooking',
    oncePerCustomer: true,
    image: require('../assets/home/low-fade.png'),
    copy: {
      EN: {
        title: 'First Booking Special',
        short: '1,000 XAF off your first appointment.',
        description: 'A welcome gift for your first booking with BarberBook.',
        terms: ['First booking only.', 'Once per customer.'],
      },
      FR: {
        title: 'Offre première réservation',
        short: '1 000 XAF offerts sur votre premier rendez-vous.',
        description: 'Un cadeau de bienvenue pour votre première réservation.',
        terms: ['Première réservation uniquement.', 'Une fois par client.'],
      },
    },
  },
  {
    id: 'combo',
    kind: 'bundle',
    value: 4500,
    code: 'BEARDCOMBO',
    start: '2026-12-15',
    end: '2027-01-15',
    categories: ['combos', 'beard'],
    haircutIds: ['low-fade', 'mid-fade', 'low-taper'],
    audience: 'all',
    isNew: true,
    image: require('../assets/saved/beard-fade.png'),
    copy: {
      EN: {
        title: 'Beard Trim Combo',
        short: 'Haircut and beard trim for 4,500 XAF.',
        description:
          'A fade or taper with a precision beard trim, at one package price.',
        terms: [
          'Low Fade, Mid Fade and Low Taper only.',
          'Tell your barber about the beard trim on arrival.',
        ],
      },
      FR: {
        title: 'Combo barbe',
        short: 'Coupe et taille de barbe à 4 500 XAF.',
        description:
          'Un dégradé avec une taille de barbe précise, à prix forfaitaire.',
        terms: [
          'Low Fade, Mid Fade et Low Taper uniquement.',
          'Signalez la taille de barbe à votre arrivée.',
        ],
      },
    },
  },
  {
    id: 'vip',
    kind: 'percent',
    value: 25,
    code: 'VIP25',
    start: '2026-12-01',
    end: '2027-01-31',
    categories: ['exclusive', 'haircuts'],
    minSpend: 3000,
    audience: 'gold',
    image: require('../assets/rewards/vip.png'),
    copy: {
      EN: {
        title: 'VIP Customer Exclusive',
        short: '25% off for Gold members and above.',
        description: 'Our thank-you to the most loyal customers.',
        terms: ['Gold or Platinum members only.', 'Minimum spend 3,000 XAF.'],
      },
      FR: {
        title: 'Exclusivité VIP',
        short: '25 % pour les membres Or et plus.',
        description: 'Notre remerciement aux clients les plus fidèles.',
        terms: [
          'Membres Or ou Platine uniquement.',
          'Dépense minimale de 3 000 XAF.',
        ],
      },
    },
  },
  {
    id: 'holiday',
    kind: 'percent',
    value: 15,
    code: 'HOLIDAY15',
    start: '2026-11-15',
    end: '2026-12-20',
    categories: ['haircuts'],
    audience: 'all',
    oncePerCustomer: true,
    image: require('../assets/home/shop.png'),
    copy: {
      EN: {
        title: 'Holiday Glow-Up',
        short: '15% off for the holidays.',
        description: 'A seasonal offer that has now ended.',
        terms: ['Once per customer.'],
      },
      FR: {
        title: 'Spécial fêtes',
        short: '15 % de réduction pour les fêtes.',
        description: 'Une offre saisonnière désormais terminée.',
        terms: ['Une fois par client.'],
      },
    },
  },
];

// Offers claimed but not attached to an appointment.
export const claimedOffers = [
  {
    reference: 'PR-20261201-014',
    promoId: 'holiday',
    dateKey: '2026-12-01',
  },
];

// Fetch the published offers here; the screen shows loading and Retry.
export async function loadPromotions(): Promise<Promotion[]> {
  return promotions;
}
