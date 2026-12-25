import mongoose from 'mongoose';

const calendarEventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
    },
    eventType: {
      type: String,
      enum: ['Performance', 'Rehearsal', 'Task', 'Deadline'],
      default: 'Rehearsal',
    },
    date: {
      type: String,
      required: [true, 'Event date is required'],
      trim: true,
    },
    time: {
      type: String,
      default: '18:00',
      trim: true,
    },
    location: {
      type: String,
      default: '',
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    reminderEnabled: {
      type: Boolean,
      default: true,
    },
    reminderMinutesBefore: {
      type: Number,
      default: 60,
      min: 5,
      max: 10080,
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

export const CalendarEvent = mongoose.model('CalendarEvent', calendarEventSchema);
