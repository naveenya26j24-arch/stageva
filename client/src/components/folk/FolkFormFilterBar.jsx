import { RotateCcw } from 'lucide-react';
import Button from '../common/Button';

export default function FolkFormFilterBar({
  filters,
  options,
  onChange,
  onReset,
}) {
  return (
    <div className="filter-bar">
      <div className="field">
        <label className="field-label" htmlFor="folk-search">
          Search traditions, instruments, or origin
        </label>
        <input
          id="folk-search"
          className="input"
          type="search"
          placeholder="e.g. Chenda, Kerala, mask, harvest..."
          value={filters.search}
          onChange={(e) => onChange('search', e.target.value)}
        />
      </div>

      <div className="field">
        <label className="field-label" htmlFor="folk-region">
          Region
        </label>
        <select
          id="folk-region"
          className="select"
          value={filters.region}
          onChange={(e) => onChange('region', e.target.value)}
        >
          <option value="All">All Regions</option>
          {(options.regions || []).map((region) => (
            <option key={region} value={region}>
              {region}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label className="field-label" htmlFor="folk-category">
          Category
        </label>
        <select
          id="folk-category"
          className="select"
          value={filters.category}
          onChange={(e) => onChange('category', e.target.value)}
        >
          <option value="All">All Categories</option>
          {(options.categories || []).map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label className="field-label" htmlFor="folk-difficulty">
          Difficulty
        </label>
        <select
          id="folk-difficulty"
          className="select"
          value={filters.difficulty}
          onChange={(e) => onChange('difficulty', e.target.value)}
        >
          <option value="All">All Levels</option>
          {(options.difficulties || ['Beginner', 'Intermediate', 'Advanced']).map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </select>
      </div>

      <Button variant="outlined" onClick={onReset}>
        <RotateCcw size={15} />
        <span>Reset</span>
      </Button>
    </div>
  );
}
