# Lyrics API Setup Guide

The app uses multiple lyrics APIs with automatic fallback. Adding API keys improves success rate!

## 🎵 API Options

### 1. KSoft.si (RECOMMENDED) ⭐
**Best option with large database and reliable service**

#### Setup:
1. Visit: https://api.ksoft.si/
2. Click "Get Started" or "Sign Up"
3. Create a free account
4. Go to your dashboard
5. Copy your API token
6. Add to `backend/.env`:
   ```
   KSOFT_API_KEY=your_ksoft_token_here
   ```

**Features:**
- ✅ Large song database
- ✅ Fast response
- ✅ Free tier: 100 requests/day
- ✅ High accuracy

---

### 2. API Ninjas (Optional)
**Good alternative with decent coverage**

#### Setup:
1. Visit: https://api-ninjas.com/api/lyrics
2. Sign up for free account
3. Copy your API key from dashboard
4. Add to `backend/.env`:
   ```
   API_NINJAS_KEY=your_api_ninjas_key_here
   ```

**Features:**
- ✅ Good database
- ✅ Free tier available
- ✅ Multiple API endpoints

---

### 3. lyrics.ovh (No Setup Required)
**Works without API key but limited**

- ✅ No API key needed
- ⚠️ Smaller database
- ⚠️ Sometimes unreliable

---

### 4. ChartLyrics (No Setup Required)
**Fallback option**

- ✅ No API key needed
- ⚠️ Very slow
- ⚠️ Often down

---

## 🚀 Quick Start (Recommended)

1. **Get KSoft.si API Key** (takes 2 minutes)
   - Go to https://api.ksoft.si/
   - Sign up with email
   - Get your token
   - Add to `.env` file

2. **Restart Backend Server**
   ```bash
   cd backend
   npm start
   ```

3. **Test It!**
   - Go to "Add New Song"
   - Enter artist and title
   - Click "Fetch Lyrics from API"
   - Should work much better now! 🎉

---

## 🔄 How Fallback Works

The app tries APIs in this order:

1. **KSoft.si** (if key provided)
2. **lyrics.ovh** (no key needed)
3. **API Ninjas** (if key provided)
4. **ChartLyrics** (no key needed)

If one fails, automatically tries the next!

---

## 📊 Comparison

| API | Setup | Database Size | Speed | Reliability |
|-----|-------|---------------|-------|-------------|
| KSoft.si | 2 min | ⭐⭐⭐⭐⭐ | Fast | High |
| lyrics.ovh | None | ⭐⭐⭐ | Fast | Medium |
| API Ninjas | 3 min | ⭐⭐⭐⭐ | Fast | High |
| ChartLyrics | None | ⭐⭐ | Slow | Low |

---

## 💡 Tips

- **Add at least KSoft.si** for best results
- Free tiers are usually enough for personal use
- You can add multiple API keys for better fallback
- Manual entry always works as backup

---

## ❓ Troubleshooting

**"Lyrics not found"**
- Try different spelling of artist name
- Check if song exists on the API
- Use manual entry as fallback

**API key not working**
- Check if you copied the full key
- Restart the backend server
- Verify key in `.env` file has no spaces

**Still having issues?**
- Check backend console logs
- Try manual lyrics entry
- Verify internet connection

---

Enjoy! 🎵
