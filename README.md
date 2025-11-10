# LyricLineShuffle 🎵
hii
A fun and interactive game where players arrange shuffled song lyrics in the correct order. Built with React, Node.js, Express, and MongoDB.

## Features

- **Play with Shuffled Lyrics**: Lyrics are randomly shuffled for you to arrange
- **Drag and Drop Interface**: Intuitive drag-and-drop to reorder lyrics
- **Add Your Own Songs**: Add songs with lyrics, YouTube links, and Spotify links
- **Score Tracking**: Get scored based on correct arrangement
- **Leaderboard**: Compete with others and see top scores
- **Music Links**: Listen to the song after completing the game
- **Difficulty Levels**: Songs categorized by difficulty (Easy, Medium, Hard)

## Tech Stack

### Frontend
- React.js
- React Beautiful DnD (Drag and Drop)
- React Router DOM
- Axios
- CSS3

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- CORS
- dotenv

## Prerequisites

Before running the application, make sure you have the following installed:

- Node.js (v14 or higher)
- MongoDB (running locally on port 27017 or use MongoDB Atlas)
- npm or yarn

## Installation

1. **Clone or navigate to the project directory**
   ```bash
   cd e:\wbornge
   ```

2. **Install root dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   cd ..
   ```

4. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install
   cd ..
   ```

   Or use the single command:
   ```bash
   npm run install-all
   ```

## Configuration

1. **MongoDB Setup**
   - Make sure MongoDB is running locally on `mongodb://localhost:27017`
   - Or update the `MONGODB_URI` in `backend/.env` file to use MongoDB Atlas or another connection string

2. **Environment Variables**
   - The backend `.env` file is already configured with default values
   - Modify `backend/.env` if you need to change the port or MongoDB URI

## Running the Application

### Option 1: Run Frontend and Backend Separately

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

### Option 2: Run Both Concurrently (Recommended)

From the root directory:
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Usage

1. **Home Page**: View all available songs
2. **Add Song**: Click "Add New Song" to add a new song with lyrics
3. **Play Game**: Click on any song card to start playing
4. **Arrange Lyrics**: Drag and drop the shuffled lyrics to arrange them in correct order
5. **Submit**: Click "Check Answer" to verify your arrangement
6. **View Results**: See your score and the correct order
7. **Save Score**: Enter your name to save your score to the leaderboard
8. **Listen to Music**: Click on YouTube or Spotify links to listen to the song
9. **Leaderboard**: View top scores from all players

## API Endpoints

### Songs
- `GET /api/songs` - Get all songs
- `GET /api/songs/:id` - Get a specific song
- `GET /api/songs/:id/shuffle` - Get shuffled lyrics for a song
- `POST /api/songs` - Add a new song
- `DELETE /api/songs/:id` - Delete a song

### Game
- `POST /api/game/verify` - Verify user's arrangement
- `POST /api/game/score` - Save game score
- `GET /api/game/leaderboard` - Get global leaderboard
- `GET /api/game/leaderboard/:songId` - Get leaderboard for a specific song

## Project Structure

```
lyriclineshuffle/
├── backend/
│   ├── models/
│   │   ├── Song.js
│   │   └── GameScore.js
│   ├── routes/
│   │   ├── songRoutes.js
│   │   └── gameRoutes.js
│   ├── .env
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Home.js
│   │   │   ├── Home.css
│   │   │   ├── Game.js
│   │   │   ├── Game.css
│   │   │   ├── AddSong.js
│   │   │   ├── AddSong.css
│   │   │   ├── Leaderboard.js
│   │   │   └── Leaderboard.css
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
├── package.json
└── README.md
```

## Contributing

Feel free to fork this project and submit pull requests for any improvements.

## License

ISC

## Notes

- Make sure MongoDB is running before starting the backend
- The frontend proxies API requests to the backend (configured in frontend/package.json)
- Sample songs need to be added manually through the "Add Song" interface
- For production, update the MongoDB URI and add proper authentication

Enjoy playing LyricLineShuffle! 🎵🎮
