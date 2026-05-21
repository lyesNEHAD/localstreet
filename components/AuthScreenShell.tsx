import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark, urbanColors, urbanFonts } from './urban-canvas-ui';

export function AuthScreenShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <BrandMark />
        <Text style={styles.brand}>LocalStreetArt</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        <View style={styles.form}>{children}</View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: urbanColors.paper,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 30,
  },
  brand: {
    color: urbanColors.accent,
    fontFamily: urbanFonts.marker,
    fontSize: 26,
    marginTop: 18,
  },
  title: {
    color: urbanColors.black,
    fontFamily: urbanFonts.bodyBold,
    fontSize: 30,
    marginTop: 18,
  },
  subtitle: {
    color: urbanColors.gray600,
    fontFamily: urbanFonts.body,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  form: {
    marginTop: 28,
    gap: 12,
  },
});
