import { Search } from 'lucide-react';
import './SearchFilterBar.css';

export function SearchFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = [],
}) {
  return (
    <div className="filter-bar">
      <div className="filter-bar__search">
        <Search size={18} className="filter-bar__search-icon" aria-hidden="true" />
        <input
          type="search"
          className="filter-bar__input"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
        />
      </div>

      {filters.length > 0 && (
        <div className="filter-bar__selects">
          {filters.map((filter) => (
            <label key={filter.label} className="filter-bar__group">
              <span className="sr-only">{filter.label}</span>
              <select
                className="filter-bar__select"
                value={filter.value}
                onChange={(e) => filter.onChange(e.target.value)}
                aria-label={filter.label}
              >
                {filter.options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt === 'All' ? `All ${filter.label}` : opt}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
