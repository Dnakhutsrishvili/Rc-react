import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RenderList from '../../components/RenderList';
import type { Character } from '../../types/character';

const createMockCharacter = (overrides?: Partial<Character>): Character => ({
  id: 1,
  name: 'Rick',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth', url: '' },
  location: { name: 'Earth', url: '' },
  image: 'https://example.com/rick.jpg',
  episode: [],
  url: '',
  created: '',
  ...overrides,
});

const mockCharacters = [
  createMockCharacter({
    id: 1,
    name: 'Rick',
    image: 'https://example.com/rick.jpg',
  }),
  createMockCharacter({
    id: 2,
    name: 'Morty',
    image: 'https://example.com/morty.jpg',
  }),
];

const renderList = (
  data: Character[] | null = mockCharacters,
  next: string | null = null,
  prev: string | null = null
) => {
  const mockLoadNext = vi.fn();
  const mockLoadPrev = vi.fn();

  render(
    <RenderList
      data={data}
      loadNext={mockLoadNext}
      loadPrev={mockLoadPrev}
      next={next}
      prev={prev}
    />
  );

  return { mockLoadNext, mockLoadPrev };
};

describe('RenderList Component', () => {
  it('should render table with correct headers', () => {
    renderList();

    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('status')).toBeInTheDocument();
    expect(screen.getByText('species')).toBeInTheDocument();
    expect(screen.getByText('image')).toBeInTheDocument();
  });

  it('should render correct number of rows', () => {
    renderList();

    const rows = screen.getAllByRole('row');
    expect(rows).toHaveLength(3);
  });

  it('should display character data correctly', () => {
    renderList();

    expect(screen.getByText('Rick')).toBeInTheDocument();
    expect(screen.getByText('Morty')).toBeInTheDocument();
    expect(screen.getAllByText('Alive')).toHaveLength(2);
    expect(screen.getAllByText('Human')).toHaveLength(2);
  });

  it('should render character images', () => {
    renderList();

    const images = screen.getAllByRole('img');
    expect(images).toHaveLength(2);
    expect(images[0]).toHaveAttribute('src', 'https://example.com/rick.jpg');
    expect(images[1]).toHaveAttribute('src', 'https://example.com/morty.jpg');
  });

  it('should render pagination buttons', () => {
    renderList(
      mockCharacters,
      'https://example.com/next',
      'https://example.com/prev'
    );

    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Prev' })).toBeInTheDocument();
  });

  it('should disable Next button when next is null', () => {
    renderList(mockCharacters, null, 'https://example.com/prev');

    const nextButton = screen.getByRole('button', { name: 'Next' });
    expect(nextButton).toBeDisabled();
  });

  it('should disable Prev button when prev is null', () => {
    renderList(mockCharacters, 'https://example.com/next', null);

    const prevButton = screen.getByRole('button', { name: 'Prev' });
    expect(prevButton).toBeDisabled();
  });

  it('should call loadNext when Next button is clicked', async () => {
    const user = userEvent.setup();
    const { mockLoadNext } = renderList(
      mockCharacters,
      'https://example.com/next',
      null
    );

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(mockLoadNext).toHaveBeenCalledTimes(1);
  });

  it('should call loadPrev when Prev button is clicked', async () => {
    const user = userEvent.setup();
    const { mockLoadPrev } = renderList(
      mockCharacters,
      null,
      'https://example.com/prev'
    );

    await user.click(screen.getByRole('button', { name: 'Prev' }));

    expect(mockLoadPrev).toHaveBeenCalledTimes(1);
  });

  it('should handle empty data array', () => {
    renderList([]);

    const rows = screen.getAllByRole('row');
    expect(rows).toHaveLength(1);
  });

  it('should handle null data gracefully', () => {
    renderList(null);

    const rows = screen.getAllByRole('row');
    expect(rows).toHaveLength(1);
  });

  it('should render single character correctly', () => {
    renderList([mockCharacters[0]], 'https://example.com/next', null);

    expect(screen.getByText('Rick')).toBeInTheDocument();
    const rows = screen.getAllByRole('row');
    expect(rows).toHaveLength(2);
  });
});
