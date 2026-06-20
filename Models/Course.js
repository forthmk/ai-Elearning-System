// =============================================
// models/Course.js
// =============================================
// This defines what a Course looks like in MongoDB.
// A course is the main product of the platform —
// it contains sections, lessons, and quizzes.
//
// RELATIONSHIPS:
// - Course belongs to one User (the instructor)  → instructor field
// - Course has many Lessons                      → handled in Lesson model
// - Course has many Enrollments                  → handled in Enrollment model
// =============================================

const mongoose = require("mongoose");

const CourseSchema = new mongoose.Schema(
  {
    // ---- Basic Info ----

    // The title of the course
    // Example: "Complete Node.js Developer Course"
    title: {
      type: String,
      required: [true, "Course title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },

    // A detailed description of what the course covers
    description: {
      type: String,
      required: [true, "Course description is required"],
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },

    // Short one-liner shown on the course card
    // Example: "Learn Node.js from scratch to advanced"
    shortDescription: {
      type: String,
      maxlength: [200, "Short description cannot exceed 200 characters"],
      default: "",
    },

    // URL of the course thumbnail image stored in Cloudinary
    thumbnail: {
      type: String,
      default: "",
    },

    // ---- Categorization ----

    // The subject category of the course
    // Example: "Web Development", "Data Science", "Design"
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },

    // Tags help with searching and filtering
    // Example: ["javascript", "node", "backend"]
    tags: [
      {
        type: String,
        lowercase: true, // Always store tags in lowercase
        trim: true,
      },
    ],

    // Difficulty level of the course
    level: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      default: "beginner",
    },

    // ---- Pricing ----

    // Price in Philippine Peso (or whatever currency you choose)
    // 0 means the course is free
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
      default: 0,
    },

    // If the course is free, this is true
    // We compute this from price but store it for easy filtering
    isFree: {
      type: Boolean,
      default: true,
    },

    // ---- Instructor ----

    // The user who created this course
    // ObjectId reference means it points to a document in the User collection
    // ref: "User" allows us to use .populate("instructor") to get full user data
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Instructor is required"],
    },

    // ---- Course Status ----

    // draft     = instructor is still building it, not visible to students
    // published = visible and enrollable by students
    // archived  = hidden from students, no new enrollments
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },

    // ---- Course Structure ----

    // Sections are groupings of lessons
    // Example: Section 1 - Introduction, Section 2 - Advanced Topics
    // Each section is an object embedded INSIDE the course document
    // This is called an "embedded document" in MongoDB
    sections: [
      {
        // Title of this section
        title: {
          type: String,
          required: true,
          trim: true,
        },

        // The order this section appears in (1, 2, 3...)
        order: {
          type: Number,
          required: true,
        },

        // List of lesson IDs that belong to this section
        // These are references to Lesson documents
        lessons: [
          {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Lesson",
          },
        ],
      },
    ],

    // ---- Learning Outcomes ----

    // What students will learn by the end of the course
    // Example: ["Build REST APIs", "Connect to MongoDB", "Deploy to Heroku"]
    whatYouWillLearn: [
      {
        type: String,
        trim: true,
      },
    ],

    // Requirements students should have before taking the course
    // Example: ["Basic HTML knowledge", "A computer with internet"]
    requirements: [
      {
        type: String,
        trim: true,
      },
    ],

    // ---- Stats (updated automatically) ----

    // Total number of students enrolled in this course
    // We update this every time someone enrolls
    enrollmentCount: {
      type: Number,
      default: 0,
    },

    // Average rating from student reviews (1.0 to 5.0)
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    // Total number of reviews submitted
    reviewCount: {
      type: Number,
      default: 0,
    },

    // Total duration of all lessons combined (in minutes)
    totalDuration: {
      type: Number,
      default: 0,
    },

    // ---- AI Generated Content ----

    // AI-generated summary of the course (created by our AI feature)
    // Instructors can generate this with one click
    aiSummary: {
      type: String,
      default: "",
    },
  },

  {
    // Automatically adds createdAt and updatedAt
    timestamps: true,
  }
);

// =============================================
// MIDDLEWARE (pre-save hook)
// =============================================
// This runs automatically BEFORE a course is saved to MongoDB.
// We use it to keep isFree in sync with the price field.
CourseSchema.pre("save", function (next) {
  // If price is 0, the course is free
  this.isFree = this.price === 0;
  // Call next() to continue saving the document
  next();
});

// =============================================
// INDEX
// =============================================
// Indexes make search queries faster.
// Without indexes, MongoDB scans every document to find matches.
// With indexes, it's like a book index — it jumps straight to the result.
CourseSchema.index({ title: "text", description: "text", tags: "text" });
CourseSchema.index({ category: 1 });   // 1 = ascending sort
CourseSchema.index({ instructor: 1 });
CourseSchema.index({ status: 1 });

const Course = mongoose.model("Course", CourseSchema);
module.exports = Course;