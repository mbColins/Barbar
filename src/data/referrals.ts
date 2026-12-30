// Sample data matching the design. Codes, counts, statuses and rewards must
// come from the backend.
export type InvitationStatus =
  | 'credited'
  | 'successful'
  | 'pending'
  | 'registered'
  | 'expired';

export type Invitation = {
  name: string;
  dateKey: string; // YYYY-MM-DD
  status: InvitationStatus;
};

export type Referrals = {
  code: string;
  invited: number;
  joined: number;
  successful: number;
  pointsEarned: number;
  invitations: Invitation[];
  // A reward the customer hasn't been told about yet.
  justCredited?: string; // the friend's name
};

export const REFERRAL_POINTS = 150;

export const sampleReferrals: Referrals = {
  code: 'JOE2026BB',
  invited: 6,
  joined: 4,
  successful: 3,
  pointsEarned: 450,
  invitations: [
    { name: 'Marc T.', dateKey: '2026-12-22', status: 'credited' },
    { name: 'Kevin N.', dateKey: '2026-12-19', status: 'successful' },
    { name: 'Samuel B.', dateKey: '2026-12-14', status: 'pending' },
    { name: 'David K.', dateKey: '2026-12-08', status: 'registered' },
    { name: 'Paul E.', dateKey: '2026-11-10', status: 'expired' },
  ],
};

export async function loadReferrals(): Promise<Referrals> {
  return sampleReferrals;
}

// Placeholder: ".example" addresses never open. Return the real invitation
// link from the backend; rejecting shows the link error with Retry.
export async function loadInviteLink(code: string): Promise<string> {
  return `https://barberbook.example/join?ref=${code}`;
}
