import React, { Component } from 'react';
import { apiRequest } from '../utils/api';
type RenderProps<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
  next: string | null;
  prev: string | null;
  loadNext: () => void;
  loadPrev: () => void;
  refetch: () => void;
};
type Props<T> = {
  endpoint: string;
  render: (args: RenderProps<T>) => React.ReactNode;
};
type ApiResponse<T> = {
  info: {
    next: string | null;
    prev: string | null;
  };
  results: T;
};

type State<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
  next: string | null;
  prev: string | null;
};

class DataFetcher<T> extends Component<Props<T>, State<T>> {
  state: State<T> = {
    data: null,
    loading: true,
    error: null,
    next: null,
    prev: null,
  };

  componentDidMount() {
    this.fetchData();
  }

  componentDidUpdate(prevProps: Props<T>) {
    if (prevProps.endpoint !== this.props.endpoint) {
      this.setState({ loading: true, error: null });
      this.fetchData();
    }
  }

  fetchData = async (url: string = this.props.endpoint) => {
    try {
      this.setState({ loading: true, error: null });

      const res = await apiRequest<ApiResponse<T>>(url);

      this.setState({
        data: res.results,
        next: res.info.next,
        prev: res.info.prev,
      });
    } catch (err) {
      this.setState({
        error: (err as Error).message,
      });
    } finally {
      this.setState({ loading: false });
    }
  };
  loadNext = () => {
    if (this.state.next) {
      this.fetchData(this.state.next);
    }
  };
  loadPrev = () => {
    if (this.state.prev) {
      this.fetchData(this.state.prev);
    }
  };

  render() {
    const { data, loading, error, next, prev } = this.state;

    if (loading) return <p>Loading...</p>;
    if (error) return <p>No Results Found...</p>;

    return this.props.render({
      data,
      loading,
      error,
      next,
      prev,
      loadNext: this.loadNext,
      loadPrev: this.loadPrev,
      refetch: () => this.fetchData(),
    });
  }
}

export default DataFetcher;
