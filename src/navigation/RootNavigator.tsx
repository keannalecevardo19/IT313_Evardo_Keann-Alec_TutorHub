import React, { useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { RootStackParamList } from './types';

import LoginScreen from '../screens/LoginScreen';
import SessionsScreen from '../screens/SessionsScreen';
import SessionDetailsScreen from '../screens/SessionDetailsScreen';
import BookSessionScreen from '../screens/BookSessionScreen';
import MyBookingsScreen from '../screens/MyBookingsScreen';
import ProfileScreen from '../screens/ProfileScreen';

export type TabParamList = {
  Sessions: undefined;
  MyBookings: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#172554',
        },
        headerTintColor: '#FFFFFF',
        tabBarActiveTintColor: '#2563EB',
        tabBarInactiveTintColor: '#64748B',
      }}
    >
      <Tab.Screen
        name="Sessions"
        component={SessionsScreen as any}
        options={{
          title: 'Sessions',
        }}
      />

      <Tab.Screen
        name="MyBookings"
        component={MyBookingsScreen as any}
        options={{
          title: 'My Bookings',
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen as any}
        options={{
          title: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const [userEmail, setUserEmail] = useState<string | null>(null);

  return (
    <Stack.Navigator>
      {userEmail ? (
        <>
          <Stack.Screen
            name="MainTabs"
            component={MainTabs}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="SessionDetails"
            component={SessionDetailsScreen}
            options={{
              title: 'Session Details',
            }}
          />

          <Stack.Screen
            name="BookSession"
            component={BookSessionScreen}
            options={{
              title: 'Book a Session',
              presentation: 'modal',
            }}
          />
        </>
      ) : (
        <Stack.Screen name="Login" options={{ headerShown: false }}>
          {() => (
            <LoginScreen
              onLogin={(email) => {
                setUserEmail(email);
              }}
            />
          )}
        </Stack.Screen>
      )}
    </Stack.Navigator>
  );
}