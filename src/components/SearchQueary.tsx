interface props {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
}
function SearchQueary({ value, onChange, onSearch }: props) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };
  return (
    <div>
      <label>Name</label>
      <input
        value={value}
        onChange={handleChange}
        type="text"
        placeholder="Wubba Lubba Dub Dub"
      />
      <button onClick={onSearch}>Search</button>
    </div>
  );
}

export default SearchQueary;
