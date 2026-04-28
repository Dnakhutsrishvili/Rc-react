import DataFetcher from './components/DataFetcher';
import type { CharactersResponse } from './types/character';

function App() {
  return (
    <>
      <DataFetcher
        endpoint="https://rickandmortyapi.com/api/character"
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
