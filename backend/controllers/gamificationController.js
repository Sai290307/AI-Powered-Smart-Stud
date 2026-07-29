const User = require("../models/User");
const {
  XP_VALUES,
  getLevel,
  getXPProgressInLevel,
  ACHIEVEMENTS,
} = require("../config/gamification");
const ErrorResponse = require("../utils/errorResponse");

// @desc    Award XP and update streak for an action
// @route   POST /api/gamification/action
// @access  Private
exports.recordAction = async (req, res, next) => {
  try {
    const { action } = req.body;
    const userId = req.user._id;

    if (!XP_VALUES[action]) {
      return next(new ErrorResponse("Invalid action type", 400));
    }

    const user = await User.findById(userId);
    if (!user) {
      return next(new ErrorResponse("User not found", 404));
    }

    // Update stats based on action
    switch (action) {
      case "DOCUMENT_UPLOAD":
        user.stats.documentsUploaded += 1;
        break;
      case "QUIZ_COMPLETED":
        user.stats.quizzesCompleted += 1;
        break;
      case "FLASHCARD_REVIEWED":
        user.stats.flashcardsReviewed += 1;
        break;
      case "CHAT_MESSAGE":
        user.stats.chatsSent += 1;
        break;
      case "DAILY_CHECK_IN":
        // Handled separately
        break;
    }

    // Award XP
    user.xp += XP_VALUES[action];

    // Update level
    const newLevel = getLevel(user.xp);
    const leveledUp = newLevel > user.level;
    user.level = newLevel;

    // Check and unlock achievements
    const newlyUnlocked = [];
    for (const achievement of ACHIEVEMENTS) {
      const alreadyHas = user.achievements.find((a) => a.id === achievement.id);
      if (
        !alreadyHas &&
        achievement.check(user.stats, user.streak, user.level)
      ) {
        user.achievements.push({ id: achievement.id, unlockedAt: new Date() });
        user.xp += achievement.xpReward;
        newlyUnlocked.push(achievement);
      }
    }

    // Recalculate level after achievement XP
    const finalLevel = getLevel(user.xp);
    const finalLeveledUp = finalLevel > user.level;
    user.level = finalLevel;

    await user.save();

    res.json({
      success: true,
      data: {
        xp: user.xp,
        level: user.level,
        streak: user.streak,
        xpProgress: getXPProgressInLevel(user.xp),
        leveledUp: leveledUp || finalLeveledUp,
        newlyUnlockedAchievements: newlyUnlocked,
        stats: user.stats,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Daily check-in (updates streak)
// @route   POST /api/gamification/checkin
// @access  Private
exports.dailyCheckIn = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);
    if (!user) {
      return next(new ErrorResponse("User not found", 404));
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastActive = user.lastActiveDate
      ? new Date(user.lastActiveDate)
      : null;
    let streakBonus = 0;

    if (lastActive) {
      const lastActiveDay = new Date(lastActive);
      lastActiveDay.setHours(0, 0, 0, 0);

      const diffDays = Math.floor(
        (today - lastActiveDay) / (1000 * 60 * 60 * 24),
      );

      if (diffDays === 0) {
        // Already checked in today
        return res.json({
          success: true,
          data: {
            xp: user.xp,
            level: user.level,
            streak: user.streak,
            xpProgress: getXPProgressInLevel(user.xp),
            alreadyCheckedIn: true,
            stats: user.stats,
          },
        });
      } else if (diffDays === 1) {
        // Consecutive day - increase streak
        user.streak += 1;

        // Check streak milestones
        if (user.streak === 3) streakBonus = XP_VALUES.STREAK_MILESTONE_3;
        else if (user.streak === 7) streakBonus = XP_VALUES.STREAK_MILESTONE_7;
        else if (user.streak === 30)
          streakBonus = XP_VALUES.STREAK_MILESTONE_30;
      } else {
        // Streak broken
        user.streak = 1;
      }
    } else {
      // First ever check-in
      user.streak = 1;
    }

    // Update last active and total days
    user.lastActiveDate = today;
    user.stats.totalDaysActive += 1;

    // Award daily XP + streak bonus
    user.xp += XP_VALUES.DAILY_CHECK_IN + streakBonus;

    // Check achievements
    const newlyUnlocked = [];
    for (const achievement of ACHIEVEMENTS) {
      const alreadyHas = user.achievements.find((a) => a.id === achievement.id);
      if (
        !alreadyHas &&
        achievement.check(user.stats, user.streak, user.level)
      ) {
        user.achievements.push({ id: achievement.id, unlockedAt: new Date() });
        user.xp += achievement.xpReward;
        newlyUnlocked.push(achievement);
      }
    }

    // Update level
    user.level = getLevel(user.xp);
    await user.save();

    res.json({
      success: true,
      data: {
        xp: user.xp,
        level: user.level,
        streak: user.streak,
        xpProgress: getXPProgressInLevel(user.xp),
        streakBonus,
        alreadyCheckedIn: false,
        newlyUnlockedAchievements: newlyUnlocked,
        stats: user.stats,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user gamification stats
// @route   GET /api/gamification/stats
// @access  Private
exports.getGamificationStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId).select(
      "xp level streak lastActiveDate achievements stats",
    );

    if (!user) {
      return next(new ErrorResponse("User not found", 404));
    }

    // Check if already checked in today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lastActive = user.lastActiveDate
      ? new Date(user.lastActiveDate)
      : null;
    let checkedInToday = false;
    if (lastActive) {
      const lastActiveDay = new Date(lastActive);
      lastActiveDay.setHours(0, 0, 0, 0);
      checkedInToday = lastActiveDay.getTime() === today.getTime();
    }

    // Map achievement IDs to full definitions
    const unlockedAchievements = user.achievements.map((a) => {
      const def = ACHIEVEMENTS.find((ad) => ad.id === a.id);
      return {
        ...a.toObject(),
        title: def?.title || a.id,
        description: def?.description || "",
        icon: def?.icon || "🎯",
        xpReward: def?.xpReward || 0,
      };
    });

    const allAchievements = ACHIEVEMENTS.map((a) => ({
      id: a.id,
      title: a.title,
      description: a.description,
      icon: a.icon,
      xpReward: a.xpReward,
      unlocked: !!user.achievements.find((ua) => ua.id === a.id),
    }));

    res.json({
      success: true,
      data: {
        xp: user.xp,
        level: user.level,
        streak: user.streak,
        checkedInToday,
        xpProgress: getXPProgressInLevel(user.xp),
        stats: user.stats,
        achievements: unlockedAchievements,
        allAchievements,
      },
    });
  } catch (error) {
    next(error);
  }
};
