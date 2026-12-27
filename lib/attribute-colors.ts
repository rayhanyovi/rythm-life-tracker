const CUSTOM_TONES = [
  "amber",
  "blue",
  "green",
  "pink",
  "red",
  "teal",
  "violet",
] as const;

type Tone = (typeof CUSTOM_TONES)[number] | "slate";

const STARTER_TONES: Record<string, Tone> = {
  Admin: "slate",
  Career: "blue",
  Finance: "green",
  Health: "red",
  "Personal Growth": "amber",
  Relationship: "pink",
  Spiritual: "violet",
};

/** A stable colour per attribute name, defined per theme in `globals.css`. */
export function getAttributeColor(name: string) {
  const tone = STARTER_TONES[name] ?? pickTone(name);

  return `var(--tone-${tone})`;
}

function pickTone(name: string): Tone {
  let hash = 0;

  for (const character of name) {
    hash = (hash * 31 + character.codePointAt(0)!) >>> 0;
  }

  return CUSTOM_TONES[hash % CUSTOM_TONES.length];
}
