export type RootStackParamList = {
  Login: undefined;
  MainTabs: undefined;
  SessionDetails: { sessionId: string | number };
  BookSession: { sessionId: string | number };
};