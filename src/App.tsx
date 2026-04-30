import { Component } from 'react';
import DataFetcher from './components/DataFetcher';
import SearchQuery from './components/SearchQueary';
import type { CharactersResponse } from './types/character';

type State = {
  query: string;
  searchQuery: string;
};

class App extends Component<State> {
  state: State = {
    query: localStorage.getItem('query') || '',
    searchQuery: localStorage.getItem('query') || '',
  };

  handleChange = (value: string) => {
    this.setState({ query: value });
  };

  handleSearch = () => {
    this.setState({ searchQuery: this.state.query });
    localStorage.setItem('query', this.state.query);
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

        <DataFetcher
          endpoint={`https://rickandmortyapi.com/api/character/?name=${searchQuery}`}
          render={(characters: CharactersResponse) => (
            <ul>
              {characters.results.map((char) => (
                <li key={char.id}>
                  <p>
                    <span>Name :</span>
                    {char.name}
                  </p>
                  <p>
                    <span>Status :</span>
                    {char.status}
                  </p>
                </li>
              ))}
            </ul>
          )}
        />
      </>
    );
  }
}

export default App;
