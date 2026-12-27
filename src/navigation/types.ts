import { NavigatorScreenParams } from '@react-navigation/native';

export type AppTabParamList = {
  Sessions: undefined;
  MyBookings: undefined;
  Profile: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type RootStackParamList = {
  AuthStack: undefined;
  AppTabs: NavigatorScreenParams<AppTabParamList>;
  SessionDetails: { sessionId: number };
  BookSession: { sessionId: number };
};
