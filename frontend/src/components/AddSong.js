import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import './AddSong.css';

function AddSong() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    lyrics: '',
    youtubeUrl: '',
    spotifyUrl: '',
    difficulty: 'medium'
  });
  const [loading, setLoading] = useState(false);
  const [fetchingLyrics, setFetchingLyrics] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchReferences, setSearchReferences] = useState(null);
  const { id: songId } = useParams();
  const [isEditMode, setIsEditMode] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFetchLyrics = async () => {
    if (!formData.artist || !formData.title) {
      setError('Please enter artist and title first');
      return;
    }

    setFetchingLyrics(true);
    setError('');
    setSuccess('');
    setSearchReferences(null);

    try {
      const response = await axios.post('/api/songs/fetch-lyrics', {
        artist: formData.artist,
        title: formData.title
      });

      if (response.data.success) {
        // Join lyrics array back into text with newlines
        setFormData({
          ...formData,
          lyrics: response.data.lyrics.join('\n')
        });
        setSuccess(`Lyrics fetched successfully! (${response.data.lineCount} lines)`);
      }
    } catch (err) {
      if (err.response?.data?.references) {
        // Show search links if API couldn't find lyrics
        setSearchReferences(err.response.data.references);
        setError('Lyrics not found in APIs. Use the links below to find and copy lyrics manually:');
      } else {
        setError(
          err.response?.data?.message || 
          'Failed to fetch lyrics. You can enter them manually or use the search links below.'
        );
      }
      
      // Always try to get reference links
      try {
        const refResponse = await axios.post('/api/songs/get-references', {
          artist: formData.artist,
          title: formData.title
        });
        if (refResponse.data.references) {
          setSearchReferences(refResponse.data.references);
        }
      } catch (refErr) {
        console.error('Failed to get references:', refErr);
      }
    } finally {
      setFetchingLyrics(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.title || !formData.artist || !formData.lyrics) {
      setError('Please fill in all required fields');
      return;
    }

    // Sanitize and split lyrics into array
    const sanitizeLyrics = (text) => {
      if (!text) return [];

      // Remove HTML tags
      let cleaned = text.replace(/<[^>]+>/g, '');
      // Remove timestamps like [00:12] or (00:12)
      cleaned = cleaned.replace(/\[?\(?\d{1,2}:\d{2}\)?\]?/g, '');
      // Normalize CRLF to LF
      cleaned = cleaned.replace(/\r\n?/g, '\n');

      const lines = cleaned
        .split('\n')
        .map(l => l.trim())
        .filter(l => l.length > 0)
        .filter(l => {
          // remove stage directions like [Chorus], (Instrumental), VERSE 1, etc.
          if (/^\[.*\]$/.test(l) || /^\(.*\)$/.test(l)) return false;
          if (/^(verse|chorus|intro|outro|bridge|repeat|instrumental|solo|hook|pre-?chorus|refrain)\b\s*\d*/i.test(l)) return false;
          // remove lines that are just punctuation or numbers
          if (/^[^a-zA-Z0-9]+$/.test(l)) return false;
          return true;
        })
        // strip remaining unwanted surrounding punctuation
        .map(l => l.replace(/^["'\-–—\s]+|["'\-–—\s]+$/g, ''))
        .filter(l => l.length > 0);

      return lines;
    };

    const lyricsArray = sanitizeLyrics(formData.lyrics);

    if (lyricsArray.length < 3) {
      setError('Please enter at least 3 lines of lyrics');
      return;
    }

    console.log('Submitting lyrics:', lyricsArray.length, 'lines');
    setLoading(true);

    try {
      let response;
      if (isEditMode && songId) {
        response = await axios.put(`/api/songs/${songId}`, {
          title: formData.title,
          artist: formData.artist,
          lyrics: lyricsArray,
          youtubeUrl: formData.youtubeUrl,
          spotifyUrl: formData.spotifyUrl,
          difficulty: formData.difficulty
        });
        setSuccess(`Song updated successfully with ${lyricsArray.length} lines!`);
      } else {
        response = await axios.post('/api/songs', {
          title: formData.title,
          artist: formData.artist,
          lyrics: lyricsArray,
          youtubeUrl: formData.youtubeUrl,
          spotifyUrl: formData.spotifyUrl,
          difficulty: formData.difficulty
        });
        setSuccess(`Song added successfully with ${lyricsArray.length} lines!`);
      }

      console.log('Song saved:', response.data);
      setTimeout(() => {
        navigate('/');
      }, 1400);
    } catch (err) {
      console.error('Error saving song:', err);
      setError('Failed to save song. Please try again.');
      setLoading(false);
    }
  };

  // If songId param present, load song for editing
  useEffect(() => {
    const loadSong = async () => {
      if (!songId) return;
      setIsEditMode(true);
      try {
        const resp = await axios.get(`/api/songs/${songId}`);
        const song = resp.data;
        setFormData({
          title: song.title || '',
          artist: song.artist || '',
          lyrics: Array.isArray(song.lyrics) ? song.lyrics.join('\n') : (song.lyrics || ''),
          youtubeUrl: song.youtubeUrl || '',
          spotifyUrl: song.spotifyUrl || '',
          difficulty: song.difficulty || 'medium'
        });
      } catch (err) {
        console.error('Failed to load song for editing:', err);
        setError('Failed to load song for editing');
      }
    };

    loadSong();
  }, [songId]);

  return (
    <div className="container add-song-container">
      <div className="header">
        <h1>Add New Song</h1>
        <p>Add a song with lyrics for the game</p>
      </div>

      <button className="btn btn-secondary" onClick={() => navigate('/')}>
        ← Back to Home
      </button>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      <form onSubmit={handleSubmit} className="add-song-form">
        <div className="form-group">
          <label>Song Title *</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter song title"
            required
          />
        </div>

        <div className="form-group">
          <label>Artist *</label>
          <input
            type="text"
            name="artist"
            value={formData.artist}
            onChange={handleChange}
            placeholder="Enter artist name"
            required
          />
        </div>

        <div className="fetch-lyrics-section">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleFetchLyrics}
            disabled={fetchingLyrics || !formData.artist || !formData.title}
          >
            {fetchingLyrics ? '🔄 Fetching...' : '🎵 Fetch Lyrics from API'}
          </button>
          <small>Or enter lyrics manually below</small>
          
          {searchReferences && (
            <div className="search-references">
              <p><strong>🔍 Find lyrics manually from these sources:</strong></p>
              <small className="lang-support">✅ Supports Kannada, Hindi, Tamil, Telugu & all languages!</small>
              <div className="reference-links">
                {searchReferences.lyricsbull && (
                  <a href={searchReferences.lyricsbull} target="_blank" rel="noopener noreferrer" className="ref-link kannada">
                    🎵 LyricsBull (Kannada)
                  </a>
                )}
                {searchReferences.lyricsraag && (
                  <a href={searchReferences.lyricsraag} target="_blank" rel="noopener noreferrer" className="ref-link kannada">
                    📝 LyricsRaag (Regional)
                  </a>
                )}
                {searchReferences.genius && (
                  <a href={searchReferences.genius} target="_blank" rel="noopener noreferrer" className="ref-link">
                    🌟 Genius
                  </a>
                )}
                {searchReferences.musixmatch && (
                  <a href={searchReferences.musixmatch} target="_blank" rel="noopener noreferrer" className="ref-link">
                    🎤 Musixmatch
                  </a>
                )}
                {searchReferences.hinditracks && (
                  <a href={searchReferences.hinditracks} target="_blank" rel="noopener noreferrer" className="ref-link kannada">
                    🎬 HindiTracks (Indian)
                  </a>
                )}
                {searchReferences.google && (
                  <a href={searchReferences.google} target="_blank" rel="noopener noreferrer" className="ref-link google">
                    🔍 Google Search
                  </a>
                )}
              </div>
              <small className="instructions">📋 Click any link → Find your song → Copy lyrics → Paste below ⬇️</small>
            </div>
          )}
        </div>

        <div className="form-group">
          <label>Lyrics * (one line per row)</label>
          <textarea
            name="lyrics"
            value={formData.lyrics}
            onChange={handleChange}
            placeholder="Enter lyrics, one line per row&#10;Example:&#10;First line of the song&#10;Second line of the song&#10;Third line of the song"
            rows="10"
            required
          />
          <small>Enter each line of lyrics on a new line (minimum 3 lines)</small>
        </div>

        <div className="form-group">
          <label>Difficulty</label>
          <select
            name="difficulty"
            value={formData.difficulty}
            onChange={handleChange}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        <div className="form-group">
          <label>YouTube URL (optional)</label>
          <input
            type="url"
            name="youtubeUrl"
            value={formData.youtubeUrl}
            onChange={handleChange}
            placeholder="https://www.youtube.com/watch?v=..."
          />
        </div>

        <div className="form-group">
          <label>Spotify URL (optional)</label>
          <input
            type="url"
            name="spotifyUrl"
            value={formData.spotifyUrl}
            onChange={handleChange}
            placeholder="https://open.spotify.com/track/..."
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Adding...' : '✓ Add Song'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/')}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddSong;
