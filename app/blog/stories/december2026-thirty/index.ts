import { antigravityStory } from "./antigravity";
import { lostphoneStory } from "./lostphone";
import { windowsStory } from "./windows";
import { notifyStory } from "./notify";
import { watchStory } from "./watch";
import { approveStory } from "./approve";
import { remoteStory } from "./remote";
import { relayStory } from "./relay";
import { recoverStory } from "./recover";
import { ebusyStory } from "./ebusy";

export const decemberThirtyFirstBatch = [
  antigravityStory,
  lostphoneStory,
  windowsStory,
  notifyStory,
  watchStory,
];

/** Published together on `second.published` in shared.ts. */
export const decemberThirtySecondBatch = [
  approveStory,
  remoteStory,
  relayStory,
  recoverStory,
  ebusyStory,
];
