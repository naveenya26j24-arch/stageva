import mongoose from 'mongoose';

const checklistItemSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: [true, 'Checklist item label is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['Choreography', 'Costume & Props', 'Music & Cues', 'Stage & Logistics'],
      default: 'Choreography',
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true }
);

const rehearsalSessionSchema = new mongoose.Schema(
  {
    sessionDate: {
      type: String,
      required: [true, 'Rehearsal date is required'],
      trim: true,
    },
    focus: {
      type: String,
      required: [true, 'Rehearsal focus is required'],
      trim: true,
    },
    durationMinutes: {
      type: Number,
      min: 15,
      max: 480,
      default: 90,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { _id: true }
);

const performancePlanSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Plan title is required'],
      trim: true,
      maxlength: 140,
    },
    folkForm: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FolkForm',
      default: null,
    },
    folkFormTitle: {
      type: String,
      required: [true, 'Folk form name is required'],
      trim: true,
    },
    performerGroup: {
      type: String,
      default: 'Ensemble Group',
      trim: true,
    },
    eventDate: {
      type: String,
      default: '',
      trim: true,
    },
    venue: {
      type: String,
      default: 'Community Cultural Stage',
      trim: true,
    },
    stageType: {
      type: String,
      enum: [
        'Proscenium',
        'Open Courtyard',
        'Street / Processional',
        'Black Box Studio',
        'Amphitheatre',
      ],
      default: 'Proscenium',
    },
    status: {
      type: String,
      enum: ['Draft', 'Rehearsing', 'Stage-Ready', 'Completed'],
      default: 'Draft',
    },
    checklist: {
      type: [checklistItemSchema],
      default: [],
    },
    rehearsalSessions: {
      type: [rehearsalSessionSchema],
      default: [],
    },
    costumeNotes: {
      type: String,
      default: '',
      trim: true,
    },
    lightingAndAudioCues: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

performancePlanSchema.virtual('readinessPercentage').get(function computeReadiness() {
  if (!this.checklist || this.checklist.length === 0) {
    return 0;
  }
  const completedCount = this.checklist.filter((item) => item.completed).length;
  return Math.round((completedCount / this.checklist.length) * 100);
});

export const PerformancePlan = mongoose.model('PerformancePlan', performancePlanSchema);
