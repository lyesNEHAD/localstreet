import { hasArtworkFormErrors, sanitizeText, validateArtworkForm } from '@/utils/artwork-form';

describe('artwork form utilities', () => {
  it('sanitizes text safely', () => {
    expect(sanitizeText('  Neon    Alley  ')).toBe('Neon Alley');
  });

  it('rejects invalid artwork submissions', () => {
    const errors = validateArtworkForm({
      imageUri: '',
      title: 'No',
    });

    expect(errors.imageUri).toBe('Select or capture an artwork photo.');
    expect(errors.title).toBe('Title must contain at least 3 characters.');
    expect(hasArtworkFormErrors(errors)).toBe(true);
  });

  it('accepts valid artwork submissions', () => {
    const errors = validateArtworkForm({
      imageUri: 'file:///wall.jpg',
      title: 'Neon Alley',
    });

    expect(hasArtworkFormErrors(errors)).toBe(false);
  });
});