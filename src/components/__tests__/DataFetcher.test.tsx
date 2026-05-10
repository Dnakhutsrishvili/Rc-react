import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DataFetcher from '../../components/DataFetcher';
import * as apiModule from '../../utils/api';

vi.mock('../../utils/api');

interface TestData {
  id: number;
  name: string;
}

const mockApiRequest = vi.spyOn(apiModule, 'apiRequest');

const createMockData = (overrides?: {
  next?: string | null;
  prev?: string | null;
  results?: TestData[];
}) => ({
  info: { next: null, prev: null, ...overrides },
  results: [{ id: 1, name: 'Item 1' }],
  ...overrides,
});

describe('DataFetcher Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should display loading state initially', () => {
    mockApiRequest.mockReturnValue(new Promise(() => {}));

    render(
      <DataFetcher<TestData[]>
        endpoint="https://api.example.com/data"
        render={({ loading }) => <div>{loading ? 'Loading...' : 'Done'}</div>}
      />
    );

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('should fetch data on component mount', async () => {
    const mockData = createMockData();
    mockApiRequest.mockResolvedValue(mockData);

    render(
      <DataFetcher<TestData[]>
        endpoint="https://api.example.com/data"
        render={({ data, loading }) => (
          <div>{loading ? 'Loading' : data?.[0]?.name}</div>
        )}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Item 1')).toBeInTheDocument();
    });

    expect(mockApiRequest).toHaveBeenCalledWith('https://api.example.com/data');
  });

  it('should handle successful API response with pagination', async () => {
    const mockData = createMockData({
      next: 'https://api.example.com/next',
      results: [
        { id: 1, name: 'Character 1' },
        { id: 2, name: 'Character 2' },
      ],
    });
    mockApiRequest.mockResolvedValue(mockData);

    render(
      <DataFetcher<TestData[]>
        endpoint="https://api.example.com/data"
        render={({ data, next, prev, loading }) => (
          <div>
            {loading ? (
              'Loading'
            ) : (
              <>
                <div>{data?.map((item) => item.name).join(', ')}</div>
                <div>{next ? 'Has next' : 'No next'}</div>
                <div>{prev ? 'Has prev' : 'No prev'}</div>
              </>
            )}
          </div>
        )}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Character 1, Character 2')).toBeInTheDocument();
      expect(screen.getByText('Has next')).toBeInTheDocument();
      expect(screen.getByText('No prev')).toBeInTheDocument();
    });
  });

  it('should handle API errors', async () => {
    mockApiRequest.mockRejectedValue(new Error('Error: 404'));

    render(
      <DataFetcher<TestData[]>
        endpoint="https://api.example.com/notfound"
        render={({ loading }) => <div>{loading ? 'Loading' : 'Success'}</div>}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('No Results Found...')).toBeInTheDocument();
    });
  });

  it('should refetch when endpoint changes', async () => {
    mockApiRequest.mockResolvedValueOnce(
      createMockData({ results: [{ id: 1, name: 'First' }] })
    );
    mockApiRequest.mockResolvedValueOnce(
      createMockData({ results: [{ id: 2, name: 'Second' }] })
    );

    const { rerender } = render(
      <DataFetcher<TestData[]>
        endpoint="https://api.example.com/data1"
        render={({ data }) => <div>{data?.[0]?.name}</div>}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('First')).toBeInTheDocument();
    });

    rerender(
      <DataFetcher<TestData[]>
        endpoint="https://api.example.com/data2"
        render={({ data }) => <div>{data?.[0]?.name}</div>}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Second')).toBeInTheDocument();
    });

    expect(mockApiRequest).toHaveBeenCalledTimes(2);
  });

  it('should call loadNext with correct next URL', async () => {
    mockApiRequest.mockResolvedValueOnce(
      createMockData({ next: 'https://api.example.com/next-page' })
    );
    mockApiRequest.mockResolvedValueOnce(
      createMockData({ prev: 'https://api.example.com/next-page' })
    );

    render(
      <DataFetcher<TestData[]>
        endpoint="https://api.example.com/data"
        render={({ data, loadNext, next }) => (
          <div>
            <div>{data?.[0]?.name}</div>
            <button onClick={loadNext} disabled={!next}>
              Load Next
            </button>
          </div>
        )}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Item 1')).toBeInTheDocument();
    });

    const button = screen.getByRole('button', { name: 'Load Next' });
    expect(button).not.toBeDisabled();

    await userEvent.click(button);

    expect(mockApiRequest).toHaveBeenCalledWith(
      'https://api.example.com/next-page'
    );
  });

  it('should call loadPrev with correct prev URL', async () => {
    mockApiRequest.mockResolvedValueOnce(
      createMockData({ prev: 'https://api.example.com/prev-page' })
    );
    mockApiRequest.mockResolvedValueOnce(
      createMockData({ next: 'https://api.example.com/prev-page' })
    );

    render(
      <DataFetcher<TestData[]>
        endpoint="https://api.example.com/data"
        render={({ data, loadPrev, prev }) => (
          <div>
            <div>{data?.[0]?.name}</div>
            <button onClick={loadPrev} disabled={!prev}>
              Load Prev
            </button>
          </div>
        )}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Item 1')).toBeInTheDocument();
    });

    const button = screen.getByRole('button', { name: 'Load Prev' });
    expect(button).not.toBeDisabled();

    await userEvent.click(button);

    expect(mockApiRequest).toHaveBeenCalledWith(
      'https://api.example.com/prev-page'
    );
  });

  it('should disable buttons when pagination links are null', async () => {
    mockApiRequest.mockResolvedValue(createMockData());

    render(
      <DataFetcher<TestData[]>
        endpoint="https://api.example.com/data"
        render={({ data, loadNext, loadPrev, next, prev }) => (
          <div>
            <div>{data?.[0]?.name}</div>
            <button onClick={loadNext} disabled={!next}>
              Load Next
            </button>
            <button onClick={loadPrev} disabled={!prev}>
              Load Prev
            </button>
          </div>
        )}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Item 1')).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: 'Load Next' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Load Prev' })).toBeDisabled();
  });

  it('should handle refetch function', async () => {
    mockApiRequest.mockResolvedValue(createMockData());

    render(
      <DataFetcher<TestData[]>
        endpoint="https://api.example.com/data"
        render={({ refetch, data }) => (
          <div>
            <div>{data?.[0]?.name}</div>
            <button onClick={refetch}>Refetch</button>
          </div>
        )}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Item 1')).toBeInTheDocument();
    });

    expect(mockApiRequest).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole('button', { name: 'Refetch' }));

    expect(mockApiRequest).toHaveBeenCalledTimes(2);
  });

  it('should clear error when endpoint changes', async () => {
    mockApiRequest.mockRejectedValueOnce(new Error('First error'));
    mockApiRequest.mockResolvedValueOnce(createMockData());

    const { rerender } = render(
      <DataFetcher<TestData[]>
        endpoint="https://api.example.com/data"
        render={({ data }) => (
          <div>{data?.[0]?.name ? `Data: ${data[0].name}` : 'No data'}</div>
        )}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('No Results Found...')).toBeInTheDocument();
    });

    rerender(
      <DataFetcher<TestData[]>
        endpoint="https://api.example.com/data-new"
        render={({ data }) => (
          <div>{data?.[0]?.name ? `Data: ${data[0].name}` : 'No data'}</div>
        )}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Data: Item 1')).toBeInTheDocument();
    });
  });

  it('should set loading to false after successful fetch', async () => {
    mockApiRequest.mockResolvedValue(createMockData());

    render(
      <DataFetcher<TestData[]>
        endpoint="https://api.example.com/data"
        render={({ loading, data }) => (
          <div>{loading ? 'Loading' : data?.[0]?.name}</div>
        )}
      />
    );

    await waitFor(() => {
      expect(screen.queryByText('Loading')).not.toBeInTheDocument();
      expect(screen.getByText('Item 1')).toBeInTheDocument();
    });
  });

  it('should set loading to false after error', async () => {
    mockApiRequest.mockRejectedValue(new Error('Network error'));

    render(
      <DataFetcher<TestData[]>
        endpoint="https://api.example.com/data"
        render={({ loading, error }) => (
          <div>{loading ? 'Loading' : `Error: ${error}`}</div>
        )}
      />
    );

    await waitFor(() => {
      expect(screen.queryByText('Loading')).not.toBeInTheDocument();
    });
  });
});
