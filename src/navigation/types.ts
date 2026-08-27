export type AuthStackParamList = {
  Login: undefined;
};

export type AppStackParamList = {
  Dashboard: undefined;
  CheckIn: undefined;
  Appointments: undefined;
};

export type RootStackParamList = AuthStackParamList & AppStackParamList;
