// XP Constants per action
const XP_VALUES = {
  DOCUMENT_UPLOAD: 50,
  QUIZ_COMPLETED: 30,
  FLASHCARD_REVIEWED: 5,
  CHAT_MESSAGE: 2,
  DAILY_CHECK_IN: 10,
  STREAK_MILESTONE_3: 20, // 3-day streak bonus
  STREAK_MILESTONE_7: 50, // 7-day streak bonus
  STREAK_MILESTONE_30: 200, // 30-day streak bonus
};

// Level thresholds (cumulative XP needed)
const getLevel = (xp) => {
  if (xp < 100) return 1;
  if (xp < 300) return 2;
  if (xp < 600) return 3;
  if (xp < 1000) return 4;
  if (xp < 1500) return 5;
  if (xp < 2200) return 6;
  if (xp < 3000) return 7;
  if (xp < 4000) return 8;
  if (xp < 5200) return 9;
  return Math.floor(10 + (xp - 5200) / 1500);
};

const getXPForNextLevel = (currentLevel) => {
  const thresholds = [0, 100, 300, 600, 1000, 1500, 2200, 3000, 4000, 5200];
  if (currentLevel < thresholds.length) {
    return thresholds[currentLevel] - thresholds[currentLevel - 1];
  }
  return 1500;
};

const getXPProgressInLevel = (xp) => {
  const currentLevel = getLevel(xp);
  const thresholds = [0, 100, 300, 600, 1000, 1500, 2200, 3000, 4000, 5200];
  if (currentLevel < thresholds.length) {
    const currentLevelXP = thresholds[currentLevel - 1] || 0;
    const nextLevelXP = thresholds[currentLevel] || currentLevelXP + 1500;
    return {
      currentXP: xp - currentLevelXP,
      requiredXP: nextLevelXP - currentLevelXP,
      progress: Math.min(
        (xp - currentLevelXP) / (nextLevelXP - currentLevelXP),
        1,
      ),
    };
  }
  const base = 5200 + (currentLevel - 10) * 1500;
  return {
    currentXP: xp - base,
    requiredXP: 1500,
    progress: Math.min((xp - base) / 1500, 1),
  };
};

// Achievement definitions
const ACHIEVEMENTS = [
  {
    id: "first_upload",
    title: "First Steps",
    description: "Upload your first document",
    icon: "📄",
    check: (stats) => stats.documentsUploaded >= 1,
    xpReward: 25,
  },
  {
    id: "five_docs",
    title: "Knowledge Seeker",
    description: "Upload 5 documents",
    icon: "📚",
    check: (stats) => stats.documentsUploaded >= 5,
    xpReward: 100,
  },
  {
    id: "ten_docs",
    title: "Scholar",
    description: "Upload 10 documents",
    icon: "🎓",
    check: (stats) => stats.documentsUploaded >= 10,
    xpReward: 250,
  },
  {
    id: "first_quiz",
    title: "Quiz Apprentice",
    description: "Complete your first quiz",
    icon: "🧠",
    check: (stats) => stats.quizzesCompleted >= 1,
    xpReward: 25,
  },
  {
    id: "five_quizzes",
    title: "Quiz Master",
    description: "Complete 5 quizzes",
    icon: "🏆",
    check: (stats) => stats.quizzesCompleted >= 5,
    xpReward: 150,
  },
  {
    id: "streak_3",
    title: "Getting Started",
    description: "Maintain a 3-day streak",
    icon: "🔥",
    check: (stats, streak) => streak >= 3,
    xpReward: 50,
  },
  {
    id: "streak_7",
    title: "Consistency King",
    description: "Maintain a 7-day streak",
    icon: "⭐",
    check: (stats, streak) => streak >= 7,
    xpReward: 150,
  },
  {
    id: "streak_30",
    title: "Legendary Learner",
    description: "Maintain a 30-day streak",
    icon: "💎",
    check: (stats, streak) => streak >= 30,
    xpReward: 500,
  },
  {
    id: "level_5",
    title: "Rising Star",
    description: "Reach level 5",
    icon: "🌟",
    check: (stats, streak, level) => level >= 5,
    xpReward: 200,
  },
  {
    id: "level_10",
    title: "Learning Legend",
    description: "Reach level 10",
    icon: "👑",
    check: (stats, streak, level) => level >= 10,
    xpReward: 500,
  },
  {
    id: "fifty_flashcards",
    title: "Memory Master",
    description: "Review 50 flashcards",
    icon: "💪",
    check: (stats) => stats.flashcardsReviewed >= 50,
    xpReward: 200,
  },
  {
    id: "hundred_flashcards",
    title: "Flashcard Fanatic",
    description: "Review 100 flashcards",
    icon: "🧩",
    check: (stats) => stats.flashcardsReviewed >= 100,
    xpReward: 400,
  },
];

module.exports = {
  XP_VALUES,
  getLevel,
  getXPForNextLevel,
  getXPProgressInLevel,
  ACHIEVEMENTS,
};
