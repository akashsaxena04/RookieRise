const mongoose = require('mongoose');

const experienceSchema = new mongoose.Schema(
  {
    rookieId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      default: null,
    },
    companyName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    roleTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    employmentStatus: {
      type: String,
      enum: ['applied', 'interviewed', 'offered', 'working', 'completed', 'rejected'],
      required: true,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    experience: {
      type: String,
      required: true,
      trim: true,
      maxlength: 4000,
    },
    improvements: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    recruiterReply: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
  },
  { timestamps: true }
);

experienceSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Experience', experienceSchema);
