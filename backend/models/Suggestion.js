import mongoose from 'mongoose';

const suggestionSchema = new mongoose.Schema({
  suggestion: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    default: 'anonymous',
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'implemented'],
    default: 'pending'
  }
}, {
  timestamps: true
});

export default mongoose.model('Suggestion', suggestionSchema);