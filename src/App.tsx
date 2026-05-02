import { Component } from 'react';
import DataFetcher from './components/DataFetcher';
import SearchQuery from './components/SearchQueary';
import type { Character } from './types/character';
import RenderList from './components/RenderList';

type State = {
  query: string;
  searchQuery: string;
};
type Props = Record<string, never>;

class App extends Component<Props, State> {
  state: State = {
    query: localStorage.getItem('query') || '',
    searchQuery: localStorage.getItem('query') || '',
  };

  handleChange = (value: string) => {
    this.setState({ query: value });
  };

  handleSearch = () => {
    this.setState({ searchQuery: this.state.query });
    localStorage.setItem('query', this.state.query.trim());
  };

  render() {
    const { query, searchQuery } = this.state;

    return (
      <>
        <SearchQuery
          value={query}
          onChange={this.handleChange}
          onSearch={this.handleSearch}
        />
        <DataFetcher<Character[]>
          endpoint={`https://rickandmortyapi.com/api/character/?name=${searchQuery.trim()}`}
          render={({
            data,
            loading,
            error,
            loadNext,
            loadPrev,
            next,
            prev,
          }) => {
            if (loading) return <p>Loading...</p>;
            if (error)
              return <p>No Results Found..., please refresh the page</p>;

            return (
              <RenderList
                data={data}
                loadNext={loadNext}
                loadPrev={loadPrev}
                next={next}
                prev={prev}
              />
            );
          }}
        />
      </>
    );
  }
}

export default App;
