const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const achievementSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    unlockedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const userSchema = mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Email required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, "Name required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
    },
    password: {
      type: String,
      required: [true, "Password required"],
      minlength: 6,
      select: false,
    },
    // Gamification Fields
    xp: {
      type: Number,
      default: 0,
    },
    level: {
      type: Number,
      default: 1,
    },
    streak: {
      type: Number,
      default: 0,
    },
    lastActiveDate: {
      type: Date,
      default: null,
    },
    achievements: {
      type: [achievementSchema],
      default: [],
    },
    stats: {
      documentsUploaded: { type: Number, default: 0 },
      quizzesCompleted: { type: Number, default: 0 },
      flashcardsReviewed: { type: Number, default: 0 },
      chatsSent: { type: Number, default: 0 },
      totalDaysActive: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  },
);

// Encrypt password
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password
userSchema.methods.matchPassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

module.exports = mongoose.model("User", userSchema);
