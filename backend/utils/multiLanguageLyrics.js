const axios = require('axios');

/**
 * Method 1: Genius API - Supports multiple languages
 * Get free API key from: https://genius.com/api-clients
 */
async function fetchFromGenius(artist, title) {
  try {
    const apiKey = process.env.GENIUS_API_KEY || '';
    
    if (!apiKey) {
      console.log('Genius API key not found');
      return { success: false };
    }

    // Search for the song
    const searchUrl = `https://api.genius.com/search?q=${encodeURIComponent(artist + ' ' + title)}`;
    
    const searchResponse = await axios.get(searchUrl, {
      headers: { 
        'Authorization': `Bearer ${apiKey}`
      },
      timeout: 10000
    });

    if (searchResponse.data.response.hits.length > 0) {
      const songUrl = searchResponse.data.response.hits[0].result.url;
      
      // Note: Genius API doesn't provide lyrics directly
      // You would need to scrape the page or use third-party service
      return {
        success: true,
        url: songUrl,
        message: 'Found on Genius - lyrics need to be manually copied',
        source: 'genius.com'
      };
    }
    
    return { success: false };
  } catch (error) {
    console.error('Genius error:', error.message);
    return { success: false };
  }
}

/**
 * Method 2: Musixmatch-style search (for reference)
 * Note: Musixmatch requires paid plan for full lyrics
 */
async function fetchFromMusixmatch(artist, title) {
  try {
    const apiKey = process.env.MUSIXMATCH_API_KEY || '';
    
    if (!apiKey) {
      return { success: false };
    }

    // Musixmatch API endpoint
    const url = `https://api.musixmatch.com/ws/1.1/matcher.lyrics.get?q_track=${encodeURIComponent(title)}&q_artist=${encodeURIComponent(artist)}&apikey=${apiKey}`;
    
    const response = await axios.get(url, { timeout: 10000 });

    if (response.data.message.header.status_code === 200) {
      const lyricsBody = response.data.message.body.lyrics.lyrics_body;
      
      const lyricsLines = lyricsBody
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0 && !line.includes('****'));
      
      return {
        success: true,
        lyrics: lyricsLines,
        source: 'musixmatch'
      };
    }
    
    return { success: false };
  } catch (error) {
    console.error('Musixmatch error:', error.message);
    return { success: false };
  }
}

/**
 * Helper function to provide song URL for manual copy
 * Enhanced with Indian regional language support
 */
async function getSongReferences(artist, title) {
  const searchQuery = encodeURIComponent(artist + ' ' + title);
  const lyricsQuery = encodeURIComponent(artist + ' ' + title + ' lyrics');
  
  const references = {
    // International sources
    genius: `https://genius.com/search?q=${searchQuery}`,
    musixmatch: `https://www.musixmatch.com/search/${searchQuery}`,
    
    // Indian regional languages (Kannada, Hindi, Tamil, Telugu, etc.)
    lyricsbull: `https://www.lyricsbull.com/?s=${lyricsQuery}`,
    lyricsraag: `https://www.lyricsraag.com/?s=${lyricsQuery}`,
    
    // General search
    google: `https://www.google.com/search?q=${lyricsQuery}`,
    
    // Additional Indian sources
    hinditracks: `https://hinditracks.in/?s=${lyricsQuery}`,
  };

  return {
    success: true,
    message: 'Manual search required. Here are helpful links (works for Kannada, Hindi, Tamil, Telugu & all languages):',
    references: references
  };
}

module.exports = {
  fetchFromGenius,
  fetchFromMusixmatch,
  getSongReferences
};
