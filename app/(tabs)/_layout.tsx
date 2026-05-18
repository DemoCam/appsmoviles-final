import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          borderTopColor: '#e0e0e0',
          borderTopWidth: 1,
          backgroundColor: '#f9f9f9',
          paddingBottom: Platform.OS === 'ios' ? 20 : 10,
          paddingTop: 10,
        },
        tabBarLabelStyle: {
          fontSize: 12,
        },
        tabBarShowIcon: false,
        headerShown: true,
        headerStyle: {
          backgroundColor: '#007AFF',
          borderBottomColor: '#006ADF',
          borderBottomWidth: 1,
        },
        headerTintColor: 'white',
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 18,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Documentos',
          tabBarLabel: 'Documentos',
          headerTitle: 'Mis Documentos',
        }}
      />
      <Tabs.Screen
        name="scan"
        options={{
          title: 'Escanear',
          tabBarLabel: 'Escanear',
          headerTitle: 'Escanear Documento',
        }}
      />
    </Tabs>
  );
}
