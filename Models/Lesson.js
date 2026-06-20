// =============================================
// models/Lesson.js
// =============================================
// A Lesson is one video/reading inside a course section.
// Each lesson belongs to one Course and one Section.
//
// RELATIONSHIPS:
// - Lesson belongs to one Course   → course field
// - Lesson has one Quiz            → handled in Quiz model
// - Lesson tracked in Progress     → handled in Progress model
// =============================================

const mongoose = require("mongoose");

const LessonSchema = new mongoose.Schema(
  {
    // The title of this lesson
    // Example: "Setting up Express.js"
    title: {
      type: String,
      required: [true, "Lesson title is required"],
      trim: true,
      maxlength: [150, "Title cannot exceed 150 characters"],
    },

    // A short summary of what this lesson covers
    description: {
      type: String,
      default: "",
      maxlength: [500, "Description cannot exceed 500 characters"],
    },

    // ---- Which Course this Lesson belongs to ----
    // This creates the relationship: Lesson → Course
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: [true, "Course reference is required"],
    },

    // Which section number inside the course this lesson belongs to
    // Example: sectionOrder: 2 means it's in the 2nd section
    sectionOrder: {
      type: Number,
      required: true,
    },

    // The position of this lesson within its section (1, 2, 3...)
    // Used to sort lessons in the correct order
    order: {
      type: Number,
      required: true,
    },

    // ---- Content Type ----

    // What kind of content this lesson has
    // "video"   = a video lesson (most common)
    // "reading" = text-based lesson (no video)
    // "quiz"    = a quiz lesson (links to a Quiz document)
    contentType: {
      type: String,
      enum: ["video", "reading", "quiz"],
      default: "video",
    },

    // ---- Video Content ----

    // URL of the video stored in Cloudinary
    videoUrl: {
      type: String,
      default: "",
    },

    // Cloudinary's public_id for the video
    // We need this to delete the video from Cloudinary later
    videoPublicId: {
      type: String,
      default: "",
    },

    // How long the video is in seconds
    // Example: 423 = 7 minutes 3 seconds
    duration: {
      type: Number,
      default: 0,
    },

    // ---- Reading Content ----

    // Rich text content for reading lessons
    // Stored as HTML string (from a rich text editor on the frontend)
    content: {
      type: String,
      default: "",
    },

    // ---- Attachments ----

    // PDF files or other downloadable resources for this lesson
    // Each attachment has a name and a URL
    attachments: [
      {
        // The display name of the file
        // Example: "Exercise Files.pdf"
        name: {
          type: String,
          required: true,
        },

        // The Cloudinary URL where the file is stored
        url: {
          type: String,
          required: true,
        },

        // The Cloudinary public_id (needed to delete the file later)
        publicId: {
          type: String,
        },
      },
    ],

    // ---- Availability ----

    // isPreview: true means this lesson is FREE to watch
    // even if the course is paid. Good for showing a sample.
    isPreview: {
      type: Boolean,
      default: false,
    },

    // isPublished: false means the lesson is hidden (instructor still working on it)
    isPublished: {
      type: Boolean,
      default: false,
    },

    // ---- AI Content ----

    // AI-generated transcript of the video lesson
    // Used by the RAG AI tutor to answer student questions
    transcript: {
      type: String,
      default: "",
    },

    // AI-generated key points summary of the lesson
    aiNotes: {
      type: String,
      default: "",
    },
  },

  {
    timestamps: true,
  }
);

// Index for fast lookup of all lessons in a course
LessonSchema.index({ course: 1, order: 1 });

const Lesson = mongoose.model("Lesson", LessonSchema);
module.exports = Lesson;