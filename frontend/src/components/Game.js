import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Game.css';

function Game() {
  const { songId } = useParams();
  const navigate = useNavigate();
  const [songData, setSongData] = useState(null);
  const [shuffledLyrics, setShuffledLyrics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [playerName, setPlayerName] = useState('');
  const [showNameInput, setShowNameInput] = useState(false);
  const [totalLines, setTotalLines] = useState(0);
  const [selectedLineCount, setSelectedLineCount] = useState(null);
  const [showLineSelector, setShowLineSelector] = useState(true);

  useEffect(() => {
    fetchSongDetails();
  }, [songId]);

  const fetchSongDetails = async () => {
    try {
      const response = await axios.get(`/api/songs/${songId}`);
      setSongData(response.data);
      setTotalLines(response.data.lyrics.length);
      setLoading(false);
    } catch (err) {
      setError('Failed to load song. Please try again.');
      setLoading(false);
    }
  };

  const startGame = async (lineCount) => {
    setSelectedLineCount(lineCount);
    setShowLineSelector(false);
    setStartTime(Date.now());
    
    try {
      // Pass line count to backend to get first N lines shuffled
      const response = await axios.get(`/api/songs/${songId}/shuffle?lines=${lineCount}`);
      
      // Use all shuffled lyrics returned (they are already the first N lines)
      const lyricsToUse = response.data.shuffledLyrics;
      
      // Ensure no duplicates
      const uniqueLyrics = lyricsToUse.filter(
        (line, index, self) => self.indexOf(line) === index
      );
      
      console.log(`Playing with first ${lineCount} lines of the song (${uniqueLyrics.length} lines after deduplication)`);
      setShuffledLyrics(uniqueLyrics);
    } catch (err) {
      setError('Failed to load lyrics. Please try again.');
    }
  };

  const handleDragStart = (index) => {
    setDraggedItem(index);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (index) => {
    if (draggedItem === null || draggedItem === index) return;

    const items = Array.from(shuffledLyrics);
    const draggedItemContent = items[draggedItem];
    
    // Remove from old position
    items.splice(draggedItem, 1);
    // Insert at new position
    items.splice(index, 0, draggedItemContent);
    
    // Verify no duplicates (safety check)
    const uniqueItems = [...new Set(items)];
    if (uniqueItems.length !== items.length) {
      console.error('Duplicate detected! Reverting...');
      return;
    }
    
    setShuffledLyrics(items);
    setDraggedItem(null);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  const [draggedItem, setDraggedItem] = useState(null);

  const handleSubmit = async () => {
    setAttempts(attempts + 1);
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);

    try {
      const response = await axios.post('/api/game/verify', {
        songId: songId,
        userArrangement: shuffledLyrics
      });

      setResult({
        ...response.data,
        timeTaken
      });

      if (response.data.isCorrect) {
        setShowNameInput(true);
      }
    } catch (err) {
      setError('Failed to verify. Please try again.');
    }
  };

  const handleSaveScore = async () => {
    if (!playerName.trim()) {
      alert('Please enter your name');
      return;
    }

    try {
      await axios.post('/api/game/score', {
        songId: songId,
        playerName: playerName,
        score: result.score,
        timeTaken: result.timeTaken,
        attempts: attempts
      });

      alert('Score saved successfully!');
      setShowNameInput(false);
    } catch (err) {
      setError('Failed to save score.');
    }
  };

  const handleReset = () => {
    setResult(null);
    setAttempts(0);
    setShowNameInput(false);
    setShowLineSelector(true);
    setSelectedLineCount(null);
    setShuffledLyrics([]);
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading game...</div>
      </div>
    );
  }

  return (
    <div className="container game-container">
      <div className="game-header">
        <button className="btn btn-secondary" onClick={() => navigate('/')}>
          ← Back to Home
        </button>
        <div className="song-info">
          <h2>{songData.title}</h2>
          <p>By: {songData.artist}</p>
        </div>
        <div className="game-stats">
          <span>Attempts: {attempts}</span>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      {showLineSelector ? (
        <div className="line-selector">
          <h3>Choose number of lines to play:</h3>
          <p className="total-lines-info">This song has {totalLines} lines total</p>
          <p>You will arrange the <strong>first N lines</strong> of the song in correct order</p>
          <div className="line-options">
            {[5, 10, 15, 20].map((count) => (
              count <= totalLines && (
                <button
                  key={count}
                  className="btn btn-primary line-option-btn"
                  onClick={() => startGame(count)}
                >
                  First {count} Lines
                </button>
              )
            ))}
            {totalLines > 20 && (
              <button
                className="btn btn-primary line-option-btn"
                onClick={() => startGame(totalLines)}
              >
                All {totalLines} Lines
              </button>
            )}
            <button
              className="btn btn-success line-option-btn"
              onClick={() => startGame(totalLines)}
            >
              Full Song ({totalLines} Lines)
            </button>
          </div>
        </div>
      ) : !result ? (
        <>
          <div className="instructions">
            <p>🎯 Drag and drop the lines to arrange them in the correct order</p>
            <small>Click and hold a line, then drag it to reorder</small>
          </div>

          <div className="lyrics-container">
            {shuffledLyrics.map((line, index) => (
              <div
                key={`line-${index}`}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(index)}
                onDragEnd={handleDragEnd}
                className={`lyric-line ${draggedItem === index ? 'dragging' : ''}`}
              >
                <span className="drag-handle">⋮⋮</span>
                <span className="line-number">{index + 1}</span>
                <span className="line-text">{line}</span>
              </div>
            ))}
          </div>

          <div className="game-actions">
            <button className="btn btn-success" onClick={handleSubmit}>
              ✓ Check Answer
            </button>
            <button className="btn btn-secondary" onClick={handleReset}>
              🔄 Shuffle Again
            </button>
          </div>
        </>
      ) : (
        <div className="result-container">
          <div className={`result-message ${result.isCorrect ? 'correct' : 'incorrect'}`}>
            {result.isCorrect ? (
              <>
                <h2>🎉 Perfect! You got it right!</h2>
                <p>Score: {result.score}/100</p>
                <p>Time: {result.timeTaken} seconds</p>
                <p>Attempts: {attempts}</p>
              </>
            ) : (
              <>
                <h2>😕 Not quite right!</h2>
                <p>Score: {result.score}/100</p>
                <p>Correct lines: {result.correctPositions}/{result.totalLines}</p>
                <p>Keep trying!</p>
              </>
            )}
          </div>

          {result.isCorrect && showNameInput && (
            <div className="name-input-container">
              <input
                type="text"
                placeholder="Enter your name for leaderboard"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="name-input"
              />
              <button className="btn btn-primary" onClick={handleSaveScore}>
                Save Score
              </button>
            </div>
          )}

          <div className="correct-lyrics">
            <h3>Correct Order:</h3>
            {result.correctLyrics.map((line, index) => {
              const isCorrectPosition = shuffledLyrics[index] === line;
              return (
                <div 
                  key={index} 
                  className={`correct-line ${isCorrectPosition ? 'correct-position' : 'wrong-position'}`}
                >
                  <span className="line-number">{index + 1}</span>
                  <span className="line-text">{line}</span>
                  {isCorrectPosition && <span className="checkmark">✓</span>}
                </div>
              );
            })}
          </div>

          <div className="music-links">
            {result.youtubeUrl && (
              <a
                href={result.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                🎥 Watch on YouTube
              </a>
            )}
            {result.spotifyUrl && (
              <a
                href={result.spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-success"
              >
                🎵 Listen on Spotify
              </a>
            )}
          </div>

          <div className="game-actions">
            <button className="btn btn-primary" onClick={handleReset}>
              🔄 Play Again
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/')}>
              🏠 Back to Home
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Game;
