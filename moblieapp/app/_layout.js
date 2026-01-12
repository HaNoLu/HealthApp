import { Stack } from 'expo-router';
import React, { useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';

export default function RootLayout() {
  const [isLogged, setIsLogged] = useState(false);

  useEffect(() => {
    const checkToken = async () => {
      const token = await SecureStore.getItemAsync('userToken');
      if (token) {
        setIsLogged(true);
      }
    };
    checkToken();
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" /> 
      <Stack.Screen name="register" />
      <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
      
      <Stack.Screen name="onboarding/profile" options={{ title: 'Hồ sơ' }} />
      <Stack.Screen name="onboarding/expert-list" options={{ title: 'Chọn Chuyên gia' }} />
      
      <Stack.Screen name="student-detail" options={{ headerShown: true, title: 'Chi tiết học viên' }} />
    </Stack>
  );
}