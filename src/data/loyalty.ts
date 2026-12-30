// Sample data. The real balance, rewards and rules must come from the backend.
import type { ImageSourcePropType } from 'react-native';

export const TIERS = [
  { id: 'bronze', from: 0 },
  { id: 'silver', from: 500 },
  { id: 'gold', from: 1650 },
  { id: 'platinum', from: 3000 },
] as const;

export type RewardId = 'discount' | 'beard' | 'haircut' | 'priority' | 'vip';

export type Reward = {
  id: RewardId;
  cost: number;
  image: ImageSourcePropType;
  unavailable?: boolean;
};

export const rewards: Reward[] = [
  {
    id: 'discount',
    cost: 300,
    image: require('../assets/rewards/discount.png'),
  },
  { id: 'beard', cost: 500, image: require('../assets/rewards/beard.png') },
  {
    id: 'haircut',
    cost: 1200,
    image: require('../assets/rewards/haircut.png'),
  },
  {
    id: 'priority',
    cost: 1800,
    image: require('../assets/rewards/priority.png'),
  },
  {
    id: 'vip',
    cost: 2500,
    image: require('../assets/rewards/vip.png'),
    unavailable: true,
  },
];

export type Activity = {
  id: string;
  kind: 'haircut' | 'redeemed' | 'referral';
  points: number; // negative when spent
  dateKey: string;
};

export const sampleActivity: Activity[] = [
  { id: 'a6', kind: 'haircut', points: 100, dateKey: '2026-12-26' },
  { id: 'a5', kind: 'redeemed', points: -300, dateKey: '2026-12-14' },
  { id: 'a4', kind: 'referral', points: 150, dateKey: '2026-12-02' },
  { id: 'a3', kind: 'haircut', points: 100, dateKey: '2026-11-28' },
  { id: 'a2', kind: 'haircut', points: 100, dateKey: '2026-11-10' },
  { id: 'a1', kind: 'haircut', points: 100, dateKey: '2026-09-08' },
];

export const START_BALANCE = 1250;
// Points ever earned towards the next tier; spending them doesn't lower it.
export const TIER_POINTS = 1250;
