import mongoose from 'mongoose';

const stageGuideSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Guide title is required'],
      trim: true,
      maxlength: 140,
    },
    category: {
      type: String,
      enum: [
        'Stagecraft',
        'Costume & Props',
        'Rhythm & Acoustics',
        'Warm-Up & Injury Care',
        'Glossary',
      ],
      required: true,
    },
    readTimeMinutes: {
      type: Number,
      min: 1,
      max: 60,
      default: 5,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
    },
    keyPoints: {
      type: [String],
      default: [],
    },
    applicableCategories: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export const StageGuide = mongoose.model('StageGuide', stageGuideSchema);
