import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { initDB } from '../lib/database';

export default function RootLayout() {
  useEffect(() => {
    initDB();
  }, []);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="document" />
    </Stack>
  );
}
