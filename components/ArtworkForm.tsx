import * as Location from 'expo-location';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import type { ComponentProps } from 'react';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { UploadButton } from './UploadButton';
import { Glyph, PrimaryButton, urbanColors, urbanFonts } from './urban-canvas-ui';
import type { Artwork, ArtworkDraft, ArtworkFormErrors, ArtworkFormValues } from '@/types/artwork';
import { validateArtworkForm, hasArtworkFormErrors, sanitizeText } from '@/utils/artwork-form';

const initialValues: ArtworkFormValues = {
  imageUri: '',
  title: '',
};

export function ArtworkForm({
  initialArtwork,
  isSubmitting,
  uploadProgress,
  onSubmit,
  onCancel,
}: {
  initialArtwork?: Artwork;
  isSubmitting: boolean;
  uploadProgress: number;
  onSubmit: (draft: ArtworkDraft) => Promise<void>;
  onCancel: () => void;
}) {
  const [currentLocation, setCurrentLocation] = useState<ArtworkDraft['location'] | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  const defaultValues = useMemo<ArtworkFormValues>(
    () =>
      initialArtwork
        ? {
            imageUri: '',
            title: initialArtwork.title,
          }
        : initialValues,
    [initialArtwork],
  );
  const [values, setValues] = useState<ArtworkFormValues>(defaultValues);
  const [errors, setErrors] = useState<ArtworkFormErrors>({});

  const imagePreview = values.imageUri || initialArtwork?.imageUrl;

  useEffect(() => {
    setValues(defaultValues);
    setErrors({});
  }, [defaultValues]);

  useEffect(() => {
    let canceled = false;

    const initLocation = async () => {
      if (initialArtwork?.location) {
        setCurrentLocation(initialArtwork.location);
        setIsGettingLocation(false);
        setErrors((current) => ({ ...current, location: undefined }));
        return;
      }

      setCurrentLocation(null);
      setIsGettingLocation(true);

      try {
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== 'granted') {
          if (!canceled) {
            setErrors((current) => ({
              ...current,
              location: 'Location permission is required to add artwork.',
            }));
          }
          return;
        }

        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        if (!canceled) {
          let city = '';

          try {
            const reverseGeocode = await Location.reverseGeocodeAsync({
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            });

            if (reverseGeocode.length > 0) {
              const address = reverseGeocode[0];
              city = address.city || address.subregion || address.region || '';
            }
          } catch {
            city = '';
          }

          setCurrentLocation({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            city: city || undefined,
          });
          setErrors((current) => ({ ...current, location: undefined }));
        }
      } catch {
        if (!canceled) {
          setErrors((current) => ({
            ...current,
            location: 'Unable to detect your location. Check GPS and try again.',
          }));
        }
      } finally {
        if (!canceled) {
          setIsGettingLocation(false);
        }
      }
    };

    initLocation();
    return () => {
      canceled = true;
    };
  }, [initialArtwork]);

  const updateValue = (key: keyof ArtworkFormValues, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const pickImage = async (source: 'camera' | 'library') => {
    const permission =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      setErrors((current) => ({
        ...current,
        imageUri: 'Photo permission is required to upload artwork.',
      }));
      return;
    }

    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            quality: 0.82,
            mediaTypes: ['images'],
          })
        : await ImagePicker.launchImageLibraryAsync({
            allowsEditing: true,
            quality: 0.82,
            mediaTypes: ['images'],
          });

    if (!result.canceled) {
      updateValue('imageUri', result.assets[0].uri);
      setErrors((current) => ({ ...current, imageUri: undefined }));
    }
  };

  const submit = async () => {
    const validationErrors = validateArtworkForm({
      ...values,
      imageUri: values.imageUri || initialArtwork?.imageUrl || '',
    });

    setErrors(validationErrors);

    if (hasArtworkFormErrors(validationErrors)) {
      return;
    }

    if (!currentLocation) {
      setErrors((current) => ({
        ...current,
        location: 'Location is required to add artwork.',
      }));
      return;
    }

    await onSubmit({
      imageUri: values.imageUri,
      title: sanitizeText(values.title),
      location: currentLocation,
    });
  };

  return (
    <View style={styles.shell}>
      <View style={styles.header}>
        <Text style={styles.title}>{initialArtwork ? 'Edit artwork' : 'Add artwork'}</Text>
        <Pressable onPress={onCancel} style={styles.closeButton}>
          <Glyph name="close" color={urbanColors.black} size={22} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}>
        <View style={styles.preview}>
          {imagePreview ? (
            <Image source={{ uri: imagePreview }} style={styles.previewImage} contentFit="cover" />
          ) : (
            <View style={styles.previewPlaceholder}>
              <Glyph name="add-a-photo" color={urbanColors.deepPurple} size={36} />
              <Text style={styles.previewText}>Capture or select street art</Text>
            </View>
          )}
        </View>
        {errors.imageUri ? <Text style={styles.error}>{errors.imageUri}</Text> : null}

        <View style={styles.uploadRow}>
          <UploadButton label="Camera" icon="photo-camera" onPress={() => pickImage('camera')} />
          <UploadButton label="Gallery" icon="photo-library" onPress={() => pickImage('library')} />
        </View>

        <FormInput
          label="Artwork title"
          value={values.title}
          error={errors.title}
          onChangeText={(value) => updateValue('title', value)}
          placeholder="Neon Alley"
          testID="artwork-title"
        />

        {isGettingLocation ? (
          <View style={styles.locationRow}>
            <ActivityIndicator color={urbanColors.accent} size="small" />
            <Text style={styles.locationText}>Getting your location...</Text>
          </View>
        ) : currentLocation ? (
          <View style={styles.locationRow}>
            <Glyph name="my-location" color={urbanColors.accent} size={18} />
            <Text style={styles.locationText}>
              {currentLocation.city || `${currentLocation.latitude.toFixed(4)}, ${currentLocation.longitude.toFixed(4)}`}
            </Text>
          </View>
        ) : (
          <View style={styles.locationRow}>
            <Glyph name="error" color={urbanColors.accent} size={18} />
            <Text style={styles.locationText}>Location permission required</Text>
          </View>
        )}
        {errors.location ? <Text style={styles.error}>{errors.location}</Text> : null}

        {isSubmitting ? (
          <View style={styles.progressBlock}>
            <ActivityIndicator color={urbanColors.accent} />
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${Math.round(uploadProgress * 100)}%` }]} />
            </View>
            <Text style={styles.progressText}>{Math.round(uploadProgress * 100)}% uploaded</Text>
          </View>
        ) : null}

        <PrimaryButton
          label={initialArtwork ? 'Save artwork' : 'Publish artwork'}
          onPress={isSubmitting ? undefined : submit}
          icon="cloud-upload"
        />
      </ScrollView>
    </View>
  );
}

function FormInput({
  label,
  error,
  minHeight,
  ...inputProps
}: {
  label: string;
  error?: string;
  minHeight?: number;
} & ComponentProps<typeof TextInput>) {
  return (
    <View style={styles.inputBlock}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={urbanColors.gray400}
        style={[styles.input, minHeight ? { minHeight, textAlignVertical: 'top' } : null]}
        {...inputProps}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: urbanColors.paper,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: urbanColors.black,
    fontFamily: urbanFonts.bodyBold,
    fontSize: 24,
  },
  closeButton: {
    width: 42,
    height: 42,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    gap: 14,
  },
  preview: {
    height: 220,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#f2eafd',
  },
  previewText: {
    color: urbanColors.deepPurple,
    fontFamily: urbanFonts.bodyBold,
    fontSize: 14,
  },
  uploadRow: {
    flexDirection: 'row',
    gap: 12,
  },
  inputBlock: {
    gap: 7,
  },
  label: {
    color: urbanColors.black,
    fontFamily: urbanFonts.bodyBold,
    fontSize: 13,
  },
  input: {
    minHeight: 50,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: urbanColors.gray200,
    backgroundColor: '#ffffff',
    color: urbanColors.black,
    fontFamily: urbanFonts.body,
    fontSize: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  error: {
    color: urbanColors.accent,
    fontFamily: urbanFonts.bodyBold,
    fontSize: 12,
  },
  progressBlock: {
    alignItems: 'center',
    gap: 9,
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: urbanColors.gray200,
  },
  progressFill: {
    height: '100%',
    backgroundColor: urbanColors.accent,
  },
  progressText: {
    color: urbanColors.gray600,
    fontFamily: urbanFonts.bodyBold,
    fontSize: 12,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  locationText: {
    color: urbanColors.gray600,
    fontFamily: urbanFonts.body,
    fontSize: 13,
  },
});
