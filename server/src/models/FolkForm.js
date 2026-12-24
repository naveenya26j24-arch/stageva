import mongoose from 'mongoose';

const folkFormSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Folk form title is required'],
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    region: {
      type: String,
      required: [true, 'Region is required'],
      trim: true,
    },
    originPlace: {
      type: String,
      required: [true, 'Origin place is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: [
        'Dance',
        'Music & Storytelling',
        'Theatre & Mask',
        'Percussion Ensemble',
        'Ritual & Processional',
      ],
      default: 'Dance',
    },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    summary: {
      type: String,
      required: [true, 'Summary is required'],
      trim: true,
      maxlength: 320,
    },
    originHistory: {
      type: String,
      required: [true, 'Origin and history details are required'],
      trim: true,
    },
    culturalSignificance: {
      type: String,
      default: '',
      trim: true,
    },
    instruments: {
      type: [String],
      default: [],
    },
    costumesAndProps: {
      type: [String],
      default: [],
    },
    rhythmAndTempo: {
      type: String,
      default: 'Traditional rhythmic cycle taught with live percussion cues.',
      trim: true,
    },
    stageFormation: {
      type: String,
      default: 'Semi-circular or processional ensemble arrangement.',
      trim: true,
    },
    rehearsalTips: {
      type: [String],
      default: [],
    },
    estimatedPrepWeeks: {
      type: Number,
      min: 1,
      max: 52,
      default: 4,
    },
    ensembleSize: {
      type: String,
      default: '4–12 performers',
      trim: true,
    },
    accentColor: {
      type: String,
      default: '#b84a2c',
      trim: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

folkFormSchema.index({ title: 'text', summary: 'text', originPlace: 'text', region: 'text' });

export function toSlug(text = '') {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

folkFormSchema.pre('validate', function ensureSlug(next) {
  if (!this.slug && this.title) {
    this.slug = toSlug(this.title);
  }
  next();
});

export const FolkForm = mongoose.model('FolkForm', folkFormSchema);
