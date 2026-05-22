import { useEffect, useMemo, useState } from 'react';
import { Alert, Modal, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ArtworkForm } from '@/components/ArtworkForm';
import { ArtworkGrid } from '@/components/ArtworkGrid';
import { EmptyState } from '@/components/EmptyState';
import { FloatingActionButton } from '@/components/FloatingActionButton';
import { Header } from '@/components/Header';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import {
  createArtwork,
  deleteArtwork,
  observeUserArtworks,
  updateArtwork,
} from '@/services/artworks-service';
import {
  observeAuthState,
  signOut,
  type AuthUser,
} from '@/services/firebases-auth';
import type { Artwork, ArtworkDraft } from '@/types/artwork';
import { urbanColors, urbanFonts } from '@/components/urban-canvas-ui';

export default function MyArtworkScreen() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [editingArtwork, setEditingArtwork] = useState<Artwork | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    const unsubscribeAuth = observeAuthState((nextUser) => {
      setUser(nextUser);

      if (nextUser) {
        setIsLoading(true);
      } else {
        setArtworks([]);
        setIsLoading(false);
      }
    });

    return unsubscribeAuth;
  }, []);

  useEffect(() => {
    if (!user) {
      return undefined;
    }

    const unsubscribeArtworks = observeUserArtworks({
      userId: user.uid,
      onNext: (nextArtworks) => {
        setArtworks(nextArtworks);
        setIsLoading(false);
        setError('');
      },
      onError: (firestoreError) => {
        setError(firestoreError.message);
        setIsLoading(false);
      },
    });

    return unsubscribeArtworks;
  }, [user]);

  const stats = useMemo(
    () => ({
      artworks: artworks.length,
      likes: artworks.reduce((total, artwork) => total + artwork.likes, 0),
      views: artworks.reduce((total, artwork) => total + (artwork.views ?? 0), 0),
    }),
    [artworks],
  );

  const openCreateForm = () => {
    setEditingArtwork(undefined);
    setUploadProgress(0);
    setIsFormVisible(true);
  };

  const closeForm = () => {
    if (isSubmitting) {
      return;
    }

    setIsFormVisible(false);
    setEditingArtwork(undefined);
    setUploadProgress(0);
  };

  const submitArtwork = async (draft: ArtworkDraft) => {
    setIsSubmitting(true);
    setUploadProgress(0);

    try {
      if (editingArtwork) {
        await updateArtwork(
          editingArtwork.id,
          draft,
          editingArtwork.imageUrl,
          setUploadProgress,
        );
      } else {
        await createArtwork(draft, setUploadProgress);
      }

      setIsFormVisible(false);
      setEditingArtwork(undefined);
      setUploadProgress(0);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Please check Firebase Storage and try again.';
      Alert.alert('Upload failed', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = (artwork: Artwork) => {
    Alert.alert('Delete artwork?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteArtwork(artwork);
          } catch (error) {
            const message =
              error instanceof Error ? error.message : 'Please check your connection and try again.';
            Alert.alert('Delete failed', message);
          }
        },
      },
    ]);
  };

  const handleLogout = async () => {
    Alert.alert('Log out?', 'You will need to sign in again to access your artwork.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        onPress: async () => {
          try {
            await signOut();
          } catch {
            Alert.alert('Logout failed', 'Please try again.');
          }
        },
      },
    ]);
  };

  const header = (
    <View>
      <Header title="My Artwork" subtitle="Publish, edit, and track your street art uploads." />
      <View style={styles.statsRow}>
        <StatCard label="Artworks" value={stats.artworks} />
        <StatCard label="Likes" value={stats.likes} />
        <StatCard label="Views" value={stats.views} />
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {user && (
        <View style={styles.logoutRow}>
          <Text style={styles.logoutText} onPress={handleLogout}>
            Log out
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {isLoading ? (
        <>
          {header}
          <LoadingSkeleton count={2} />
        </>
      ) : (
        <ArtworkGrid
          artworks={artworks}
          currentUserId={user?.uid}
          onEdit={(artwork) => {
            setEditingArtwork(artwork);
            setIsFormVisible(true);
          }}
          onDelete={confirmDelete}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <EmptyState
              icon="add-a-photo"
              title="Your wall is empty"
              message="Add your first artwork photo and help map the global street art scene."
            />
          }
        />
      )}

      <FloatingActionButton label="Add artwork" onPress={openCreateForm} />

      <Modal visible={isFormVisible} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalSafeArea}>
          <ArtworkForm
            initialArtwork={editingArtwork}
            isSubmitting={isSubmitting}
            uploadProgress={uploadProgress}
            onSubmit={submitArtwork}
            onCancel={closeForm}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: urbanColors.paper,
  },
  modalSafeArea: {
    flex: 1,
    backgroundColor: urbanColors.paper,
  },
  statsRow: {
    marginHorizontal: 20,
    marginBottom: 18,
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: 20,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  statValue: {
    color: urbanColors.deepPurple,
    fontFamily: urbanFonts.bodyBold,
    fontSize: 21,
  },
  statLabel: {
    color: urbanColors.gray600,
    fontFamily: urbanFonts.body,
    fontSize: 12,
    marginTop: 2,
  },
  error: {
    marginHorizontal: 20,
    marginBottom: 12,
    color: urbanColors.accent,
    fontFamily: urbanFonts.bodyBold,
    fontSize: 13,
  },
  logoutRow: {
    marginHorizontal: 20,
    marginTop: 8,
    alignItems: 'flex-end',
  },
  logoutText: {
    color: urbanColors.accent,
    fontFamily: urbanFonts.bodyBold,
    fontSize: 14,
  },
});
