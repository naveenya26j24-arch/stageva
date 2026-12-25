import mongoose from 'mongoose';

const checklistItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Checklist item title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: String,
      enum: ['Choreography', 'Music & Audio', 'Costume & Props', 'Stage & Lighting', 'Logistics'],
      default: 'Logistics',
    },
    dueDate: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Completed'],
      default: 'Pending',
    },
    assignee: {
      type: String,
      default: '',
      trim: true,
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
      required: [true, 'Session date is required'],
      trim: true,
    },
    focusArea: {
      type: String,
      required: [true, 'Focus area is required'],
      trim: true,
    },
    durationMinutes: {
      type: Number,
      min: 10,
      max: 480,
      default: 60,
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
      required: [true, 'Performance plan title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    performanceType: {
      type: String,
      default: 'Folk Dance',
      trim: true,
    },
    folkForm: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FolkForm',
      default: null,
    },
    folkFormName: {
      type: String,
      required: [true, 'Folk form name is required'],
      trim: true,
    },
    performerGroup: {
      type: String,
      default: 'Learner Ensemble',
      trim: true,
    },
    eventDate: {
      type: String,
      default: '',
      trim: true,
    },
    eventTime: {
      type: String,
      default: '',
      trim: true,
    },
    venue: {
      type: String,
      default: 'Community Auditorium',
      trim: true,
    },
    additionalNotes: {
      type: String,
      default: '',
      trim: true,
    },
    stageType: {
      type: String,
      enum: [
        'Proscenium',
        'Open-Air Courtyard',
        'Circular / Arena',
        'Street Procession',
        'Classroom / Studio',
      ],
      default: 'Proscenium',
    },
    status: {
      type: String,
      enum: ['Draft', 'Rehearsing', 'Stage-Ready', 'Completed'],
      default: 'Draft',
    },
    costumeNotes: {
      type: String,
      default: '',
      trim: true,
    },
    musicAndCueNotes: {
      type: String,
      default: '',
      trim: true,
    },
    checklist: {
      type: [checklistItemSchema],
      default: [],
    },
    rehearsals: {
      type: [rehearsalSessionSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

performancePlanSchema.virtual('readinessPercent').get(function getReadinessPercent() {
  if (!this.checklist || this.checklist.length === 0) return 0;
  const doneCount = this.checklist.filter((item) => item.completed).length;
  return Math.round((doneCount / this.checklist.length) * 100);
});

export const PerformancePlan = mongoose.model('PerformancePlan', performancePlanSchema);
