import styles from './searchQueary.module.css';
interface Props {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
}
function SearchQueary({ value, onChange, onSearch }: Props) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSearch();
    }
  };

  return (
    <div className={styles.inputBox}>
      <div className={styles.labelBox}>
        <label>Search By Name</label>
        <input
          value={value}
          onChange={handleChange}
          type="text"
          onKeyDown={handleKeyDown}
          placeholder="Wubba Lubba Dub Dub"
        />
      </div>
      <button onClick={onSearch}>Click</button>
    </div>
  );
}

export default SearchQueary;
