import mongoose from 'mongoose';

const folkFormSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Folk form title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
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
    state: {
      type: String,
      default: '',
      trim: true,
    },
    originPlace: {
      type: String,
      required: [true, 'Origin place is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Folk Dance',
        'Folk Music',
        'Folk Theatre',
        'Ritual & Narrative',
        'Percussion Ensemble',
      ],
    },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    summary: {
      type: String,
      required: [true, 'Summary is required'],
      trim: true,
    },
    originHistory: {
      type: String,
      required: [true, 'Origin history is required'],
      trim: true,
    },
    culturalSignificance: {
      type: String,
      required: [true, 'Cultural significance is required'],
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
      default: '',
      trim: true,
    },
    stageFormation: {
      type: String,
      default: '',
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
    idealGroupSize: {
      type: String,
      default: '4-12 performers',
      trim: true,
    },
    accentColor: {
      type: String,
      default: '#B84A2E',
      trim: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    imageUrl: {
      type: String,
      default: '',
      trim: true,
    },
    imageAttribution: {
      type: String,
      default: '',
      trim: true,
    },
    imageSourceUrl: {
      type: String,
      default: '',
      trim: true,
    },
    videoUrl: {
      type: String,
      default: '',
      trim: true,
    },
    references: {
      type: [
        {
          title: { type: String, required: true },
          url: { type: String, default: '' },
          source: { type: String, default: '' },
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

folkFormSchema.index({ title: 'text', originPlace: 'text', summary: 'text', instruments: 'text' });

export const FolkForm = mongoose.model('FolkForm', folkFormSchema);
