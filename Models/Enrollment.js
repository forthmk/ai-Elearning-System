// =============================================
// models/Enrollment.js
// =============================================
// An Enrollment record is created when a student
// joins a course. It links a User to a Course.
//
// RELATIONSHIPS:
// - Enrollment belongs to one User (student)  → student field
// - Enrollment belongs to one Course          → course field
// =============================================

const mongoose = require("mongoose");

const EnrollmentSchema = new mongoose.Schema(
  {
    // The student who enrolled
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Student reference is required"],
    },

    // The course they enrolled in
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: [true, "Course reference is required"],
    },

    // ---- Payment Info ----

    // How much the student paid for this course
    // 0 if the course is free
    amountPaid: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Payment status
    // "free"      = course was free, no payment needed
    // "paid"      = student paid successfully
    // "refunded"  = payment was refunded
    paymentStatus: {
      type: String,
      enum: ["free", "paid", "refunded"],
      default: "free",
    },

    // ---- Progress Tracking ----

    // Overall completion percentage (0 to 100)
    // Updated every time the student completes a lesson
    completionPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    // Whether the student has finished 100% of the course
    isCompleted: {
      type: Boolean,
      default: false,
    },

    // When the student finished the course (null if not yet)
    completedAt: {
      type: Date,
      default: null,
    },

    // The last lesson the student was watching
    // So we can show "Continue where you left off"
    lastAccessedLesson: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lesson",
      default: null,
    },

    // When the student last accessed the course
    lastAccessedAt: {
      type: Date,
      default: Date.now,
    },

    // ---- Certificate ----

    // Reference to the Certificate document (if earned)
    // null means no certificate yet
    certificate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Certificate",
      default: null,
    },
  },

  {
    timestamps: true,
  }
);

// ---- Compound Unique Index ----
// Prevents a student from enrolling in the same course twice.
// The combination of student + course must be unique.
// Example: student A can only have ONE enrollment record for Course X.
EnrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

const Enrollment = mongoose.model("Enrollment", EnrollmentSchema);
module.exports = Enrollment;