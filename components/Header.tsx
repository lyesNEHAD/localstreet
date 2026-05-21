import { StyleSheet, Text, View } from 'react-native';

import { BrandMark, urbanColors, urbanFonts } from './urban-canvas-ui';

export function Header({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.eyebrow}>LocalStreetArt</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      <BrandMark compact dark />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  eyebrow: {
    color: urbanColors.accent,
    fontFamily: urbanFonts.marker,
    fontSize: 17,
  },
  title: {
    color: urbanColors.black,
    fontFamily: urbanFonts.bodyBold,
    fontSize: 29,
    lineHeight: 35,
  },
  subtitle: {
    color: urbanColors.gray600,
    fontFamily: urbanFonts.body,
    fontSize: 13,
    marginTop: 3,
  },
});
