import { Pressable, StyleSheet, Text } from 'react-native';

import { Glyph, type MaterialIconName, urbanColors, urbanFonts } from './urban-canvas-ui';

export function UploadButton({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: MaterialIconName;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Glyph name={icon} color={urbanColors.deepPurple} size={22} />
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: urbanColors.gray200,
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: {
    color: urbanColors.deepPurple,
    fontFamily: urbanFonts.bodyBold,
    fontSize: 13,
  },
  pressed: {
    opacity: 0.72,
  },
});
