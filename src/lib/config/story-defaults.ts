/**
 * Personalization & copy.
 * Edit couple-specific lines here — never inside animation logic.
 * Placeholders stay generic until real names / dates are supplied.
 */

export const storyCopy = {
  wordmark: "EVERMORE",
  tagline: "a little universe for two",
  opening: "two souls, one little universe",
  gaze: "some connections need no words",
  embrace: "closer — until the world is only two",
  dance: "and the dance never ends",
  scrollHint: "scroll to begin",
  createCta: "Create Yours",
  createKicker: "the same universe, remade by you",
  communityHeading: "Community",
  communityKicker: "made by others, remade by you",
} as const;

/** Scroll-progress windows for the narrative (fractions of the story stage). */
export const storyWindows = {
  flowersFade: [0.13, 0.27] as const,
  reveal: [0.19, 0.33] as const,
  gaze: [0.33, 0.5] as const,
  approach: [0.48, 0.72] as const,
  embrace: [0.7, 0.84] as const,
  dance: [0.84, 0.92] as const,
};

export const STORAGE_KEYS = {
  draft: "evermore.draft.v1",
  localGallery: "evermore.gallery.v1",
  lastSubmit: "evermore.lastSubmit.v1",
};