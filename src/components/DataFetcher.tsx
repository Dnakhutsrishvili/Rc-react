import { useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';

type Props<T> = {
  endpoint: string;
  render: (data: T) => React.ReactNode;
};

function DataFetcher<T>({ endpoint, render }: Props<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<T>(endpoint)
      .then((res) => setData(res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [endpoint]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;

  return <>{data && render(data)}</>;
}

export default DataFetcher;
