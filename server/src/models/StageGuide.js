import mongoose from 'mongoose';

const stageGuideSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Guide title is required'],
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
      ],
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

export const StageGuide = mongoose.model('StageGuide', stageGuideSchema);
