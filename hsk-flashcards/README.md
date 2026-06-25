# HSK 5 Flashcards - Chinese Vocabulary Learning App

A mobile flashcard app for learning HSK 5 Chinese vocabulary, built with React Native, Expo, and TypeScript. Features spaced repetition, offline storage, and text-to-speech pronunciation.

## Features

### 📚 Flashcard Learning
- **Interactive Cards**: Tap to flip between Chinese and English sides
- **Swipe Gestures**: Swipe right for "I know it", left for "I don't know it"
- **Pronunciation Audio**: Built-in text-to-speech for Chinese characters
- **Example Sentences**: Contextual learning with example sentences in Chinese, pinyin, and English

### 🧠 Spaced Repetition System (SRS)
- **Smart Scheduling**: Cards are scheduled based on your performance
- **Review Status**: Track cards as New, Learning, Review, or Mastered
- **Optimized Intervals**: Cards you know well appear less frequently
- **Daily Reviews**: Prioritizes cards due for review each day

### 📊 Progress Tracking
- **Daily Goals**: Set and track your daily study goals
- **Streak Counter**: Maintain your learning streak
- **Statistics Dashboard**: View total words learned, mastered, and due today
- **Progress Visualization**: See your improvement over time

### 🔍 Vocabulary Management
- **Search Function**: Find words by Chinese characters, pinyin, or English
- **Status Filters**: Filter words by learning status
- **Complete List**: Browse all HSK 5 vocabulary

### 🎨 User-Friendly Design
- **Clean Interface**: Duolingo-inspired, colorful design
- **Mobile Optimized**: Responsive layout for all phone sizes
- **Intuitive Navigation**: Easy-to-use bottom tab navigation
- **Visual Feedback**: Clear indicators for swipe actions and progress

## Tech Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **Database**: SQLite (expo-sqlite) for offline storage
- **Audio**: expo-speech for Chinese pronunciation
- **Gestures**: react-native-gesture-handler & react-native-reanimated
- **Navigation**: Custom tab-based navigation

## Project Structure

```
hsk-flashcards/
├── App.tsx                 # Main app entry point
├── app.json               # Expo configuration
├── package.json           # Dependencies and scripts
├── tsconfig.json          # TypeScript configuration
├── babel.config.js        # Babel configuration
├── assets/                # Images and icons
└── src/
    ├── components/        # Reusable UI components
    │   ├── FlashCard.tsx      # Interactive flashcard component
    │   ├── ReviewButtons.tsx  # Again/Hard/Good/Easy buttons
    │   ├── StatCard.tsx       # Dashboard stat display
    │   └── WordItem.tsx       # Vocabulary list item
    ├── screens/           # App screens
    │   ├── DashboardScreen.tsx  # Home/dashboard view
    │   ├── StudyScreen.tsx      # Flashcard study session
    │   └── VocabularyScreen.tsx # Browse/search vocabulary
    ├── data/              # Static data files
    │   └── hsk5-words.json    # HSK 5 vocabulary (30 sample words)
    └── utils/             # Utility functions
        └── database.ts        # SQLite database operations
```

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher recommended)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on your iOS/Android device (for testing)

### Step 1: Navigate to Project Directory
```bash
cd /workspace/hsk-flashcards
```

### Step 2: Install Dependencies
```bash
npm install
```

This will install all required packages including:
- Expo SDK ~51
- React Native
- expo-sqlite for database
- expo-speech for audio
- react-native-gesture-handler
- react-native-reanimated
- And other dependencies

### Step 3: Start the Development Server
```bash
npx expo start
```

This will:
1. Start the Metro bundler
2. Display a QR code in the terminal
3. Show options to run on different platforms

### Step 4: Run on Your Device

**Option A: Using Expo Go (Recommended for Testing)**
1. Install "Expo Go" from App Store (iOS) or Play Store (Android)
2. Scan the QR code shown in terminal
3. The app will load on your device

**Option B: iOS Simulator (Mac only)**
```bash
npx expo start --ios
```

**Option C: Android Emulator**
```bash
npx expo start --android
```

**Option D: Web Browser**
```bash
npx expo start --web
```

## How to Use

### First Launch
1. The app will automatically initialize the SQLite database
2. 30 sample HSK 5 words will be seeded into the database
3. You'll see the dashboard with your statistics

### Studying
1. Tap "Study" tab or "Start Studying" button
2. Cards will show Chinese characters and pinyin
3. Tap the card to flip and see the English meaning
4. Use the buttons to rate your knowledge:
   - **Again**: Don't know it (< 1 minute)
   - **Hard**: Somewhat difficult (1 day)
   - **Good**: Knew it well (3 days)
   - **Easy**: Very easy (7 days)
5. Or swipe gestures:
   - Swipe left → Again
   - Swipe right → Good

### Tracking Progress
- **Dashboard**: View daily goal progress, streak, and statistics
- **Vocabulary List**: Browse all words, filter by status, search

### Adding More Words
Edit `src/data/hsk5-words.json` to add more HSK 5 vocabulary following this format:
```json
{
  "id": 31,
  "hanzi": "你的词",
  "pinyin": "nǐ de cí",
  "english": "your word",
  "exampleChinese": "例句",
  "examplePinyin": "Lì jù",
  "exampleEnglish": "Example sentence"
}
```

## Offline Capability

The app is fully offline-first:
- All vocabulary stored locally in SQLite
- No internet connection required after initial setup
- Text-to-speech works offline on most devices

## Customization

### Change Daily Goal
Modify the default goal in `src/utils/database.ts`:
```typescript
dailyGoal INTEGER DEFAULT 20  // Change 20 to your preferred number
```

### Adjust SRS Intervals
Edit the spaced repetition logic in `updateWordProgress()` function in `src/utils/database.ts`.

### Theme Colors
Update colors in individual component styles or create a theme file.

## Troubleshooting

**App won't start:**
```bash
# Clear cache and restart
npx expo start -c
```

**Database issues:**
```bash
# Reset by clearing app data on device
# Or delete the app and reinstall
```

**Dependencies issues:**
```bash
# Clean install
rm -rf node_modules
npm install
```

## Future Enhancements

- [ ] Add all 2,500 HSK 5 words
- [ ] Import/export functionality
- [ ] Multiple difficulty levels
- [ ] Writing practice
- [ ] Listening quizzes
- [ ] Social features
- [ ] Dark mode support

## License

MIT License - Feel free to use and modify for your learning!

## Credits

Built with ❤️ for Chinese learners everywhere.

HSK 5 vocabulary data can be expanded from various open sources like:
- HSK Online
- Chinese Grammar Wiki
- Pleco dictionaries

Happy learning! 加油！🎉
