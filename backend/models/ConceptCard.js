const { model, Schema } = require('mongoose');

const conceptCardSchema = new Schema({
  document: {
    type: Schema.Types.ObjectId,
    ref: 'Document',
    required: true,
  },
  concept: {
    type: String,
    required: true,
    minlength: 3,
  },
  definition: {
    type: String,
    required: true,
    minlength: 10,
  },
  tags: {
    type: [String],
    default: [],
  },
  summary: {
    type: String,
  },
}, {
  timestamps: true,
});

module.exports = model('ConceptCard', conceptCardSchema);