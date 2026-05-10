import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import * as apiModule from '../utils/api';

vi.mock('../../utils/api');

const mockApiRequest = vi.spyOn(apiModule, 'apiRequest');

describe('App Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  const mockCharacterData = {
    info: {
      count: 826,
      pages: 42,
      next: 'https://rickandmortyapi.com/api/character/?name=rick&page=2',
      prev: null,
    },
    results: [
      {
        id: 1,
        name: 'Rick Sanchez',
        status: 'Alive',
        species: 'Human',
        type: '',
        gender: 'Male',
        origin: {
          name: 'Earth',
          url: 'https://rickandmortyapi.com/api/location/1',
        },
        location: {
          name: 'Earth',
          url: 'https://rickandmortyapi.com/api/location/20',
        },
        image:
          'https://raw.githubusercontent.com/rickandmortyapi/rick-and-morty-api/main/docs/source/_static/rick.jpeg',
        episode: [],
        url: 'https://rickandmortyapi.com/api/character/1',
        created: '2017-11-04T18:48:46.250Z',
      },
    ],
  };

  it('should render search component on mount', () => {
    mockApiRequest.mockResolvedValue({
      info: { next: null, prev: null },
      results: [],
    });

    render(<App />);

    expect(screen.getByText('Search By Name')).toBeInTheDocument();
  });

  it('should render placeholder text in search input', () => {
    mockApiRequest.mockResolvedValue({
      info: { next: null, prev: null },
      results: [],
    });

    render(<App />);

    const input = screen.getByPlaceholderText('Wubba Lubba Dub Dub');
    expect(input).toBeInTheDocument();
  });

  it('should load search query from localStorage on mount', () => {
    localStorage.setItem('query', 'rick');
    mockApiRequest.mockResolvedValue(mockCharacterData);

    render(<App />);

    const input = screen.getByDisplayValue('rick') as HTMLInputElement;
    expect(input.value).toBe('rick');
    expect(mockApiRequest).toHaveBeenCalledWith(
      expect.stringContaining('name=rick')
    );
  });

  it('should show empty input when no localStorage query exists', () => {
    mockApiRequest.mockResolvedValue({
      info: { next: null, prev: null },
      results: [],
    });

    render(<App />);

    const input = screen.getByPlaceholderText(
      'Wubba Lubba Dub Dub'
    ) as HTMLInputElement;
    expect(input.value).toBe('');
  });

  it('should update search input when user types', async () => {
    const user = userEvent.setup();
    mockApiRequest.mockResolvedValue({
      info: { next: null, prev: null },
      results: [],
    });

    render(<App />);

    const input = screen.getByPlaceholderText('Wubba Lubba Dub Dub');
    await user.type(input, 'Morty');

    expect(input).toHaveValue('Morty');
  });

  it('should call API with trimmed search term when search button clicked', async () => {
    const user = userEvent.setup();
    mockApiRequest.mockResolvedValue(mockCharacterData);

    render(<App />);

    const input = screen.getByPlaceholderText('Wubba Lubba Dub Dub');
    const button = screen.getByRole('button', { name: 'Click' });

    await user.type(input, '  rick  ');
    await user.click(button);

    await waitFor(() => {
      expect(mockApiRequest).toHaveBeenCalledWith(
        expect.stringContaining('name=rick')
      );
    });
  });

  it('should save search term to localStorage when search is executed', async () => {
    const user = userEvent.setup();
    mockApiRequest.mockResolvedValue(mockCharacterData);

    render(<App />);

    const input = screen.getByPlaceholderText('Wubba Lubba Dub Dub');
    const button = screen.getByRole('button', { name: 'Click' });

    await user.type(input, 'rick');
    await user.click(button);

    expect(localStorage.getItem('query')).toBe('rick');
  });

  it('should trim and save search term to localStorage', async () => {
    const user = userEvent.setup();
    mockApiRequest.mockResolvedValue(mockCharacterData);

    render(<App />);

    const input = screen.getByPlaceholderText('Wubba Lubba Dub Dub');
    const button = screen.getByRole('button', { name: 'Click' });

    await user.type(input, '   morty   ');
    await user.click(button);

    expect(localStorage.getItem('query')).toBe('morty');
  });

  it('should trigger API call with search query on search button click', async () => {
    const user = userEvent.setup();
    mockApiRequest.mockResolvedValue(mockCharacterData);

    render(<App />);

    const input = screen.getByPlaceholderText('Wubba Lubba Dub Dub');
    const button = screen.getByRole('button', { name: 'Click' });

    await user.type(input, 'rick');
    await user.click(button);

    await waitFor(() => {
      expect(mockApiRequest).toHaveBeenCalledWith(
        expect.stringContaining('name=rick')
      );
    });
  });

  it('should trigger search on Enter key press', async () => {
    const user = userEvent.setup();
    mockApiRequest.mockResolvedValue(mockCharacterData);

    render(<App />);

    const input = screen.getByPlaceholderText('Wubba Lubba Dub Dub');

    await user.type(input, 'rick{Enter}');

    await waitFor(() => {
      expect(mockApiRequest).toHaveBeenCalledWith(
        expect.stringContaining('name=rick')
      );
    });
  });

  it('should display loading state while fetching', async () => {
    mockApiRequest.mockReturnValue(
      new Promise(() => {
        // Never resolve to keep loading state
      })
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Loading...')).toBeInTheDocument();
    });
  });

  it('should display "No Results Found" error message on API error', async () => {
    mockApiRequest.mockRejectedValue(new Error('Not Found'));

    render(<App />);

    await waitFor(() => {
      // DataFetcher renders its own error message before App's render prop
      expect(screen.getByText('No Results Found...')).toBeInTheDocument();
    });
  });

  it('should display search results when API returns data', async () => {
    mockApiRequest.mockResolvedValue(mockCharacterData);

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Rick Sanchez')).toBeInTheDocument();
      expect(screen.getByText('Alive')).toBeInTheDocument();
      expect(screen.getByText('Human')).toBeInTheDocument();
    });
  });

  it('should display results table with correct headers', async () => {
    mockApiRequest.mockResolvedValue(mockCharacterData);

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('status')).toBeInTheDocument();
      expect(screen.getByText('species')).toBeInTheDocument();
      expect(screen.getByText('image')).toBeInTheDocument();
    });
  });

  it('should display pagination buttons when next/prev are available', async () => {
    mockApiRequest.mockResolvedValue(mockCharacterData);

    render(<App />);

    await waitFor(() => {
      const nextButton = screen.getByRole('button', { name: 'Next' });
      expect(nextButton).toBeInTheDocument();
      expect(nextButton).not.toBeDisabled();
    });
  });

  it('should handle multiple searches sequentially', async () => {
    const user = userEvent.setup();
    const secondSearchData = {
      info: { next: null, prev: null },
      results: [
        {
          ...mockCharacterData.results[0],
          name: 'Morty Smith',
        },
      ],
    };

    // Mock initial load, first search, second search
    mockApiRequest.mockResolvedValueOnce({
      info: { next: null, prev: null },
      results: [],
    }); // Initial load
    mockApiRequest.mockResolvedValueOnce(mockCharacterData); // First search
    mockApiRequest.mockResolvedValueOnce(secondSearchData); // Second search

    render(<App />);

    // Wait for initial load
    await waitFor(() => {
      expect(mockApiRequest).toHaveBeenCalledTimes(1);
    });

    // First search
    const input = screen.getByPlaceholderText('Wubba Lubba Dub Dub');
    const button = screen.getByRole('button', { name: 'Click' });

    await user.type(input, 'rick');
    await user.click(button);

    await waitFor(() => {
      expect(screen.getByText('Rick Sanchez')).toBeInTheDocument();
    });

    // Second search
    await user.clear(input);
    await user.type(input, 'morty');
    await user.click(button);

    await waitFor(() => {
      expect(screen.getByText('Morty Smith')).toBeInTheDocument();
    });

    expect(mockApiRequest).toHaveBeenCalledTimes(3); // Initial + 2 searches
  });

  it('should preserve state when component updates', async () => {
    const user = userEvent.setup();
    mockApiRequest.mockResolvedValue(mockCharacterData);

    render(<App />);

    const input = screen.getByPlaceholderText('Wubba Lubba Dub Dub');
    const button = screen.getByRole('button', { name: 'Click' });

    await user.type(input, 'rick');
    await user.click(button);

    await waitFor(() => {
      expect(screen.getByText('Rick Sanchez')).toBeInTheDocument();
    });

    // Verify search term is still in input
    expect(input).toHaveValue('rick');
    expect(localStorage.getItem('query')).toBe('rick');
  });

  it('should not search with empty trimmed query', async () => {
    const user = userEvent.setup();
    mockApiRequest.mockResolvedValue({
      info: { next: null, prev: null },
      results: [],
    });

    render(<App />);

    const input = screen.getByPlaceholderText('Wubba Lubba Dub Dub');
    const button = screen.getByRole('button', { name: 'Click' });

    // Type only spaces
    await user.type(input, '   ');
    await user.click(button);

    // Should still save (trimmed) to localStorage even if empty
    expect(localStorage.getItem('query')).toBe('');
  });

  it('should fetch data on initial mount with no localStorage query', async () => {
    mockApiRequest.mockResolvedValue({
      info: { next: null, prev: null },
      results: [],
    });

    render(<App />);

    await waitFor(() => {
      expect(mockApiRequest).toHaveBeenCalled();
    });
  });

  it('should use both query and searchQuery state correctly', async () => {
    const user = userEvent.setup();
    mockApiRequest.mockResolvedValue(mockCharacterData);

    render(<App />);

    const input = screen.getByPlaceholderText('Wubba Lubba Dub Dub');
    const button = screen.getByRole('button', { name: 'Click' });

    // Type but don't search yet
    await user.type(input, 'rick');

    // Verify input has value
    expect(input).toHaveValue('rick');

    // Now search
    await user.click(button);

    // Verify API was called with the search term
    await waitFor(() => {
      expect(mockApiRequest).toHaveBeenCalledWith(
        expect.stringContaining('name=rick')
      );
    });
  });

  it('should handle localStorage with special characters', () => {
    localStorage.setItem('query', 'Rick & Morty');
    mockApiRequest.mockResolvedValue(mockCharacterData);

    render(<App />);

    const input = screen.getByDisplayValue('Rick & Morty');
    expect(input).toBeInTheDocument();
  });
});
