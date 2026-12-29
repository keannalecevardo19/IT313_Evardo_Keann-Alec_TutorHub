import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from './src/navigation/RootNavigator';
import LoginScreen from './src/screens/LoginScreen';

export default function App() {
  const [userEmail, setUserEmail] = useState<string | null>(null);

  if (!userEmail) {
    return <LoginScreen onLogin={(email) => setUserEmail(email)} />;
  }

  return (
    <NavigationContainer>
      <RootNavigator />
    </NavigationContainer>
  );
}