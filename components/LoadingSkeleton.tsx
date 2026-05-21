import { StyleSheet, View } from 'react-native';

import { urbanColors } from './urban-canvas-ui';

export function LoadingSkeleton({ count = 4 }: { count?: number }) {
  return (
    <View style={styles.container} testID="loading-skeleton">
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={styles.card}>
          <View style={styles.image} />
          <View style={styles.lineLarge} />
          <View style={styles.lineSmall} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 14,
    gap: 16,
  },
  card: {
    borderRadius: 24,
    padding: 12,
    backgroundColor: '#ffffff',
    gap: 10,
  },
  image: {
    height: 210,
    borderRadius: 20,
    backgroundColor: urbanColors.gray200,
  },
  lineLarge: {
    width: '70%',
    height: 16,
    borderRadius: 8,
    backgroundColor: urbanColors.gray200,
  },
  lineSmall: {
    width: '46%',
    height: 12,
    borderRadius: 6,
    backgroundColor: urbanColors.gray100,
  },
});
