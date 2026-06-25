import * as SQLite from 'expo-sqlite';

const DB_NAME = 'hsk-flashcards.db';

export interface Word {
  id: number;
  hanzi: string;
  pinyin: string;
  english: string;
  exampleChinese: string;
  examplePinyin: string;
  exampleEnglish: string;
}

export interface WordProgress {
  wordId: number;
  status: 'new' | 'learning' | 'review' | 'mastered';
  nextReviewDate: string;
  streak: number;
  lastReviewed: string | null;
  timesCorrect: number;
  timesIncorrect: number;
}

let db: SQLite.SQLiteDatabase | null = null;

// Initialize database connection
export async function initDB(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  
  db = await SQLite.openDatabaseAsync(DB_NAME);
  
  // Create words table
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS words (
      id INTEGER PRIMARY KEY,
      hanzi TEXT NOT NULL,
      pinyin TEXT NOT NULL,
      english TEXT NOT NULL,
      exampleChinese TEXT NOT NULL,
      examplePinyin TEXT NOT NULL,
      exampleEnglish TEXT NOT NULL
    );
  `);
  
  // Create word_progress table for spaced repetition
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS word_progress (
      wordId INTEGER PRIMARY KEY,
      status TEXT DEFAULT 'new',
      nextReviewDate TEXT NOT NULL,
      streak INTEGER DEFAULT 0,
      lastReviewed TEXT,
      timesCorrect INTEGER DEFAULT 0,
      timesIncorrect INTEGER DEFAULT 0,
      FOREIGN KEY (wordId) REFERENCES words(id)
    );
  `);
  
  // Create user_stats table for dashboard
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS user_stats (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      currentStreak INTEGER DEFAULT 0,
      longestStreak INTEGER DEFAULT 0,
      lastStudyDate TEXT,
      totalWordsLearned INTEGER DEFAULT 0,
      dailyGoal INTEGER DEFAULT 20,
      todayCount INTEGER DEFAULT 0
    );
  `);
  
  // Initialize user stats if not exists
  const stats = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM user_stats WHERE id = 1'
  );
  
  if (!stats) {
    await db.runAsync(`
      INSERT INTO user_stats (id, currentStreak, longestStreak, totalWordsLearned, dailyGoal, todayCount)
      VALUES (1, 0, 0, 0, 20, 0)
    `);
  }
  
  return db;
}

// Seed initial vocabulary data
export async function seedVocabulary(words: Word[]): Promise<void> {
  const database = await initDB();
  
  // Check if already seeded
  const count = await database.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM words'
  );
  
  if (count && count.count > 0) {
    return; // Already seeded
  }
  
  // Insert all words
  for (const word of words) {
    await database.runAsync(
      `INSERT OR REPLACE INTO words (id, hanzi, pinyin, english, exampleChinese, examplePinyin, exampleEnglish)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [word.id, word.hanzi, word.pinyin, word.english, word.exampleChinese, word.examplePinyin, word.exampleEnglish]
    );
    
    // Initialize progress for each word
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    await database.runAsync(
      `INSERT OR REPLACE INTO word_progress (wordId, status, nextReviewDate, streak, timesCorrect, timesIncorrect)
       VALUES (?, 'new', ?, 0, 0, 0)`,
      [word.id, tomorrow.toISOString()]
    );
  }
}

// Get all words
export async function getAllWords(): Promise<Word[]> {
  const database = await initDB();
  return await database.getAllAsync<Word>('SELECT * FROM words ORDER BY id');
}

// Get word by ID
export async function getWordById(id: number): Promise<Word | null> {
  const database = await initDB();
  return await database.getFirstAsync<Word>('SELECT * FROM words WHERE id = ?', [id]);
}

// Search words
export async function searchWords(query: string): Promise<Word[]> {
  const database = await initDB();
  const searchTerm = `%${query}%`;
  return await database.getAllAsync<Word>(
    `SELECT * FROM words 
     WHERE hanzi LIKE ? OR pinyin LIKE ? OR english LIKE ?
     ORDER BY id`,
    [searchTerm, searchTerm, searchTerm]
  );
}

// Get word progress
export async function getWordProgress(wordId: number): Promise<WordProgress | null> {
  const database = await initDB();
  return await database.getFirstAsync<WordProgress>(
    'SELECT * FROM word_progress WHERE wordId = ?',
    [wordId]
  );
}

