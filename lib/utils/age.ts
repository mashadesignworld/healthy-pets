/** Friendly age from a date of birth: "6 weeks", "5 months", "2 years". */
export function formatAge(dateOfBirth: string, now: Date = new Date()): string {
  const dob = new Date(dateOfBirth);
  const days = Math.max(0, Math.floor((now.getTime() - dob.getTime()) / 86_400_000));
  if (days < 14) return days <= 1 ? "Newborn" : `${days} days`;
  if (days < 70) return `${Math.floor(days / 7)} weeks`;
  const months = Math.floor(days / 30.44);
  if (months < 24) return `${months} months`;
  const years = Math.floor(days / 365.25);
  return `${years} years`;
}
