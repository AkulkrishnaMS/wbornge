const express = require('express');
const router = express.Router();
const Song = require('../models/Song');
const GameScore = require('../models/GameScore');

// Verify user's arrangement
router.post('/verify', async (req, res) => {
  try {
    const { songId, userArrangement } = req.body;

    const song = await Song.findById(songId);
    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }

    // Get only the lines that were played (match user arrangement length)
    const playedLines = userArrangement.length;
    const correctLyricsSubset = song.lyrics.slice(0, playedLines);
    
    // Check if arrangement matches
    const isCorrect = JSON.stringify(correctLyricsSubset) === JSON.stringify(userArrangement);
    
    // Calculate score based on correctness
    let score = 0;
    let correctPositions = 0;
    
    userArrangement.forEach((line, index) => {
      if (correctLyricsSubset[index] === line) {
        correctPositions++;
      }
    });

    score = Math.round((correctPositions / playedLines) * 100);

    res.json({
      isCorrect,
      score,
      correctPositions,
      totalLines: playedLines,
      correctLyrics: correctLyricsSubset,
      youtubeUrl: song.youtubeUrl,
      spotifyUrl: song.spotifyUrl
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Save game score
router.post('/score', async (req, res) => {
  try {
    const { songId, playerName, score, timeTaken, attempts } = req.body;

    const gameScore = new GameScore({
      songId,
      playerName,
      score,
      timeTaken,
      attempts
    });

    const savedScore = await gameScore.save();
    res.status(201).json(savedScore);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get leaderboard for a song
router.get('/leaderboard/:songId', async (req, res) => {
  try {
    const leaderboard = await GameScore.find({ songId: req.params.songId })
      .sort({ score: -1, timeTaken: 1 })
      .limit(10)
      .populate('songId', 'title artist');
    
    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get global leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const leaderboard = await GameScore.find()
      .sort({ score: -1, timeTaken: 1 })
      .limit(20)
      .populate('songId', 'title artist');
    
    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
