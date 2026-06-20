// =============================================
// models/Progress.js
// =============================================
// Progress tracks which specific lessons a student
// has completed within a course.
//
// While Enrollment tracks OVERALL course completion (%),
// Progress tracks INDIVIDUAL LESSON completion.
//
// RELATIONSHIPS:
// - Progress belongs to one User (student)  → student field
// - Progress belongs to one Course          → course field
// - Progress belongs to one Lesson          → lesson field
//
// One Progress document = one student watching one lesson.
// =============================================

const mongoose = require("mongoose");

const ProgressSchema = new mongoose.Schema(
  {
    // The student whose progress this tracks
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // The course this progress is in
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    // The specific lesson this progress record is for
    lesson: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lesson",
      required: true,
    },

    // ---- Completion Status ----

    // Whether the student has fully completed this lesson
    isCompleted: {
      type: Boolean,
      default: false,
    },

    // When the student completed this lesson
    completedAt: {
      type: Date,
      default: null,
    },

    // ---- Video Progress ----

    // How many seconds into the video the student is
    // Example: 245 means they watched up to 4 min 5 sec
    // Used for the "continue watching" feature
    watchedSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },

    // The percentage of the video watched (0 to 100)
    // We mark lesson as complete when this reaches ~90%
    watchPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    // ---- Quiz Results (if this lesson has a quiz) ----

    // The student's score on the lesson quiz (0 to 100)
    quizScore: {
      type: Number,
      default: null, // null means they haven't taken it yet
      min: 0,
      max: 100,
    },

    // Whether the student passed the quiz
    quizPassed: {
      type: Boolean,
      default: null, // null means not attempted yet
    },

    // How many times the student has attempted the quiz
    quizAttempts: {
      type: Number,
      default: 0,
    },
  },

  {
    timestamps: true,
  }
);

// ---- Compound Unique Index ----
// A student can only have ONE progress record per lesson per course.
// This prevents duplicate progress records.
ProgressSchema.index({ student: 1, course: 1, lesson: 1 }, { unique: true });

// Index for quickly finding all progress records for a student in a course
// Example: "get all lessons this student completed in Course X"
ProgressSchema.index({ student: 1, course: 1 });

const Progress = mongoose.model("Progress", ProgressSchema);
module.exports = Progress;