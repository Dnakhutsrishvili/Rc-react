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
    <div>
      <label>Name</label>
      <input
        value={value}
        onChange={handleChange}
        type="text"
        onKeyDown={handleKeyDown}
        placeholder="Wubba Lubba Dub Dub"
      />
      <button onClick={onSearch}>Search</button>
    </div>
  );
}

export default SearchQueary;
