import mongoose from 'mongoose';

const galleryImageSchema = new mongoose.Schema(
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
        'Costume & Craft',
      ],
    },
    region: {
      type: String,
      default: 'South India',
      trim: true,
    },
    state: {
      type: String,
      default: '',
      trim: true,
    },
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    attribution: {
      type: String,
      required: true,
      trim: true,
    },
    license: {
      type: String,
      default: 'CC BY-SA',
      trim: true,
    },
    sourceUrl: {
      type: String,
      required: true,
      trim: true,
    },
    caption: {
      type: String,
      default: '',
      trim: true,
    },
    folkFormSlug: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export const GalleryImage = mongoose.model('GalleryImage', galleryImageSchema);
