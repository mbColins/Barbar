import type { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Register: undefined;
  Login: undefined;
  ForgotPassword: undefined;
  Home: NavigatorScreenParams<TabParamList> | undefined;
  // `replaces` is set while rescheduling an appointment.
  // `photoId` is a saved reference photo to attach to the appointment.
  BookingDate: {
    haircutId: string;
    replaces?: string;
    photoId?: string;
    promoId?: string;
  };
  BookingTime: {
    haircutId: string;
    date: string;
    replaces?: string;
    photoId?: string;
    promoId?: string;
  };
  BookingReview: {
    haircutId: string;
    date: string;
    time: string;
    replaces?: string;
    photoId?: string;
    promoId?: string;
  };
  BookingSuccess: { reference: string };
  AppointmentDetails: { reference: string };
  EditProfile: undefined;
  HaircutProfile: undefined;
  HaircutDetails: { id: string };
};

export type TabParamList = {
  HomeTab: { view?: 'notifications' | 'offers'; open?: string } | undefined;
  Explore: { view?: 'favorites' } | undefined;
  Bookings: undefined;
  Queue: undefined;
  Profile:
    | {
        view?: 'photos' | 'reviews' | 'loyalty' | 'invite';
        from?: 'haircut';
        add?: boolean;
        choose?: string;
      }
    | undefined;
};
