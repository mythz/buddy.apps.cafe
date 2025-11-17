export function formatCooldown(milliseconds: number): string {
  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  } else if (minutes > 0) {
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  } else {
    return `${seconds}s`;
  }
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function getRarityColor(rarity: string): string {
  switch (rarity) {
    case 'common':
      return 'text-gray-500';
    case 'rare':
      return 'text-blue-500';
    case 'epic':
      return 'text-purple-500';
    case 'legendary':
      return 'text-yellow-500';
    case 'mythic':
      return 'text-pink-500';
    case 'basic':
      return 'text-green-500';
    case 'premium':
      return 'text-indigo-500';
    case 'gourmet':
      return 'text-rose-500';
    default:
      return 'text-gray-500';
  }
}

export function getRarityBgColor(rarity: string): string {
  switch (rarity) {
    case 'common':
      return 'bg-gray-100';
    case 'rare':
      return 'bg-blue-100';
    case 'epic':
      return 'bg-purple-100';
    case 'legendary':
      return 'bg-yellow-100';
    case 'mythic':
      return 'bg-pink-100';
    case 'basic':
      return 'bg-green-100';
    case 'premium':
      return 'bg-indigo-100';
    case 'gourmet':
      return 'bg-rose-100';
    default:
      return 'bg-gray-100';
  }
}

// Format time ago
export function formatTimeAgo(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'just now';
}

// Format pet age
export function formatPetAge(createdAt: number): string {
  const now = Date.now();
  const diff = now - createdAt;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor(diff / (1000 * 60 * 60));

  if (days > 0) return `${days} day${days > 1 ? 's' : ''} old`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} old`;
  return 'newborn';
}

// Get today's date string for daily bonus
export function getTodayDateString(): string {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

// Calculate combo bonus multiplier
export function getComboMultiplier(streak: number): number {
  if (streak < 3) return 1;
  if (streak < 5) return 1.2;
  if (streak < 10) return 1.5;
  return 2; // 2x for 10+ streak!
}

// Calculate idle income
export function calculateIdleIncome(
  lastActiveTime: number,
  currentTime: number,
  shelterMultiplier: number
): number {
  const hoursPassed = (currentTime - lastActiveTime) / (1000 * 60 * 60);
  const maxHours = 8; // Cap at 8 hours of idle income
  const effectiveHours = Math.min(hoursPassed, maxHours);

  // Base idle income: 5 PPP per hour * shelter multiplier
  return Math.floor(5 * effectiveHours * shelterMultiplier);
}
