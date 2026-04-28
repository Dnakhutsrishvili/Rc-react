import { useState } from 'react';
import DataFetcher from './components/DataFetcher';
import SearchQueary from './components/SearchQueary';
import type { CharactersResponse } from './types/character';

function App() {
  const [query, setQuery] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const handleSearch = () => {
    setSearchQuery(query);
  };
  return (
    <>
      <SearchQueary value={query} onChange={setQuery} onSearch={handleSearch} />
      <DataFetcher
        endpoint={`https://rickandmortyapi.com/api/character/?name=${searchQuery}`}
        render={(characters: CharactersResponse) => (
          <ul>
            {characters.results.map((char) => (
              <li key={char.id}>{char.name}</li>
            ))}
          </ul>
        )}
      />
    </>
  );
}

export default App;
