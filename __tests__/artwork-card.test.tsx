import { fireEvent, render } from '@testing-library/react-native';

import { ArtworkCard } from '@/components/ArtworkCard';
import type { Artwork } from '@/types/artwork';

const artwork: Artwork = {
  id: 'artwork-1',
  imageUrl: 'https://example.com/wall.jpg',
  title: 'Neon Alley',
  createdAt: new Date('2026-05-01T12:00:00.000Z'),
  userId: 'user-1',
  likes: 12,
  views: 42,
  location: {
    latitude: 52.52,
    longitude: 13.405,
    city: 'Berlin',
  },
};

describe('ArtworkCard', () => {
  it('renders artwork content', () => {
    const { getByText } = render(<ArtworkCard artwork={artwork} />);

    expect(getByText('Neon Alley')).toBeTruthy();
    expect(getByText('Berlin')).toBeTruthy();
  });

  it('calls management actions', () => {
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    const { getByText } = render(
      <ArtworkCard artwork={artwork} onEdit={onEdit} onDelete={onDelete} />,
    );

    fireEvent.press(getByText('Edit'));
    fireEvent.press(getByText('Delete'));

    expect(onEdit).toHaveBeenCalledWith(artwork);
    expect(onDelete).toHaveBeenCalledWith(artwork);
  });
});