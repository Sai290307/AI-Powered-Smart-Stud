// Spaced Repetition Scheduling (SM-2 variant)
// Ratings: 0 = Again, 1 = Hard, 2 = Good, 3 = Easy

const DAY_MS = 24 * 60 * 60 * 1000;

const MIN_EASE = 1.3;
const MIN_INTERVAL = 1;

// Standard SM-2 quality -> interval multiplier
const INTERVAL_MULTIPLIER = { 0: 0, 1: 1, 2: 1, 3: 1.3 };

function scheduleFlashcard(card, rating) {
  const now = new Date();
  const q = Math.min(5, Math.max(0, rating)); // clamp 0..3 into quality scale

  let { repetitions, easeFactor, intervalDays } = card;

  // Quality mapping: 0(Again)=2, 1(Hard)=3, 2(Good)=4, 3(Easy)=5
  const quality = q === 0 ? 2 : q === 1 ? 3 : q === 2 ? 4 : 5;

  if (q === 0) {
    // Lapse: reset repetitions, keep ease but lower it
    repetitions = 0;
    intervalDays = MIN_INTERVAL;
    easeFactor = Math.max(MIN_EASE, easeFactor - 0.2);
    card.lapses = (card.lapses || 0) + 1;
  } else {
    if (repetitions === 0) {
      intervalDays = q === 3 ? 4 : q === 2 ? MIN_INTERVAL : 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      const mult = INTERVAL_MULTIPLIER[q] || 1;
      intervalDays = Math.max(
        MIN_INTERVAL,
        Math.round(intervalDays * easeFactor * mult),
      );
    }

    // Update ease factor (SM-2 formula)
    easeFactor =
      easeFactor +
      (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    easeFactor = Math.max(MIN_EASE, easeFactor);
    repetitions += 1;
  }

  // Cap interval at 365 days to keep review queues sane
  intervalDays = Math.min(intervalDays, 365);

  card.repetitions = repetitions;
  card.easeFactor = easeFactor;
  card.intervalDays = intervalDays;
  card.dueDate = new Date(now.getTime() + intervalDays * DAY_MS);
  card.lastReviewedAt = now;
  card.reviewCount = (card.reviewCount || 0) + 1;

  return card;
}

// For newly-created flashcards (from AI generation), seed a "new" state
function seedCard(card) {
  card.repetitions = 0;
  card.intervalDays = 0;
  card.easeFactor = 2.5;
  card.dueDate = new Date();
  card.lapses = 0;
  card.reviewCount = 0;
  card.lastReviewedAt = null;
  return card;
}

function isDue(card, now = new Date()) {
  return !card.dueDate || card.dueDate.getTime() <= now.getTime();
}

function getIntervalLabel(intervalDays) {
  if (intervalDays <= 0) return "New";
  if (intervalDays === 1) return "1 day";
  if (intervalDays < 30) return `${intervalDays} days`;
  if (intervalDays < 365) {
    const weeks = Math.round(intervalDays / 7);
    return weeks === 1 ? "1 week" : `${weeks} weeks`;
  }
  const months = Math.round(intervalDays / 30);
  return months === 1 ? "1 month" : `${months} months`;
}

module.exports = { scheduleFlashcard, seedCard, isDue, getIntervalLabel };
