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
  const title = sanitizeText(values.title);

  if (!values.imageUri) {
    errors.imageUri = 'Select or capture an artwork photo.';
  }

  if (!title) {
    errors.title = 'Title is required.';
  } else if (title.length < 3) {
    errors.title = 'Title must contain at least 3 characters.';
  } else if (title.length > 80) {
    errors.title = 'Title must stay under 80 characters.';
  }

  return errors;
}

export function hasArtworkFormErrors(errors: ArtworkFormErrors): boolean {
  return Object.values(errors).some(Boolean);
}