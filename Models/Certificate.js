// =============================================
// models/Certificate.js
// =============================================
// A Certificate is issued to a student when they
// complete 100% of a course.
//
// RELATIONSHIPS:
// - Certificate belongs to one User (student)  → student field
// - Certificate belongs to one Course          → course field
// - Certificate linked to one Enrollment       → enrollment field
// =============================================

const mongoose = require("mongoose");
const crypto = require("crypto"); // Built-in Node.js module for generating unique IDs

const CertificateSchema = new mongoose.Schema(
  {
    // The student who earned this certificate
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // The course this certificate is for
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    // The enrollment that triggered this certificate
    enrollment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Enrollment",
      required: true,
    },

    // ---- Certificate Details ----

    // A unique ID for this certificate
    // Used to verify the certificate is genuine (anti-fraud)
    // Example: "CERT-A3F9B2C1D4E5"
    certificateId: {
      type: String,
      unique: true,
      // default runs when the document is first created
      // crypto.randomBytes(8) generates 8 random bytes
      // .toString("hex") converts to a readable hex string
      // .toUpperCase() makes it look professional
      default: () => "CERT-" + crypto.randomBytes(8).toString("hex").toUpperCase(),
    },

    // The student's name as it should appear on the certificate
    // We store a copy here because the user might change their name later
    studentName: {
      type: String,
      required: true,
    },

    // The course title as it should appear on the certificate
    // Same reason — stored as a snapshot so it never changes
    courseTitle: {
      type: String,
      required: true,
    },

    // The instructor's name for the certificate signature
    instructorName: {
      type: String,
      required: true,
    },

    // When the student completed the course (the issue date)
    issuedAt: {
      type: Date,
      default: Date.now,
    },

    // ---- Certificate File ----

    // URL of the generated PDF certificate stored in Cloudinary
    // null until the PDF is generated
    pdfUrl: {
      type: String,
      default: null,
    },
  },

  {
    timestamps: true,
  }
);

// ---- Compound Unique Index ----
// A student can only earn ONE certificate per course
CertificateSchema.index({ student: 1, course: 1 }, { unique: true });

const Certificate = mongoose.model("Certificate", CertificateSchema);
module.exports = Certificate;