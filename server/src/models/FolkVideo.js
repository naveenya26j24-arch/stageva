import mongoose from 'mongoose';

const folkVideoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Folk Dance',
        'Folk Theatre',
        'Percussion Ensemble',
        'Ritual & Narrative',
        'Stagecraft Tutorial',
      ],
    },
    region: {
      type: String,
      default: 'South India',
      trim: true,
    },
    folkFormSlug: {
      type: String,
      default: '',
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    duration: {
      type: String,
      default: '06:30',
      trim: true,
    },
    thumbnailUrl: {
      type: String,
      default: '',
      trim: true,
    },
    videoUrl: {
      type: String,
      required: true,
      trim: true,
    },
    sourceLabel: {
      type: String,
      default: 'Cultural Archive Video Reference',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export const FolkVideo = mongoose.model('FolkVideo', folkVideoSchema);
