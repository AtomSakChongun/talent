// People are stored by first and last name; the full name and initials
// shown across the app are always derived from those two fields.

export function fullName(firstName: string, lastName: string) {
  return [firstName.trim(), lastName.trim()].filter(Boolean).join(" ");
}

export function initialsOf(firstName: string, lastName: string) {
  const initials = (firstName.trim()[0] ?? "") + (lastName.trim()[0] ?? "");
  return initials ? initials.toUpperCase() : "?";
}
