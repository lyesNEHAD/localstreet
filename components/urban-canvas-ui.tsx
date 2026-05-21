import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ComponentProps } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
  type ViewStyle,
} from 'react-native';

export const urbanColors = {
  black: '#0a0a0a',
  white: '#fffafb',
  accent: '#f72585',
  pink: '#f72585',
  purple: '#7209b7',
  deepPurple: '#3a0ca3',
  cyan: '#4cc9f0',
  gray100: '#f7f2f8',
  gray200: '#e7ddea',
  gray400: '#a0a09a',
  gray600: '#606060',
  paper: '#fbf8fc',
};

export type MaterialIconName = ComponentProps<typeof MaterialIcons>['name'];

export const urbanFonts = {
  body: 'Quicksand_500Medium',
  bodyBold: 'Quicksand_700Bold',
  marker: 'PermanentMarker_400Regular',
};

export function Glyph({
  name,
  color = urbanColors.black,
  size = 20,
}: {
  name: MaterialIconName;
  color?: string;
  size?: number;
}) {
  return <MaterialIcons name={name} color={color} size={size} />;
}

export function StatusBarMock({ light = false }: { light?: boolean }) {
  const color = light ? '#ffffff' : urbanColors.black;

  return (
    <View style={styles.statusBar}>
      <Text style={[styles.statusText, { color }]}>9:41</Text>
      <View style={styles.statusRight}>
        <Text style={[styles.statusText, { color }]}>||||</Text>
        <Text style={[styles.statusText, { color }]}>WiFi</Text>
        <Glyph name="battery-full" color={color} size={15} />
      </View>
    </View>
  );
}

export function BrandMark({
  compact = false,
  dark = false,
}: {
  compact?: boolean;
  dark?: boolean;
}) {
  return (
    <View style={[styles.brandMark, compact && styles.brandMarkCompact, dark && styles.brandMarkDark]}>
      <Glyph
        name="navigation"
        color="#ffffff"
        size={compact ? 21 : 34}
      />
    </View>
  );
}

export function AuthField({
  label,
  icon,
  dark = false,
  style,
  ...inputProps
}: TextInputProps & {
  label?: string;
  icon: MaterialIconName;
  dark?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.fieldBlock, style]}>
      {label ? <Text style={[styles.fieldLabel, dark && styles.fieldLabelDark]}>{label}</Text> : null}
      <View style={[styles.fieldShell, dark ? styles.fieldShellDark : styles.fieldShellLight]}>
        <Glyph name={icon} color={dark ? 'rgba(255,255,255,0.35)' : urbanColors.gray400} />
        <TextInput
          placeholderTextColor={dark ? 'rgba(255,255,255,0.3)' : urbanColors.gray400}
          style={[styles.fieldInput, dark && styles.fieldInputDark]}
          {...inputProps}
        />
      </View>
    </View>
  );
}

export function PrimaryButton({
  label,
  icon = 'arrow-forward',
  tone = 'accent',
  onPress,
  style,
}: {
  label: string;
  icon?: MaterialIconName;
  tone?: 'accent' | 'dark' | 'pink';
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const isDark = true;
  const backgroundColor =
    tone === 'dark' ? urbanColors.black : tone === 'pink' ? urbanColors.pink : urbanColors.accent;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryButton,
        { backgroundColor },
        pressed && styles.pressed,
        style,
      ]}>
      <Text style={[styles.primaryButtonText, isDark && styles.primaryButtonTextLight]}>{label}</Text>
      <Glyph name={icon} color={isDark ? '#ffffff' : urbanColors.black} size={18} />
    </Pressable>
  );
}

export function SectionHeader({
  title,
  action,
}: {
  title: string;
  action?: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? <Text style={styles.sectionAction}>{action}</Text> : null}
    </View>
  );
}

export function ArtThumb({
  icon,
  tone,
  size = 52,
}: {
  icon: MaterialIconName;
  tone: 'night' | 'sunset' | 'aqua' | 'violet';
  size?: number;
}) {
  return (
    <View
      style={[
        styles.thumb,
        thumbToneStyles[tone],
        {
          width: size,
          height: size,
          borderRadius: Math.max(10, size * 0.22),
        },
      ]}>
      <Glyph name={icon} color="#ffffff" size={Math.round(size * 0.48)} />
    </View>
  );
}

export function BottomNav({
  active,
  items,
}: {
  active: string;
  items: { label: string; icon: MaterialIconName; onPress?: () => void }[];
}) {
  return (
    <View style={styles.bottomNav}>
      {items.map((item) => {
        const isActive = item.label === active;

        return (
          <Pressable
            key={item.label}
            onPress={item.onPress}
            style={({ pressed }) => [
              styles.navItem,
              isActive && styles.navItemActive,
              pressed && styles.pressed,
            ]}>
            <Glyph name={item.icon} color={isActive ? urbanColors.purple : urbanColors.gray400} />
            <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  statusBar: {
    height: 34,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: urbanFonts.bodyBold,
  },
  brandMark: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: urbanColors.accent,
    shadowColor: urbanColors.accent,
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  brandMarkCompact: {
    width: 44,
    height: 44,
    borderRadius: 12,
    shadowOpacity: 0,
    elevation: 0,
  },
  brandMarkDark: {
    backgroundColor: urbanColors.deepPurple,
  },
  fieldBlock: {
    width: '100%',
    gap: 6,
  },
  fieldLabel: {
    color: urbanColors.gray600,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: urbanFonts.bodyBold,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  fieldLabelDark: {
    color: 'rgba(255,255,255,0.55)',
  },
  fieldShell: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 13,
  },
  fieldShellDark: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderColor: 'rgba(255,255,255,0.1)',
  },
  fieldShellLight: {
    backgroundColor: urbanColors.gray100,
    borderColor: urbanColors.gray200,
  },
  fieldInput: {
    flex: 1,
    color: urbanColors.black,
    fontSize: 14,
    fontFamily: urbanFonts.body,
    paddingVertical: 0,
  },
  fieldInputDark: {
    color: '#ffffff',
  },
  primaryButton: {
    width: '100%',
    minHeight: 50,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  primaryButtonText: {
    color: urbanColors.black,
    fontSize: 15,
    fontWeight: '800',
    fontFamily: urbanFonts.bodyBold,
    letterSpacing: 0.4,
  },
  primaryButtonTextLight: {
    color: '#ffffff',
  },
  sectionHeader: {
    paddingHorizontal: 18,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: urbanColors.black,
    fontSize: 18,
    fontWeight: '900',
    fontFamily: urbanFonts.bodyBold,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
  },
  sectionAction: {
    color: urbanColors.purple,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: urbanFonts.bodyBold,
  },
  thumb: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomNav: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: 72,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: urbanColors.gray200,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: 10,
    paddingHorizontal: 5,
  },
  navItem: {
    minWidth: 54,
    borderRadius: 12,
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 7,
  },
  navItemActive: {
    backgroundColor: 'rgba(114,9,183,0.09)',
  },
  navLabel: {
    color: urbanColors.gray400,
    fontSize: 10,
    fontWeight: '700',
    fontFamily: urbanFonts.bodyBold,
  },
  navLabelActive: {
    color: urbanColors.purple,
  },
  pressed: {
    opacity: 0.72,
  },
});

const thumbToneStyles = StyleSheet.create({
  night: {
    backgroundColor: urbanColors.deepPurple,
  },
  sunset: {
    backgroundColor: urbanColors.pink,
  },
  aqua: {
    backgroundColor: urbanColors.cyan,
  },
  violet: {
    backgroundColor: urbanColors.purple,
  },
});
