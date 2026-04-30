import React, { Component } from 'react';
import { apiRequest } from '../utils/api';

type Props<T> = {
  endpoint: string;
  render: (data: T) => React.ReactNode;
};

type State<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
};

class DataFetcher<T> extends Component<Props<T>, State<T>> {
  state: State<T> = {
    data: null,
    loading: true,
    error: null,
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

  fetchData = () => {
    apiRequest<T>(this.props.endpoint)
      .then((res) => this.setState({ data: res }))
      .catch((err) => this.setState({ error: err.message }))
      .finally(() => this.setState({ loading: false }));
  };

  render() {
    const { data, loading, error } = this.state;

    if (loading) return <p>Loading...</p>;
    if (error) return <p>No Results Found...</p>;

    return <>{data && this.props.render(data)}</>;
  }
}

export default DataFetcher;
