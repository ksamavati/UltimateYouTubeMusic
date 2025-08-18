import React from 'react';
import { Search } from 'lucide-react';

const SearchBox = ({ searchQuery, onSearchQueryChange, onSearch, isLoading }) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim() && !isLoading) {
      onSearch(searchQuery);
    }
  };

  return (
    <div className="search-container">
      <form className="search-box" onSubmit={handleSubmit}>
        <input
          type="text"
          className="search-input"
          placeholder="Search for YouTube videos..."
          value={searchQuery}
          onChange={(e) => onSearchQueryChange(e.target.value)}
          disabled={isLoading}
        />
        <button
          type="submit"
          className="search-button"
          disabled={isLoading || !searchQuery.trim()}
        >
          <Search size={20} />
        </button>
      </form>
    </div>
  );
};

export default SearchBox;
