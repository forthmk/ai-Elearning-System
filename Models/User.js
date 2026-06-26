// =============================================
// models/User.js
// =============================================
// This defines a User in the E-Learning Platform.
// Users can have roles: Student, Instructor, or Admin
// Authentication is via Passport.js with Google OAuth 2.0
//
// RELATIONSHIPS:
// - User (as instructor) has many Courses
// - User (as student) has many Enrollments
// - User has many Quiz Attempts
// - User has Progress tracking for each course
// =============================================

const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    // ---- Google OAuth ----

    // Unique ID from Google
    // This is how we identify the user when they log in with Google
    googleId: {
      type: String,
      unique: true,
      sparse: true, // sparse allows null values (for future non-OAuth users)
    },

    // Email address (primary identifier)
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, "Please enter a valid email"],
    },

    // ---- Profile Info ----

    // User's full name
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
    },

    // User's last name
    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
    },

    // URL of profile picture from Google or Cloudinary
    profilePicture: {
      type: String,
      default: "", // Can be empty initially
    },

    // Short bio about the user
    bio: {
      type: String,
      maxlength: [500, "Bio cannot exceed 500 characters"],
      default: "",
    },

    // ---- Role & Permissions ----

    // User's role in the platform
    // "student"   = can enroll in courses, take quizzes, see progress
    // "instructor" = can create/edit courses, see student progress
    // "admin"     = can manage users, view platform analytics, moderate content
    role: {
      type: String,
      enum: ["student", "instructor", "admin"],
      default: "student", // New users start as students
    },

    // ---- Account Status ----

    // Is the user's email verified?
    // With Google OAuth, this is always true (Google verified it)
    // But we keep this field for future local auth or email verification
    isEmailVerified: {
      type: Boolean,
      default: true, // Google OAuth users are pre-verified
    },

    // Is the account active?
    // Admins can deactivate users without deleting them
    isActive: {
      type: Boolean,
      default: true,
    },

    // ---- Learning Preferences ----

    // Language preference for the platform
    preferredLanguage: {
      type: String,
      enum: ["en", "tl", "es", "fr"], // English, Tagalog, Spanish, French
      default: "en",
    },

    // Timezone for scheduling
    timezone: {
      type: String,
      default: "Asia/Manila", // Your location
    },

    // ---- Instructor Details (only if role === "instructor") ----

    // A short tagline for the instructor profile
    // Example: "Full-stack developer with 10 years experience"
    instructorTagline: {
      type: String,
      maxlength: [200, "Tagline cannot exceed 200 characters"],
      default: "",
    },

    // Link to instructor's portfolio or website
    instructorWebsite: {
      type: String,
      default: "",
    },

    // ---- Stats ----

    // For instructors: how many courses have they created?
    totalCoursesCreated: {
      type: Number,
      default: 0,
    },

    // For students: how many courses are they enrolled in?
    totalCoursesEnrolled: {
      type: Number,
      default: 0,
    },

    // For students: how many courses have they completed?
    totalCoursesCompleted: {
      type: Number,
      default: 0,
    },

    // Total certificates earned by the student
    certificatesEarned: {
      type: Number,
      default: 0,
    },

    // Average rating as an instructor (1-5)
    instructorRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    // ---- Session & Security ----

    // Last time the user logged in
    // Useful for tracking active users and security audits
    lastLoginAt: {
      type: Date,
      default: null,
    },

    // IP address of the last login (for security)
    lastLoginIp: {
      type: String,
      default: "",
    },
  },

  {
    timestamps: true, // Automatically adds createdAt and updatedAt
  }
);

// =============================================
// VIRTUAL FIELD
// =============================================
// A virtual field is computed on-the-fly, not stored in the database.
// We use this to combine firstName + lastName into a full name.
UserSchema.virtual("fullName").get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// =============================================
// INDEXES (for fast queries)
// =============================================
UserSchema.index({ email: 1 });        // Fast lookup by email
UserSchema.index({ googleId: 1 });     // Fast lookup by Google ID (OAuth)
UserSchema.index({ role: 1 });         // Fast filtering by role
UserSchema.index({ createdAt: -1 });   // For sorting by newest users

// =============================================
// MIDDLEWARE (pre-save hook)
// =============================================
// This runs BEFORE saving to ensure data consistency
UserSchema.pre("save", function (next) {
  // TODO: Update lastLoginAt when user logs in
  // (you'll do this in the authController)
  next();
});

// =============================================
// METHODS (reusable functions on User documents)
// =============================================

// Method to check if user is an instructor
UserSchema.methods.isInstructor = function () {
  return this.role === "instructor";
};

// Method to check if user is an admin
UserSchema.methods.isAdmin = function () {
  return this.role === "admin";
};

// Method to update last login (called after successful OAuth)
UserSchema.methods.updateLastLogin = function (ipAddress = "") {
  this.lastLoginAt = new Date();
  if (ipAddress) this.lastLoginIp = ipAddress;
  return this.save();
};

// Export the model
const User = mongoose.model("User", UserSchema);
module.exports = User;