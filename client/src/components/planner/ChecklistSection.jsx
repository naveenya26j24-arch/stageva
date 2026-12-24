import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import Card from '../common/Card';

const categories = ['Choreography', 'Costume & Props', 'Music & Cues', 'Stage & Logistics'];

export default function ChecklistSection({
  checklist = [],
  readiness = 0,
  onAddItem,
  onToggleItem,
  onRemoveItem,
}) {
  const [label, setLabel] = useState('');
  const [category, setCategory] = useState('Choreography');
  const [adding, setAdding] = useState(false);

  async function handleAdd(event) {
    event.preventDefault();
    if (!label.trim()) return;
    setAdding(true);
    try {
      await onAddItem({ label: label.trim(), category });
      setLabel('');
    } finally {
      setAdding(false);
    }
  }

  return (
    <Card as="section" variant="elevated">
      <div className="card-body stack-md">
        <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ marginBottom: '0.15rem' }}>Preparation Checklist</h3>
            <p className="muted-text" style={{ marginBottom: 0 }}>
              Track choreography, costumes, percussion cues, and stage readiness.
            </p>
          </div>
          <Badge variant={readiness === 100 ? 'success' : 'warning'}>
            {readiness}% Ready
          </Badge>
        </div>

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${readiness}%` }} />
        </div>

        <form className="row-wrap" onSubmit={handleAdd}>
          <input
            className="input"
            style={{ flex: '1 1 240px' }}
            placeholder="Add task (e.g. Check ghungroo straps)..."
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <select
            className="select"
            style={{ flex: '0 1 180px' }}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <Button type="submit" variant="filled" disabled={adding}>
            <Plus size={16} />
            <span>Add Task</span>
          </Button>
        </form>

        <div className="stack-sm">
          {checklist.length === 0 ? (
            <p className="muted-text">No checklist tasks yet. Add your first preparation step above.</p>
          ) : (
            checklist.map((item) => (
              <div
                key={item._id}
                className={`checklist-row ${item.completed ? 'completed' : ''}`}
              >
                <label className="checklist-check">
                  <input
                    type="checkbox"
                    checked={Boolean(item.completed)}
                    onChange={() => onToggleItem(item._id, !item.completed)}
                  />
                  <div>
                    <div className={item.completed ? 'checklist-label-done' : ''}>
                      {item.label}
                    </div>
                    <div style={{ marginTop: '0.25rem' }}>
                      <Badge variant="outline">{item.category}</Badge>
                    </div>
                  </div>
                </label>

                <Button
                  variant="text"
                  size="sm"
                  iconOnly
                  onClick={() => onRemoveItem(item._id)}
                  aria-label="Remove checklist task"
                >
                  <Trash2 size={15} />
                </Button>
              </div>
            ))
          )}
        </div>
      </div>
    </Card>
  );
}
