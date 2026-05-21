import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

import { Glyph, type MaterialIconName, urbanColors, urbanFonts } from './urban-canvas-ui';

export function FloatingActionButton({
  label,
  icon = 'add-a-photo',
  onPress,
  style,
}: {
  label: string;
  icon?: MaterialIconName;
  onPress: () => void;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, style]}>
      <Glyph name={icon} color="#ffffff" size={22} />
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: 20,
    bottom: 22,
    minHeight: 56,
    borderRadius: 28,
    paddingHorizontal: 18,
    backgroundColor: urbanColors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: urbanColors.accent,
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  label: {
    color: '#ffffff',
    fontFamily: urbanFonts.bodyBold,
    fontSize: 14,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.86,
  },
});
