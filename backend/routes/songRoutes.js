const express = require('express');
const router = express.Router();
const Song = require('../models/Song');
const { fetchLyricsWithFallback } = require('../utils/lyricsAPI');
const { getSongReferences } = require('../utils/multiLanguageLyrics');

// Get all songs
router.get('/', async (req, res) => {
  try {
    const songs = await Song.find().select('title artist difficulty');
    res.json(songs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get a specific song
router.get('/:id', async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }
    res.json(song);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a new song
router.post('/', async (req, res) => {
  try {
    // Validate lyrics array
    if (!Array.isArray(req.body.lyrics) || req.body.lyrics.length < 3) {
      return res.status(400).json({ 
        message: 'Lyrics must be an array with at least 3 lines' 
      });
    }

    console.log('Creating song with', req.body.lyrics.length, 'lines');

    const song = new Song({
      title: req.body.title,
      artist: req.body.artist,
      lyrics: req.body.lyrics,
      youtubeUrl: req.body.youtubeUrl || '',
      spotifyUrl: req.body.spotifyUrl || '',
      difficulty: req.body.difficulty || 'medium'
    });

    const newSong = await song.save();
    console.log('Song saved with', newSong.lyrics.length, 'lines');
    res.status(201).json(newSong);
  } catch (error) {
    console.error('Error saving song:', error);
    res.status(400).json({ message: error.message });
  }
});

// Shuffle lyrics for a song
router.get('/:id/shuffle', async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }

    const lineCount = req.query.lines ? parseInt(req.query.lines) : song.lyrics.length;
    
    // Get the first N lines from the song
    const lyricsToShuffle = song.lyrics.slice(0, lineCount);

    // Proper shuffle algorithm (Fisher-Yates) - ensures no duplicates and proper randomization
    const shuffledLyrics = [...lyricsToShuffle];
    for (let i = shuffledLyrics.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledLyrics[i], shuffledLyrics[j]] = [shuffledLyrics[j], shuffledLyrics[i]];
    }

    res.json({
      songId: song._id,
      title: song.title,
      artist: song.artist,
      shuffledLyrics: shuffledLyrics,
      originalLength: lyricsToShuffle.length,
      correctOrder: lyricsToShuffle // Send correct order for verification
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Fetch lyrics from API
router.post('/fetch-lyrics', async (req, res) => {
  try {
    const { artist, title } = req.body;

    if (!artist || !title) {
      return res.status(400).json({ 
        message: 'Artist and title are required' 
      });
    }

    const result = await fetchLyricsWithFallback(artist, title);

    if (result.success) {
      res.json({
        success: true,
        lyrics: result.lyrics,
        artist: artist,
        title: title,
        source: result.source,
        lineCount: result.lyrics.length
      });
    } else {
      // If all APIs fail, provide helpful search links
      const references = await getSongReferences(artist, title);
      res.status(404).json({
        success: false,
        message: 'Lyrics not found in available APIs. Try these search links or enter lyrics manually:',
        references: references.references
      });
    }
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error fetching lyrics',
      error: error.message 
    });
  }
});

// Get search references for manual lyrics finding
router.post('/get-references', async (req, res) => {
  try {
    const { artist, title } = req.body;

    if (!artist || !title) {
      return res.status(400).json({ 
        message: 'Artist and title are required' 
      });
    }

    const references = await getSongReferences(artist, title);
    res.json(references);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error generating references',
      error: error.message 
    });
  }
});

// Delete a song
router.delete('/:id', async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }
    await song.deleteOne();
    res.json({ message: 'Song deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Edit/Update a song
router.put('/:id', async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }

    // If lyrics provided, validate it's an array with at least 3 lines
    if (req.body.lyrics) {
      if (!Array.isArray(req.body.lyrics) || req.body.lyrics.length < 3) {
        return res.status(400).json({ message: 'Lyrics must be an array with at least 3 lines' });
      }
      song.lyrics = req.body.lyrics;
    }

    if (req.body.title) song.title = req.body.title;
    if (req.body.artist) song.artist = req.body.artist;
    song.youtubeUrl = req.body.youtubeUrl || song.youtubeUrl || '';
    song.spotifyUrl = req.body.spotifyUrl || song.spotifyUrl || '';
    song.difficulty = req.body.difficulty || song.difficulty || 'medium';

    const updated = await song.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
