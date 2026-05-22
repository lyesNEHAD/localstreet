import type { ArtworkFormErrors, ArtworkFormValues } from '@/types/artwork';

const multipleSpacesPattern = /\s+/g;

export function sanitizeText(value: string): string {
  return value.replace(multipleSpacesPattern, ' ').trim();
}

export function formatArtworkDate(value: Date): string {
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(value);
}

export function validateArtworkForm(values: ArtworkFormValues): ArtworkFormErrors {
  const errors: ArtworkFormErrors = {};

  if (!values.imageUri) {
    errors.imageUri = 'Select or capture an artwork photo.';
  }

  return errors;
}

export function hasArtworkFormErrors(errors: ArtworkFormErrors): boolean {
  return Object.values(errors).some(Boolean);
}
