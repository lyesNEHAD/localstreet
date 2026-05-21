import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet } from 'react-native';

import { Glyph, urbanColors, urbanFonts } from '@/components/urban-canvas-ui';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: urbanColors.accent,
        tabBarInactiveTintColor: urbanColors.gray400,
        tabBarLabelStyle: styles.tabLabel,
        tabBarStyle: styles.tabBar,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <Glyph name="dashboard" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="my-artwork"
        options={{
          title: 'My Artwork',
          tabBarIcon: ({ color, size }) => <Glyph name="collections" color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: Platform.select({ ios: 84, default: 72 }),
    paddingTop: 8,
    paddingBottom: Platform.select({ ios: 24, default: 12 }),
    borderTopWidth: 0,
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: -8 },
    elevation: 16,
  },
  tabLabel: {
    fontFamily: urbanFonts.bodyBold,
    fontSize: 12,
  },
});
