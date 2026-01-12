import React, { useEffect, useState } from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { healthApi } from '../../services/api';

export default function TabLayout() {
  const [role, setRole] = useState(null);

  useEffect(() => {
    const fetchUserRole = async () => {
      try {
        const res = await healthApi.getCurrentUser();
        setRole(res.data.role);
      } catch (e) {
        console.error("Lỗi xác thực vai trò:", e);
      }
    };
    fetchUserRole();
  }, []);

  return (
    <Tabs screenOptions={{ 
      headerShown: false, 
      tabBarActiveTintColor: '#2ecc71',
      tabBarStyle: { height: 60, paddingBottom: 10 }
    }}>
      <Tabs.Screen
        name="main"
        options={{
          title: 'Trang chủ',
          tabBarIcon: ({ color }) => <Ionicons name="home-outline" size={24} color={color} />,
        }}
      />
      {role === 'EXPERT' && (
        <Tabs.Screen
          name="students"
          options={{
            title: 'Học viên',
            tabBarIcon: ({ color }) => <Ionicons name="people-outline" size={24} color={color} />,
          }}
        />
      )}
      
    </Tabs>
  );
}