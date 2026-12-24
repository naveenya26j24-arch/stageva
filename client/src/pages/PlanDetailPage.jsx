import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Trash2, ExternalLink } from 'lucide-react';
import { stagevaApi } from '../api/client';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import ChecklistSection from '../components/planner/ChecklistSection';
import RehearsalSection from '../components/planner/RehearsalSection';

export default function PlanDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [plan, setPlan] = useState(null);
  const [formState, setFormState] = useState({
    title: '',
    performerGroup: '',
    eventDate: '',
    venue: '',
    stageType: 'Proscenium',
    status: 'Draft',
    costumeNotes: '',
    lightingAndAudioCues: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    stagevaApi
      .getPlan(id)
      .then((res) => {
        if (!active) return;
        const data = res.data;
        setPlan(data);
        setFormState({
          title: data.title || '',
          performerGroup: data.performerGroup || '',
          eventDate: data.eventDate || '',
          venue: data.venue || '',
          stageType: data.stageType || 'Proscenium',
          status: data.status || 'Draft',
          costumeNotes: data.costumeNotes || '',
          lightingAndAudioCues: data.lightingAndAudioCues || '',
        });
      })
      .catch((err) => {
        if (active) setError(err.message || 'Performance plan not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function handleSaveDetails(event) {
    event.preventDefault();
    setSaving(true);
    setSavedNotice('');
    setError('');
    try {
      const res = await stagevaApi.updatePlan(id, formState);
      setPlan(res.data);
      setSavedNotice('Stage plan details saved.');
    } catch (err) {
      setError(err.message || 'Could not update plan.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeletePlan() {
    if (!window.confirm('Delete this performance plan permanently?')) return;
    await stagevaApi.deletePlan(id);
    navigate('/planner');
  }

  async function handleAddChecklist(item) {
    const res = await stagevaApi.addChecklistItem(id, item);
    setPlan(res.data);
  }

  async function handleToggleChecklist(itemId, completed) {
    const res = await stagevaApi.toggleChecklistItem(id, itemId, { completed });
    setPlan(res.data);
  }

  async function handleRemoveChecklist(itemId) {
    const res = await stagevaApi.removeChecklistItem(id, itemId);
    setPlan(res.data);
  }

  async function handleAddRehearsal(session) {
    const res = await stagevaApi.addRehearsal(id, session);
    setPlan(res.data);
  }

  async function handleRemoveRehearsal(sessionId) {
    const res = await stagevaApi.removeRehearsal(id, sessionId);
    setPlan(res.data);
  }

  if (loading) {
    return <LoadingSpinner label="Opening performance plan..." />;
  }

  if (!plan) {
    return (
      <div className="container stack-md anim-enter">
        <Button to="/planner" variant="outlined" style={{ width: 'fit-content' }}>
          <ArrowLeft size={16} />
          <span>Back to Planner</span>
        </Button>
        <div className="alert-error">{error || 'Plan not found.'}</div>
      </div>
    );
  }

  return (
    <div className="container stack-lg anim-enter">
      <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
        <Button to="/planner" variant="outlined">
          <ArrowLeft size={16} />
          <span>All Performance Plans</span>
        </Button>

        <div className="row-wrap">
          {plan.folkForm?.slug ? (
            <Button to={`/explore/${plan.folkForm.slug}`} variant="tonal">
              <ExternalLink size={15} />
              <span>View {plan.folkFormTitle} Guide</span>
            </Button>
          ) : null}
          <Button variant="danger" onClick={handleDeletePlan}>
            <Trash2 size={15} />
            <span>Delete Plan</span>
          </Button>
        </div>
      </div>

      {error ? <div className="alert-error">{error}</div> : null}

      <div className="detail-layout">
        <div className="stack-lg">
          <ChecklistSection
            checklist={plan.checklist || []}
            readiness={plan.readinessPercentage ?? 0}
            onAddItem={handleAddChecklist}
            onToggleItem={handleToggleChecklist}
            onRemoveItem={handleRemoveChecklist}
          />

          <RehearsalSection
            sessions={plan.rehearsalSessions || []}
            onAddSession={handleAddRehearsal}
            onRemoveSession={handleRemoveRehearsal}
          />
        </div>

        <Card as="aside" variant="elevated" className="sticky-aside">
          <div className="card-body stack-md">
            <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0 }}>Production Details</h3>
              <Badge variant="info">{plan.folkFormTitle}</Badge>
            </div>

            <form className="stack-md" onSubmit={handleSaveDetails}>
              <div className="field">
                <label className="field-label" htmlFor="detail-title">
                  Plan Title
                </label>
                <input
                  id="detail-title"
                  className="input"
                  required
                  value={formState.title}
                  onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))}
                />
              </div>

              <div className="grid-2">
                <div className="field">
                  <label className="field-label" htmlFor="detail-status">
                    Status
                  </label>
                  <select
                    id="detail-status"
                    className="select"
                    value={formState.status}
                    onChange={(e) => setFormState((p) => ({ ...p, status: e.target.value }))}
                  >
                    <option value="Draft">Draft</option>
                    <option value="Rehearsing">Rehearsing</option>
                    <option value="Stage-Ready">Stage-Ready</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="detail-stage">
                    Stage Type
                  </label>
                  <select
                    id="detail-stage"
                    className="select"
                    value={formState.stageType}
                    onChange={(e) => setFormState((p) => ({ ...p, stageType: e.target.value }))}
                  >
                    <option value="Proscenium">Proscenium</option>
                    <option value="Open Courtyard">Open Courtyard</option>
                    <option value="Street / Processional">Street / Processional</option>
                    <option value="Black Box Studio">Black Box Studio</option>
                    <option value="Amphitheatre">Amphitheatre</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="detail-group">
                  Performer Group
                </label>
                <input
                  id="detail-group"
                  className="input"
                  value={formState.performerGroup}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, performerGroup: e.target.value }))
                  }
                />
              </div>

              <div className="grid-2">
                <div className="field">
                  <label className="field-label" htmlFor="detail-date">
                    Event Date
                  </label>
                  <input
                    id="detail-date"
                    className="input"
                    type="date"
                    value={formState.eventDate}
                    onChange={(e) => setFormState((p) => ({ ...p, eventDate: e.target.value }))}
                  />
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="detail-venue">
                    Venue
                  </label>
                  <input
                    id="detail-venue"
                    className="input"
                    value={formState.venue}
                    onChange={(e) => setFormState((p) => ({ ...p, venue: e.target.value }))}
                  />
                </div>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="detail-costumes">
                  Costume &amp; Prop Notes
                </label>
                <textarea
                  id="detail-costumes"
                  className="textarea"
                  rows={3}
                  placeholder="Inventory notes, alterations, prop transport..."
                  value={formState.costumeNotes}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, costumeNotes: e.target.value }))
                  }
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="detail-cues">
                  Lighting &amp; Audio Cues
                </label>
                <textarea
                  id="detail-cues"
                  className="textarea"
                  rows={3}
                  placeholder="Mic assignments, stage wash colors, blackout cues..."
                  value={formState.lightingAndAudioCues}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, lightingAndAudioCues: e.target.value }))
                  }
                />
              </div>

              {savedNotice ? (
                <div className="badge badge-success" style={{ width: 'fit-content' }}>
                  {savedNotice}
                </div>
              ) : null}

              <Button type="submit" variant="filled" disabled={saving}>
                <Save size={16} />
                <span>{saving ? 'Saving...' : 'Save Production Details'}</span>
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}
