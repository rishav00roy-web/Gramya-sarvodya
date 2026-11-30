/* How a member would like to take part: the value stored in Convex and the
   words shown for it. Kept in step with INTERESTS in convex/profile.ts. */
export const INTERESTS: [string, string][] = [
  ["volunteer", "Volunteering"],
  ["partner", "Partnering as an organisation"],
  ["donor", "Supporting the work"],
  ["farmer", "Farming and producer groups"],
  ["learner", "Training and learning"],
  ["other", "Something else"],
];

export const interestLabel = (value: string) =>
  INTERESTS.find(([v]) => v === value)?.[1];
