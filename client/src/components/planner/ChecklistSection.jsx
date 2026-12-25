import { useMemo, useState } from 'react';
import { Calendar, Check, Edit3, Plus, Save, Trash2, User, X } from 'lucide-react';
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

const STATUS_FILTERS = ['All', 'Pending', 'In Progress', 'Completed'];

const STATUS_TONE = {
  Pending: 'neutral',
  'In Progress': 'accent',
  Completed: 'success',
};

export function ChecklistSection({ checklist = [], onToggle, onAdd, onRemove, onUpdate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Logistics');
  const [dueDate, setDueDate] = useState('');
  const [assignee, setAssignee] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [adding, setAdding] = useState(false);

  const [editingId, setEditingId] = useState('');
  const [editDraft, setEditDraft] = useState({
    title: '',
    description: '',
    category: 'Logistics',
    dueDate: '',
    status: 'Pending',
    assignee: '',
  });

  const completedCount = checklist.filter((item) => item.completed || item.status === 'Completed').length;
  const percent = checklist.length > 0 ? Math.round((completedCount / checklist.length) * 100) : 0;

  const filteredTasks = useMemo(() => {
    return checklist.filter((item) => {
      const normalizedStatus = item.status || (item.completed ? 'Completed' : 'Pending');
      const statusMatch = statusFilter === 'All' || normalizedStatus === statusFilter;
      const catMatch = categoryFilter === 'All' || item.category === categoryFilter;
      return statusMatch && catMatch;
    });
  }, [checklist, statusFilter, categoryFilter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setAdding(true);
    try {
      await onAdd({
        title: title.trim(),
        description: description.trim(),
        category,
        dueDate,
        assignee: assignee.trim(),
      });
      setTitle('');
      setDescription('');
      setDueDate('');
      setAssignee('');
    } finally {
      setAdding(false);
    }
  };

  function startEdit(item) {
    setEditingId(item._id);
    setEditDraft({
      title: item.title || '',
      description: item.description || '',
      category: item.category || 'Logistics',
      dueDate: item.dueDate || '',
      status: item.status || (item.completed ? 'Completed' : 'Pending'),
      assignee: item.assignee || '',
    });
  }

  async function saveEdit(itemId) {
    if (!editDraft.title.trim()) return;
    const handler = onUpdate || onToggle;
    await handler(itemId, {
      ...editDraft,
      title: editDraft.title.trim(),
      description: editDraft.description.trim(),
      assignee: editDraft.assignee.trim(),
    });
    setEditingId('');
  }

  return (
    <section className="workspace-panel">
      <div className="workspace-panel__header">
        <div>
          <h3>Tasks &amp; Preparation Checklist</h3>
          <p>Create, assign, filter, and complete production tasks linked to this plan.</p>
        </div>
        <Badge tone={percent === 100 ? 'success' : 'accent'}>
          {completedCount}/{checklist.length} Done ({percent}%)
        </Badge>
      </div>

      <div className="task-progress-strip">
        <div className="task-progress-meta">
          <span>Task Completion</span>
          <strong>{percent}%</strong>
        </div>
        <div className="task-progress-track">
          <div className="task-progress-fill" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <form className="task-add-panel" onSubmit={handleSubmit}>
        <div className="task-add-row">
          <input
            type="text"
            className="form-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="New task title (e.g. Confirm brass pot weights)..."
            required
          />
          <select
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Task category"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <input
            type="date"
            className="form-input"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            aria-label="Task due date"
          />
          <input
            type="text"
            className="form-input"
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
            placeholder="Assignee (optional)"
          />
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input
            type="text"
            className="form-input"
            style={{ flex: '1 1 240px' }}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Task description or backstage notes (optional)..."
          />
          <Button type="submit" size="md" disabled={adding || !title.trim()}>
            <Plus size={16} />
            <span>{adding ? 'Adding...' : 'Add Task'}</span>
          </Button>
        </div>
      </form>

      <div className="task-filters">
        <div className="task-filter-pills">
          {STATUS_FILTERS.map((st) => (
            <Button
              key={st}
              size="sm"
              variant={statusFilter === st ? 'primary' : 'outline'}
              onClick={() => setStatusFilter(st)}
            >
              {st}
            </Button>
          ))}
        </div>

        <select
          className="form-select"
          style={{ width: 'auto', minWidth: 160 }}
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter tasks by category"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {filteredTasks.length === 0 ? (
        <p className="workspace-empty">
          No tasks match the current filter. Add a task above or reset the status filter.
        </p>
      ) : (
        <ul className="checklist-list">
          {filteredTasks.map((item) => {
            const taskStatus = item.status || (item.completed ? 'Completed' : 'Pending');
            const isEditing = editingId === item._id;

            if (isEditing) {
              return (
                <li key={item._id} className="checklist-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                  <div className="task-add-row">
                    <input
                      className="form-input"
                      value={editDraft.title}
                      onChange={(e) => setEditDraft((p) => ({ ...p, title: e.target.value }))}
                    />
                    <select
                      className="form-select"
                      value={editDraft.status}
                      onChange={(e) => setEditDraft((p) => ({ ...p, status: e.target.value }))}
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <input
                      type="date"
                      className="form-input"
                      value={editDraft.dueDate}
                      onChange={(e) => setEditDraft((p) => ({ ...p, dueDate: e.target.value }))}
                    />
                    <input
                      className="form-input"
                      placeholder="Assignee"
                      value={editDraft.assignee}
                      onChange={(e) => setEditDraft((p) => ({ ...p, assignee: e.target.value }))}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <input
                      className="form-input"
                      style={{ flex: '1 1 220px' }}
                      placeholder="Description..."
                      value={editDraft.description}
                      onChange={(e) => setEditDraft((p) => ({ ...p, description: e.target.value }))}
                    />
                    <select
                      className="form-select"
                      style={{ width: 'auto' }}
                      value={editDraft.category}
                      onChange={(e) => setEditDraft((p) => ({ ...p, category: e.target.value }))}
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <Button size="sm" onClick={() => saveEdit(item._id)}>
                      <Save size={14} /> Save
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setEditingId('')}>
                      <X size={14} /> Cancel
                    </Button>
                  </div>
                </li>
              );
            }

            return (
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
                  {item.description ? (
                    <span className="checklist-item__desc">{item.description}</span>
                  ) : null}
                  <div className="checklist-item__meta">
                    <Badge tone={STATUS_TONE[taskStatus] || 'neutral'}>{taskStatus}</Badge>
                    <Badge tone="neutral">{item.category}</Badge>
                    {item.dueDate ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Calendar size={12} /> Due: {item.dueDate}
                      </span>
                    ) : null}
                    {item.assignee ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <User size={12} /> {item.assignee}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="checklist-item__actions">
                  <button
                    type="button"
                    className="checklist-item__icon-btn"
                    onClick={() => startEdit(item)}
                    aria-label={`Edit "${item.title}"`}
                  >
                    <Edit3 size={15} />
                  </button>
                  <button
                    type="button"
                    className="checklist-item__icon-btn checklist-item__icon-btn--danger"
                    onClick={() => onRemove(item._id)}
                    aria-label={`Delete "${item.title}"`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
