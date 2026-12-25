import mongoose from 'mongoose';

const milestoneSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Milestone title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    targetDate: {
      type: String,
      required: [true, 'Target date is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Planned', 'In Progress', 'Achieved'],
      default: 'Planned',
    },
    progressPercent: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    linkedPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PerformancePlan',
      default: null,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Milestone = mongoose.model('Milestone', milestoneSchema);
