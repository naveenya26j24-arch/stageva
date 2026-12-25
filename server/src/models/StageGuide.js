import mongoose from 'mongoose';

const stageGuideSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Guide title is required'],
      trim: true,
    },
    slug: {
      type: String,
      default: '',
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Stagecraft',
        'Costume & Props',
        'Rhythm & Cueing',
        'Warm-up & Safety',
        'Glossary',
        'Cultural Heritage',
      ],
    },
    author: {
      type: String,
      default: 'Stageva Editorial Collective',
      trim: true,
    },
    source: {
      type: String,
      default: 'Stageva Folk Stagecraft Archive',
      trim: true,
    },
    sourceUrl: {
      type: String,
      default: '',
      trim: true,
    },
    readTimeMinutes: {
      type: Number,
      min: 1,
      max: 60,
      default: 5,
    },
    summary: {
      type: String,
      required: [true, 'Summary is required'],
      trim: true,
    },
    keyTakeaways: {
      type: [String],
      default: [],
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

stageGuideSchema.pre('validate', function ensureSlug(next) {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  next();
});

export const StageGuide = mongoose.model('StageGuide', stageGuideSchema);
