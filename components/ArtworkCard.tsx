import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Artwork } from '@/types/artwork';
import { formatArtworkDate } from '@/utils/artwork-form';
import { Glyph, urbanColors, urbanFonts } from './urban-canvas-ui';

export function ArtworkCard({
  artwork,
  onLike,
  onDetails,
  onEdit,
  onDelete,
  compact = false,
}: {
  artwork: Artwork;
  onLike?: (artwork: Artwork) => void;
  onDetails?: (artwork: Artwork) => void;
  onEdit?: (artwork: Artwork) => void;
  onDelete?: (artwork: Artwork) => void;
  compact?: boolean;
}) {
  const createdAt = artwork.createdAt instanceof Date ? artwork.createdAt : artwork.createdAt.toDate();
  const locationText = artwork.location.city || `${artwork.location.latitude.toFixed(2)}, ${artwork.location.longitude.toFixed(2)}`;

  return (
    <View style={[styles.card, compact && styles.compactCard]} testID="artwork-card">
      <Image
        source={{ uri: artwork.imageUrl }}
        style={[styles.image, compact && styles.compactImage]}
        contentFit="cover"
        transition={180}
      />
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <View style={styles.titleBlock}>
            <Text style={styles.title} numberOfLines={1}>
              {artwork.title}
            </Text>
            <Text style={styles.meta} numberOfLines={1}>
              {locationText}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => onLike?.(artwork)}
            style={({ pressed }) => [styles.likeButton, pressed && styles.pressed]}>
            <Glyph name="favorite" color={urbanColors.accent} size={20} />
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
          {onDetails ? (
            <Pressable onPress={() => onDetails(artwork)} style={styles.secondaryAction}>
              <Text style={styles.secondaryActionText}>View details</Text>
            </Pressable>
          ) : null}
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
    alignItems: 'flex-start',
    gap: 12,
  },
  titleBlock: {
    flex: 1,
  },
  title: {
    color: urbanColors.black,
    fontFamily: urbanFonts.marker,
    fontSize: 22,
    lineHeight: 27,
  },
  meta: {
    color: urbanColors.gray600,
    fontFamily: urbanFonts.bodyBold,
    fontSize: 13,
    marginTop: 2,
  },
  likeButton: {
    width: 42,
    height: 42,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff0f6',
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