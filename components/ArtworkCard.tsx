import { Image } from 'expo-image';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Artwork } from '@/types/artwork';
import { formatArtworkDate } from '@/utils/artwork-form';
import { Glyph, urbanColors, urbanFonts } from './urban-canvas-ui';

export function ArtworkCard({
  artwork,
  currentUserId,
  onLike,
  onEdit,
  onDelete,
  compact = false,
}: {
  artwork: Artwork;
  currentUserId?: string;
  onLike?: (artwork: Artwork) => void;
  onEdit?: (artwork: Artwork) => void;
  onDelete?: (artwork: Artwork) => void;
  compact?: boolean;
}) {
  const createdAt = artwork.createdAt instanceof Date ? artwork.createdAt : artwork.createdAt.toDate();
  const hasLiked = Boolean(currentUserId && artwork.likedBy.includes(currentUserId));

  const openMap = async () => {
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${artwork.location.latitude},${artwork.location.longitude}`;

    try {
      const supported = await Linking.canOpenURL(mapsUrl);
      if (!supported) {
        Alert.alert('Map unavailable', 'No map application is available on this device.');
        return;
      }

      await Linking.openURL(mapsUrl);
    } catch {
      Alert.alert('Map unavailable', 'Unable to open the map right now.');
    }
  };

  return (
    <View style={[styles.card, compact && styles.compactCard]} testID="artwork-card">
      <View style={styles.imageFrame}>
        <Image
          source={{ uri: artwork.imageUrl }}
          style={[styles.image, compact && styles.compactImage]}
          contentFit="cover"
          transition={180}
        />
        <View style={styles.usernameBadge}>
          <Text style={styles.usernameText} numberOfLines={1}>
            @{artwork.username}
          </Text>
        </View>
        <Pressable onPress={openMap} style={styles.mapButton} accessibilityRole="button">
          <Glyph name="map" color="#ffffff" size={18} />
        </Pressable>
      </View>
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.meta} numberOfLines={1}>
            @{artwork.username}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => onLike?.(artwork)}
            style={({ pressed }) => [styles.likeButton, hasLiked && styles.likeButtonActive, pressed && styles.pressed]}>
            <Glyph name={hasLiked ? 'favorite' : 'favorite-border'} color={urbanColors.accent} size={20} />
          </Pressable>
        </View>

        <View style={styles.footer}>
          <View style={styles.statRow}>
            <Glyph name="favorite-border" color={urbanColors.gray400} size={16} />
            <Text style={styles.statText}>{artwork.likes}</Text>
            <Glyph name="visibility" color={urbanColors.gray400} size={16} />
            <Text style={styles.statText}>{artwork.views ?? 0}</Text>
          </View>
          <Text style={styles.date}>{formatArtworkDate(createdAt)}</Text>
        </View>

        <View style={styles.actions}>
          {onEdit ? (
            <Pressable onPress={() => onEdit(artwork)} style={styles.secondaryAction}>
              <Text style={styles.secondaryActionText}>Edit</Text>
            </Pressable>
          ) : null}
          {onDelete ? (
            <Pressable onPress={() => onDelete(artwork)} style={styles.deleteAction}>
              <Text style={styles.deleteActionText}>Delete</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 12 },
    elevation: 4,
  },
  compactCard: {
    marginHorizontal: 0,
  },
  imageFrame: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 260,
    backgroundColor: urbanColors.gray200,
  },
  compactImage: {
    height: 190,
  },
  content: {
    padding: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  usernameBadge: {
    position: 'absolute',
    left: 16,
    bottom: 16,
    maxWidth: '78%',
    borderRadius: 999,
    backgroundColor: 'rgba(10, 10, 10, 0.72)',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  usernameText: {
    color: '#ffffff',
    fontFamily: urbanFonts.bodyBold,
    fontSize: 13,
  },
  mapButton: {
    position: 'absolute',
    right: 14,
    top: 14,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 10, 10, 0.62)',
  },
  meta: {
    flex: 1,
    color: urbanColors.black,
    fontFamily: urbanFonts.marker,
    fontSize: 20,
    lineHeight: 24,
  },
  likeButton: {
    width: 42,
    height: 42,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff0f6',
  },
  likeButtonActive: {
    backgroundColor: '#ffd6e8',
  },
  footer: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statText: {
    color: urbanColors.gray600,
    fontFamily: urbanFonts.bodyBold,
    fontSize: 12,
    marginRight: 8,
  },
  date: {
    color: urbanColors.gray400,
    fontFamily: urbanFonts.body,
    fontSize: 12,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
  },
  secondaryAction: {
    borderRadius: 14,
    backgroundColor: urbanColors.gray100,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  secondaryActionText: {
    color: urbanColors.deepPurple,
    fontFamily: urbanFonts.bodyBold,
    fontSize: 12,
  },
  deleteAction: {
    marginLeft: 'auto',
    borderRadius: 14,
    backgroundColor: '#fff0f6',
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  deleteActionText: {
    color: urbanColors.accent,
    fontFamily: urbanFonts.bodyBold,
    fontSize: 12,
  },
  pressed: {
    opacity: 0.72,
  },
});
