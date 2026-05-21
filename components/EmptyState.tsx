import { StyleSheet, Text, View } from 'react-native';

import { Glyph, type MaterialIconName, urbanColors, urbanFonts } from './urban-canvas-ui';

export function EmptyState({
  icon = 'auto-awesome',
  title,
  message,
}: {
  icon?: MaterialIconName;
  title: string;
  message: string;
}) {
  return (
    <View style={styles.container}>
      <View style={styles.iconShell}>
        <Glyph name={icon} color="#ffffff" size={32} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 30,
    paddingVertical: 46,
    alignItems: 'center',
  },
  iconShell: {
    width: 70,
    height: 70,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: urbanColors.deepPurple,
    marginBottom: 16,
  },
  title: {
    color: urbanColors.black,
    fontFamily: urbanFonts.bodyBold,
    fontSize: 20,
    textAlign: 'center',
  },
  message: {
    color: urbanColors.gray600,
    fontFamily: urbanFonts.body,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
  },
});
