import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import type { ReactElement } from 'react';

import { ArtworkCard } from './ArtworkCard';
import type { Artwork } from '@/types/artwork';
import { urbanColors } from './urban-canvas-ui';

export function ArtworkGrid({
  artworks,
  refreshing,
  onRefresh,
  onLike,
  onDetails,
  onEdit,
  onDelete,
  ListHeaderComponent,
  ListEmptyComponent,
}: {
  artworks: Artwork[];
  refreshing?: boolean;
  onRefresh?: () => void;
  onLike?: (artwork: Artwork) => void;
  onDetails?: (artwork: Artwork) => void;
  onEdit?: (artwork: Artwork) => void;
  onDelete?: (artwork: Artwork) => void;
  ListHeaderComponent?: ReactElement;
  ListEmptyComponent?: ReactElement;
}) {
  return (
    <FlatList
      data={artworks}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <ArtworkCard
          artwork={item}
          onLike={onLike}
          onDetails={onDetails}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={ListEmptyComponent}
      contentContainerStyle={[styles.content, artworks.length === 0 && styles.emptyContent]}
      showsVerticalScrollIndicator={false}
      removeClippedSubviews
      initialNumToRender={5}
      maxToRenderPerBatch={6}
      windowSize={8}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={Boolean(refreshing)}
            onRefresh={onRefresh}
            tintColor={urbanColors.accent}
            colors={[urbanColors.accent]}
          />
        ) : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 24,
  },
  emptyContent: {
    flexGrow: 1,
  },
  separator: {
    height: 18,
  },
});
