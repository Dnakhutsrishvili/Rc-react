import styles from './renderList.module.css';
import type { Character } from '../types/character';
type Props = {
  data: Character[] | null;
  next: string | null;
  prev: string | null;
  loadNext: () => void;
  loadPrev: () => void;
};
function RenderList({ data, loadNext, loadPrev, next, prev }: Props) {
  return (
    <>
      <table className={styles.listBox}>
        <thead>
          <tr>
            <th>Name</th>
            <th>status</th>
            <th>species</th>
            <th>image</th>
          </tr>
        </thead>
        <tbody>
          {data?.map((char) => (
            <tr key={char.id}>
              <td>{char.name}</td>
              <td>{char.status}</td>
              <td>{char.species}</td>
              <td>
                <img src={char.image} alt={char.image} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className={styles.btnBox}>
        <button onClick={loadPrev} disabled={!prev}>
          Prev
        </button>
        <button onClick={loadNext} disabled={!next}>
          Next
        </button>
      </div>
    </>
  );
}

export default RenderList;
