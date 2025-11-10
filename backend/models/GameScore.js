const mongoose = require('mongoose');

const gameScoreSchema = new mongoose.Schema({
  songId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Song',
    required: true
  },
  playerName: {
    type: String,
    required: true,
    trim: true
  },
  score: {
    type: Number,
    required: true
  },
  timeTaken: {
    type: Number, // in seconds
    required: true
  },
  attempts: {
    type: Number,
    default: 1
  },
  playedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('GameScore', gameScoreSchema);
