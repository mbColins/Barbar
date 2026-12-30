import { createContext, useContext, useState, type ReactNode } from 'react';
import { toDateKey } from './booking/slots';
import {
  sampleActivity,
  START_BALANCE,
  TIER_POINTS,
  type Activity,
  type Reward,
  type RewardId,
} from './data/loyalty';

export type Voucher = { code: string; rewardId: RewardId };

type State = {
  balance: number;
  tierPoints: number;
  activity: Activity[]; // newest first
  vouchers: Voucher[];
};

const initial: State = {
  balance: START_BALANCE,
  tierPoints: TIER_POINTS,
  activity: sampleActivity,
  vouchers: [],
};

export const canRedeem = (reward: Reward, balance: number) =>
  !reward.unavailable && balance >= reward.cost;

const LoyaltyContext = createContext<
  State & { redeem: (reward: Reward) => void }
>({ ...initial, redeem: () => {} });

// Kept in memory until there is a backend, which must do the redeeming.
export function LoyaltyProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(initial);

  const redeem = (reward: Reward) =>
    setState(current => {
      if (!canRedeem(reward, current.balance)) {
        return current;
      }
      const number = current.vouchers.length + 1;
      const code = `RW-${reward.id.toUpperCase()}-${String(number).padStart(
        3,
        '0',
      )}`;
      return {
        ...current,
        balance: current.balance - reward.cost,
        activity: [
          {
            id: code,
            kind: 'redeemed',
            points: -reward.cost,
            dateKey: toDateKey(new Date()),
          },
          ...current.activity,
        ],
        vouchers: [{ code, rewardId: reward.id }, ...current.vouchers],
      };
    });

  return (
    <LoyaltyContext.Provider value={{ ...state, redeem }}>
      {children}
    </LoyaltyContext.Provider>
  );
}

export const useLoyalty = () => useContext(LoyaltyContext);
