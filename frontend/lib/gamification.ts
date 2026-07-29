const API_BASE = "http://localhost:5000/api";

export interface GamificationData {
  xp: number;
  level: number;
  streak: number;
  checkedInToday: boolean;
  xpProgress: {
    currentXP: number;
    requiredXP: number;
    progress: number;
  };
  stats: {
    documentsUploaded: number;
    quizzesCompleted: number;
    flashcardsReviewed: number;
    chatsSent: number;
    totalDaysActive: number;
  };
  achievements: Achievement[];
  allAchievements: AchievementDef[];
}

export interface Achievement {
  id: string;
  unlockedAt: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  unlocked: boolean;
  hiddenDescription?: string;
}

export interface ActionResponse {
  xp: number;
  level: number;
  streak: number;
  xpProgress: { currentXP: number; requiredXP: number; progress: number };
  leveledUp: boolean;
  newlyUnlockedAchievements: Achievement[];
  stats: GamificationData["stats"];
}

export async function getGamificationStats(
  token: string,
): Promise<GamificationData> {
  const res = await fetch(`${API_BASE}/gamification/stats`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || "Failed to fetch stats");
  return data.data;
}

export async function recordAction(
  token: string,
  action: string,
): Promise<ActionResponse> {
  const res = await fetch(`${API_BASE}/gamification/action`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ action }),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || "Failed to record action");
  return data.data;
}

export async function dailyCheckIn(
  token: string,
): Promise<
  ActionResponse & { alreadyCheckedIn: boolean; streakBonus: number }
> {
  const res = await fetch(`${API_BASE}/gamification/checkin`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || "Failed to check in");
  return data.data;
}
