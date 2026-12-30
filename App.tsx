/**
 * @format
 */

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type { RootStackParamList } from './src/navigation';
import { AppointmentDetailsScreen } from './src/screens/AppointmentDetailsScreen';
import { BookingDateScreen } from './src/screens/BookingDateScreen';
import { BookingReviewScreen } from './src/screens/BookingReviewScreen';
import { BookingSuccessScreen } from './src/screens/BookingSuccessScreen';
import { BookingTimeScreen } from './src/screens/BookingTimeScreen';
import { EditProfileScreen } from './src/screens/EditProfileScreen';
import { ForgotPasswordScreen } from './src/screens/ForgotPasswordScreen';
import { BookingProvider } from './src/booking/BookingContext';
import { BookingLanguageProvider } from './src/booking/LanguageContext';
import { FavoritesProvider } from './src/FavoritesContext';
import { NotificationsProvider } from './src/NotificationsContext';
import { LoyaltyProvider } from './src/LoyaltyContext';
import { ReviewsProvider } from './src/ReviewsContext';
import { ProfileProvider } from './src/ProfileContext';
import { MainTabs } from './src/MainTabs';
import { HaircutProfileScreen } from './src/screens/HaircutProfileScreen';
import { HaircutDetailsScreen } from './src/screens/HaircutDetailsScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { RegisterScreen } from './src/screens/RegisterScreen';
import { SplashScreen } from './src/screens/SplashScreen';
import { navigationTheme } from './src/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <ProfileProvider>
        <NotificationsProvider>
          <BookingProvider>
            <BookingLanguageProvider>
              <FavoritesProvider>
                <ReviewsProvider>
                  <LoyaltyProvider>
                    <NavigationContainer theme={navigationTheme}>
                      <Stack.Navigator>
                        <Stack.Screen
                          name="Splash"
                          component={SplashScreen}
                          options={{ headerShown: false, animation: 'fade' }}
                        />
                        <Stack.Screen
                          name="Onboarding"
                          component={OnboardingScreen}
                          options={{ headerShown: false, animation: 'fade' }}
                        />
                        <Stack.Screen
                          name="Register"
                          component={RegisterScreen}
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="Login"
                          component={LoginScreen}
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="ForgotPassword"
                          component={ForgotPasswordScreen}
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="Home"
                          component={MainTabs}
                          options={{ headerShown: false, animation: 'fade' }}
                        />
                        <Stack.Screen
                          name="HaircutDetails"
                          component={HaircutDetailsScreen}
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="BookingDate"
                          component={BookingDateScreen}
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="BookingTime"
                          component={BookingTimeScreen}
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="BookingReview"
                          component={BookingReviewScreen}
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="BookingSuccess"
                          component={BookingSuccessScreen}
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="AppointmentDetails"
                          component={AppointmentDetailsScreen}
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="EditProfile"
                          component={EditProfileScreen}
                          options={{ headerShown: false }}
                        />
                        <Stack.Screen
                          name="HaircutProfile"
                          component={HaircutProfileScreen}
                          options={{ headerShown: false }}
                        />
                      </Stack.Navigator>
                    </NavigationContainer>
                  </LoyaltyProvider>
                </ReviewsProvider>
              </FavoritesProvider>
            </BookingLanguageProvider>
          </BookingProvider>
        </NotificationsProvider>
      </ProfileProvider>
    </SafeAreaProvider>
  );
}

export default App;
