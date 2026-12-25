import { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import './ChecklistSection.css';

const CATEGORIES = [
  'Choreography',
  'Music & Audio',
  'Costume & Props',
  'Stage & Lighting',
  'Logistics',
];

export function ChecklistSection({ checklist = [], onToggle, onAdd, onRemove }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Logistics');
  const [adding, setAdding] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setAdding(true);
    try {
      await onAdd({ title: title.trim(), category });
      setTitle('');
    } finally {
      setAdding(false);
    }
  };

  return (
    <section className="workspace-panel">
      <div className="workspace-panel__header">
        <div>
          <h3>Preparation Checklist</h3>
          <p>Track choreography, instruments, costumes, and stage readiness tasks.</p>
        </div>
      </div>

      <form className="checklist-add" onSubmit={handleSubmit}>
        <input
          type="text"
          className="form-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a preparation task (e.g. Tape stage center marker)..."
        />
        <select
          className="form-select checklist-add__cat"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Checklist category"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <Button type="submit" size="md" disabled={adding || !title.trim()}>
          <Plus size={16} />
          <span>Add Task</span>
        </Button>
      </form>

      {checklist.length === 0 ? (
        <p className="workspace-empty">No checklist items yet. Add your first preparation step above.</p>
      ) : (
        <ul className="checklist-list">
          {checklist.map((item) => (
            <li
              key={item._id}
              className={`checklist-item ${item.completed ? 'checklist-item--done' : ''}`}
            >
              <button
                type="button"
                className="checklist-item__check"
                onClick={() => onToggle(item._id, !item.completed)}
                aria-pressed={item.completed}
                aria-label={`Mark "${item.title}" as ${item.completed ? 'incomplete' : 'complete'}`}
              >
                {item.completed && <Check size={14} />}
              </button>

              <div className="checklist-item__content">
                <span className="checklist-item__title">{item.title}</span>
                <Badge tone="neutral">{item.category}</Badge>
              </div>

              <button
                type="button"
                className="checklist-item__delete"
                onClick={() => onRemove(item._id)}
                aria-label={`Delete "${item.title}"`}
              >
                <Trash2 size={15} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