// Get words due for review
export async function getDueWords(limit: number = 20): Promise<(Word & WordProgress)[]> {
  const database = await initDB();
  const now = new Date().toISOString();
  
  const results = await database.getAllAsync<(Word & WordProgress)>(
    `SELECT w.*, wp.status, wp.nextReviewDate, wp.streak, wp.lastReviewed, wp.timesCorrect, wp.timesIncorrect
     FROM words w
     JOIN word_progress wp ON w.id = wp.wordId
     WHERE wp.status IN ('learning', 'review') AND wp.nextReviewDate <= ?
     ORDER BY wp.nextReviewDate ASC
     LIMIT ?`,
    [now, limit]
  );
  
  return results || [];
}

// Get new words
export async function getNewWords(limit: number = 10): Promise<(Word & WordProgress)[]> {
  const database = await initDB();
  
  const results = await database.getAllAsync<(Word & WordProgress)>(
    `SELECT w.*, wp.status, wp.nextReviewDate, wp.streak, wp.lastReviewed, wp.timesCorrect, wp.timesIncorrect
     FROM words w
     JOIN word_progress wp ON w.id = wp.wordId
     WHERE wp.status = 'new'
     ORDER BY w.id
     LIMIT ?`,
    [limit]
  );
  
  return results || [];
}

// Get words by status
export async function getWordsByStatus(status: string): Promise<(Word & WordProgress)[]> {
  const database = await initDB();
  
  const results = await database.getAllAsync<(Word & WordProgress)>(
    `SELECT w.*, wp.status, wp.nextReviewDate, wp.streak, wp.lastReviewed, wp.timesCorrect, wp.timesIncorrect
     FROM words w
     JOIN word_progress wp ON w.id = wp.wordId
     WHERE wp.status = ?
     ORDER BY w.id`,
    [status]
  );
  
  return results || [];
}

// Update word progress after review
export async function updateWordProgress(
  wordId: number,
  quality: 'again' | 'hard' | 'good' | 'easy'
): Promise<void> {
  const database = await initDB();
  const now = new Date();
  
  const progress = await getWordProgress(wordId);
  if (!progress) return;
  
  let newStatus = progress.status;
  let newStreak = progress.streak;
  let timesCorrect = progress.timesCorrect;
  let timesIncorrect = progress.timesIncorrect;
  let nextReviewDate = new Date(now);
  
  // Spaced repetition algorithm (simplified SM-2)
  switch (quality) {
    case 'again':
      newStreak = 0;
      timesIncorrect++;
      newStatus = 'learning';
      nextReviewDate.setMinutes(nextReviewDate.getMinutes() + 10); // Review in 10 minutes
      break;
    case 'hard':
      newStreak = Math.max(0, newStreak - 1);
      timesCorrect++;
      newStatus = 'learning';
      nextReviewDate.setDate(nextReviewDate.getDate() + 1); // Review tomorrow
      break;
    case 'good':
      newStreak++;
      timesCorrect++;
      if (newStreak === 1) {
        nextReviewDate.setDate(nextReviewDate.getDate() + 1);
      } else if (newStreak === 2) {
        nextReviewDate.setDate(nextReviewDate.getDate() + 3);
      } else if (newStreak >= 3 && newStreak < 5) {
        nextReviewDate.setDate(nextReviewDate.getDate() + 7);
        newStatus = 'review';
      } else {
        nextReviewDate.setDate(nextReviewDate.getDate() + 14);
        newStatus = 'review';
      }
      break;
    case 'easy':
      newStreak += 2;
      timesCorrect++;
      if (newStreak >= 3) {
        newStatus = 'mastered';
        nextReviewDate.setDate(nextReviewDate.getDate() + 30); // Review in 30 days
      } else {
        nextReviewDate.setDate(nextReviewDate.getDate() + 7);
        newStatus = 'review';
      }
      break;
  }
  
  await database.runAsync(
    `UPDATE word_progress 
     SET status = ?, streak = ?, nextReviewDate = ?, lastReviewed = ?, timesCorrect = ?, timesIncorrect = ?
     WHERE wordId = ?`,
    [newStatus, newStreak, nextReviewDate.toISOString(), now.toISOString(), timesCorrect, timesIncorrect, wordId]
  );
  
  // Update user stats
  await updateUserStats(quality !== 'again');
}

