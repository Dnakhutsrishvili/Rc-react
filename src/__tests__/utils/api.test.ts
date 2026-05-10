import { describe, it, expect, beforeEach, vi } from 'vitest';
import { apiRequest } from '../../utils/api';

const mockSuccessResponse = (data: unknown) => ({
  ok: true,
  json: () => Promise.resolve(data),
});

const mockErrorResponse = (status: number) => ({
  ok: false,
  status,
});

describe('apiRequest', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should successfully fetch and parse JSON response', async () => {
    const mockData = { results: [{ id: 1, name: 'Rick' }] };
    global.fetch = vi.fn(() =>
      Promise.resolve(mockSuccessResponse(mockData) as Response)
    );

    const result = await apiRequest('https://api.example.com/data');

    expect(result).toEqual(mockData);
    expect(global.fetch).toHaveBeenCalledWith('https://api.example.com/data');
  });

  it.each([
    [404, 'Error: 404'],
    [500, 'Error: 500'],
  ])('should throw error on %i status', async (status, message) => {
    global.fetch = vi.fn(() =>
      Promise.resolve(mockErrorResponse(status) as Response)
    );

    await expect(apiRequest(`https://api.example.com/test`)).rejects.toThrow(
      message
    );
  });

  it('should handle network errors', async () => {
    global.fetch = vi.fn(() => Promise.reject(new Error('Network error')));

    await expect(apiRequest('https://api.example.com/data')).rejects.toThrow(
      'Network error'
    );
  });

  it('should correctly parse API response structure', async () => {
    const mockData = {
      info: { next: null, prev: null },
      results: [{ id: 1, name: 'Morty', status: 'Alive', species: 'Human' }],
    };

    global.fetch = vi.fn(() =>
      Promise.resolve(mockSuccessResponse(mockData) as Response)
    );
    const result = await apiRequest(
      'https://rickandmortyapi.com/api/character'
    );

    expect(result).toEqual(mockData);
    expect(result.info).toBeDefined();
    expect(result.results).toBeDefined();
  });

  it('should make fetch call with correct URL', async () => {
    const testUrl = 'https://api.example.com/test?param=value';
    global.fetch = vi.fn(() =>
      Promise.resolve(mockSuccessResponse({}) as Response)
    );

    await apiRequest(testUrl);

    expect(global.fetch).toHaveBeenCalledWith(testUrl);
  });
});
