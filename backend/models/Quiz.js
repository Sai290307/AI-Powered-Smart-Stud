const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  document: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true
  },
  question: {
    type: String,
    required: true
  },
  options: {
    type: [String],
    required: true,
    validate: {
      validator: function(v) {
        return v && v.length === 4;
      },
      message: 'Options must be exactly 4'
    }
  },
  correctAnswer: {
    type: Number,
    required: true,
    min: 0,
    max: 3
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Quiz', quizSchema);

