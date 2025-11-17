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
