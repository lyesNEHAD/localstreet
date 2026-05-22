import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ArtworkGrid } from '@/components/ArtworkGrid';
import { EmptyState } from '@/components/EmptyState';
import { Header } from '@/components/Header';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { observeArtworks, likeArtwork } from '@/services/artworks-service';
import { observeAuthState, type AuthUser } from '@/services/firebases-auth';
import type { Artwork } from '@/types/artwork';
import { urbanColors, urbanFonts } from '@/components/urban-canvas-ui';

export default function HomeScreen() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const unsubscribe = observeAuthState((nextUser) => setUser(nextUser));
    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubscribe = observeArtworks({
      onNext: (nextArtworks) => {
        setArtworks(nextArtworks);
        setIsLoading(false);
        setIsRefreshing(false);
        setError('');
      },
      onError: (firestoreError) => {
        setError(firestoreError.message);
        setIsLoading(false);
        setIsRefreshing(false);
      },
    });

    return unsubscribe;
  }, []);

  const refreshFeed = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 650);
  };

  const handleLike = async (artwork: Artwork) => {
    if (!user) {
      Alert.alert('Authentication required', 'Please sign in before liking artworks.');
      return;
    }

    try {
      await likeArtwork(artwork.id, user.uid);
    } catch {
      Alert.alert('Unable to like artwork', 'Please check your connection and try again.');
    }
  };

  const header = (
    <View>
      <Header title="Street art feed" subtitle="Discover public artworks from the global wall." />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {isLoading ? (
        <>
          {header}
          <LoadingSkeleton />
        </>
      ) : (
        <ArtworkGrid
          artworks={artworks}
          currentUserId={user?.uid}
          refreshing={isRefreshing}
          onRefresh={refreshFeed}
          onLike={handleLike}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <EmptyState
              icon="explore"
              title="No street art found"
              message="Be the first to publish artwork on the My Artwork tab."
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: urbanColors.paper,
  },
  error: {
    marginHorizontal: 20,
    marginBottom: 12,
    color: urbanColors.accent,
    fontFamily: urbanFonts.bodyBold,
    fontSize: 13,
  },
});
