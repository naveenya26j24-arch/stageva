import { useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { Button } from './Button';
import './SearchFilterBar.css';

export function SearchFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = [],
  suggestions = [],
  onSelectSuggestion,
  onReset,
}) {
  const [focused, setFocused] = useState(false);

  return (
    <div className="filter-bar">
      <div className="filter-bar__search">
        <Search size={18} className="filter-bar__search-icon" aria-hidden="true" />
        <input
          type="search"
          className="filter-bar__input"
          value={searchValue}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 160)}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
        />

        {focused && suggestions.length > 0 ? (
          <div className="filter-bar__suggestions" role="listbox">
            {suggestions.map((item) => (
              <button
                key={`${item.slug}-${item.label}`}
                type="button"
                className="filter-bar__suggestion-item"
                onMouseDown={(e) => {
                  e.preventDefault();
                  if (onSelectSuggestion) {
                    onSelectSuggestion(item);
                  } else {
                    onSearchChange(item.label);
                  }
                  setFocused(false);
                }}
              >
                <strong>{item.label}</strong>
                <span className="filter-bar__suggestion-meta">{item.meta}</span>
              </button>
            ))}
          </div>
        ) : null}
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

      {onReset ? (
        <Button variant="outline" size="sm" onClick={onReset}>
          <RotateCcw size={14} />
          <span>Reset</span>
        </Button>
      ) : null}
    </div>
  );
}
