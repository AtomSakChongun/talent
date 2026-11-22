import type { AvatarColor } from "@/types/models";

const AVATAR_COLORS: AvatarColor[] = [
  "mint",
  "blue",
  "violet",
  "amber",
  "rose",
  "cyan",
];

// Each person keeps the same initials colour, picked from their id.
export function avatarColorFor(id: number): AvatarColor {
  return AVATAR_COLORS[(Math.max(1, id) - 1) % AVATAR_COLORS.length];
}