// Get user statistics
export async function getUserStats(): Promise<{
  currentStreak: number;
  longestStreak: number;
  lastStudyDate: string | null;
  totalWordsLearned: number;
  dailyGoal: number;
  todayCount: number;
} | null> {
  const database = await initDB();
  return await database.getFirstAsync(`
    SELECT currentStreak, longestStreak, lastStudyDate, totalWordsLearned, dailyGoal, todayCount
    FROM user_stats WHERE id = 1
  `);
}

// Update user statistics
export async function updateUserStats(studiedToday: boolean): Promise<void> {
  const database = await initDB();
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  
  const stats = await getUserStats();
  if (!stats) return;
  
  let newCurrentStreak = stats.currentStreak;
  let newLongestStreak = stats.longestStreak;
  let newTodayCount = stats.todayCount;
  
  if (stats.lastStudyDate) {
    const lastDate = new Date(stats.lastStudyDate);
    const lastDateStr = lastDate.toISOString().split('T')[0];
    
    if (lastDateStr !== todayStr) {
      const diffDays = Math.floor((now.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        // Continue streak
        newCurrentStreak++;
      } else if (diffDays > 1) {
        // Reset streak
        newCurrentStreak = 1;
      }
      
      // Reset daily count for new day
      newTodayCount = 1;
    } else {
      // Same day, increment count
      newTodayCount++;
    }
  } else {
    // First study session
    newCurrentStreak = 1;
    newTodayCount = 1;
  }
  
  if (newCurrentStreak > newLongestStreak) {
    newLongestStreak = newCurrentStreak;
  }
  
  const totalLearned = await database.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM word_progress WHERE status IN ('review', 'mastered')"
  );
  
  await database.runAsync(
    `UPDATE user_stats 
     SET currentStreak = ?, longestStreak = ?, lastStudyDate = ?, todayCount = ?, totalWordsLearned = ?
     WHERE id = 1`,
    [newCurrentStreak, newLongestStreak, now.toISOString(), newTodayCount, totalLearned?.count || 0]
  );
}

// Get dashboard statistics
export async function getDashboardStats(): Promise<{
  totalWords: number;
  wordsDueToday: number;
  masteredWords: number;
  learningWords: number;
  newWords: number;
  currentStreak: number;
  todayCount: number;
  dailyGoal: number;
}> {
  const database = await initDB();
  const now = new Date().toISOString();
  
  const [totalWords, wordsDueToday, masteredWords, learningWords, newWords, stats] = await Promise.all([
    database.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM words'),
    database.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM word_progress 
       WHERE status IN ('learning', 'review') AND nextReviewDate <= ?`,
      [now]
    ),
    database.getFirstAsync<{ count: number }>(
      "SELECT COUNT(*) as count FROM word_progress WHERE status = 'mastered'"
    ),
    database.getFirstAsync<{ count: number }>(
      "SELECT COUNT(*) as count FROM word_progress WHERE status IN ('learning', 'review')"
    ),
    database.getFirstAsync<{ count: number }>(
      "SELECT COUNT(*) as count FROM word_progress WHERE status = 'new'"
    ),
    getUserStats()
  ]);
  
  return {
    totalWords: totalWords?.count || 0,
    wordsDueToday: wordsDueToday?.count || 0,
    masteredWords: masteredWords?.count || 0,
    learningWords: learningWords?.count || 0,
    newWords: newWords?.count || 0,
    currentStreak: stats?.currentStreak || 0,
    todayCount: stats?.todayCount || 0,
    dailyGoal: stats?.dailyGoal || 20
  };
}

// Reset daily counter (call this at midnight or app start)
export async function resetDailyCounterIfNeeded(): Promise<void> {
  const database = await initDB();
  const stats = await getUserStats();
  
  if (!stats || !stats.lastStudyDate) return;
  
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const lastDateStr = new Date(stats.lastStudyDate).toISOString().split('T')[0];
  
  if (todayStr !== lastDateStr && stats.todayCount > 0) {
    // New day, but we keep todayCount as it represents yesterday's activity
    // The counter will be reset when user studies again
  }
}
