const axios = require('axios');

/**
 * Method 1: KSoft.si API (requires free API key)
 * Get free API key from: https://api.ksoft.si/
 * Good database, reliable, free tier available
 */
async function fetchFromKSoft(artist, title) {
  try {
    const apiKey = process.env.KSOFT_API_KEY || '';
    
    if (!apiKey) {
      console.log('KSoft API key not found');
      return { success: false };
    }

    const url = `https://api.ksoft.si/lyrics/search?q=${encodeURIComponent(artist + ' ' + title)}&limit=1`;
    
    const response = await axios.get(url, {
      headers: { 
        'Authorization': `Bearer ${apiKey}`
      },
      timeout: 10000
    });

    if (response.data && response.data.data && response.data.data.length > 0) {
      const lyrics = response.data.data[0].lyrics;
      const lyricsLines = lyrics
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0);
      
      return {
        success: true,
        lyrics: lyricsLines,
        source: 'ksoft.si'
      };
    }
    return { success: false };
  } catch (error) {
    console.error('KSoft error:', error.message);
    return { success: false };
  }
}

/**
 * Method 2: lyrics.ovh API (free, no key)
 */
async function fetchFromLyricsOvh(artist, title) {
  try {
    const url = `https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`;
    
    const response = await axios.get(url, {
      timeout: 10000
    });

    if (response.data && response.data.lyrics) {
      const lyricsLines = response.data.lyrics
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0);
      
      return {
        success: true,
        lyrics: lyricsLines,
        source: 'lyrics.ovh'
      };
    }
    return { success: false };
  } catch (error) {
    console.error('lyrics.ovh error:', error.message);
    return { success: false };
  }
}

/**
 * Method 3: api-ninjas.com Lyrics API (requires API key but has free tier)
 * Get free API key from: https://api-ninjas.com/api/lyrics
 */
async function fetchFromApiNinjas(artist, title) {
  try {
    // If you have an API key, add it here
    const apiKey = process.env.API_NINJAS_KEY || '';
    
    if (!apiKey) {
      return { success: false };
    }

    const url = `https://api.api-ninjas.com/v1/lyrics?artist=${encodeURIComponent(artist)}&title=${encodeURIComponent(title)}`;
    
    const response = await axios.get(url, {
      headers: { 'X-Api-Key': apiKey },
      timeout: 10000
    });

    if (response.data && response.data.lyrics) {
      const lyricsLines = response.data.lyrics
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0);
      
      return {
        success: true,
        lyrics: lyricsLines,
        source: 'api-ninjas.com'
      };
    }
    return { success: false };
  } catch (error) {
    console.error('api-ninjas error:', error.message);
    return { success: false };
  }
}

/**
 * Method 4: Genius API (requires API key)
 * This is a placeholder - you'd need to implement Genius API search + scraping
 */
async function fetchFromGenius(artist, title) {
  try {
    // Genius requires API key and web scraping
    // For now, return false
    return { success: false };
  } catch (error) {
    return { success: false };
  }
}

/**
 * Method 5: ChartLyrics API (free, no key, but often slow/unreliable)
 */
async function fetchFromChartLyrics(artist, title) {
  try {
    const url = `http://api.chartlyrics.com/apiv1.asmx/SearchLyricDirect?artist=${encodeURIComponent(artist)}&song=${encodeURIComponent(title)}`;
    
    const response = await axios.get(url, {
      timeout: 15000,
      headers: { 'Accept': 'application/xml' }
    });

    // Parse XML response (basic parsing)
    if (response.data && response.data.includes('<Lyric>')) {
      const lyricsMatch = response.data.match(/<Lyric>(.*?)<\/Lyric>/s);
      if (lyricsMatch && lyricsMatch[1]) {
        const lyrics = lyricsMatch[1]
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&amp;/g, '&');
        
        const lyricsLines = lyrics
          .split('\n')
          .map(line => line.trim())
          .filter(line => line.length > 0);
        
        if (lyricsLines.length > 0) {
          return {
            success: true,
            lyrics: lyricsLines,
            source: 'chartlyrics.com'
          };
        }
      }
    }
    return { success: false };
  } catch (error) {
    console.error('chartlyrics error:', error.message);
    return { success: false };
  }
}

/**
 * Fetch lyrics with multiple API fallbacks
 */
async function fetchLyricsWithFallback(artist, title) {
  console.log(`Fetching lyrics for: ${artist} - ${title}`);

  // Try Method 1: KSoft.si (best option if API key is available)
  console.log('Trying KSoft.si...');
  let result = await fetchFromKSoft(artist, title);
  if (result.success) {
    console.log('✓ Success from KSoft.si');
    return result;
  }

  // Try Method 2: lyrics.ovh
  console.log('Trying lyrics.ovh...');
  result = await fetchFromLyricsOvh(artist, title);
  if (result.success) {
    console.log('✓ Success from lyrics.ovh');
    return result;
  }

  // Try Method 3: api-ninjas (if API key is available)
  console.log('Trying api-ninjas...');
  result = await fetchFromApiNinjas(artist, title);
  if (result.success) {
    console.log('✓ Success from api-ninjas');
    return result;
  }

  // Try Method 4: ChartLyrics
  console.log('Trying chartlyrics...');
  result = await fetchFromChartLyrics(artist, title);
  if (result.success) {
    console.log('✓ Success from chartlyrics');
    return result;
  }

  // All APIs failed
  console.log('✗ All APIs failed');
  return {
    success: false,
    message: 'Lyrics not found in any API. Please enter lyrics manually.',
    triedAPIs: ['ksoft.si', 'lyrics.ovh', 'api-ninjas', 'chartlyrics']
  };
}

module.exports = {
  fetchLyricsWithFallback
};
