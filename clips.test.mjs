import assert from "node:assert/strict";
import test from "node:test";
import { audioClips, matchClip, videoClips } from "./clips.mjs";

test("selects an audio clip from prompt topics and favors stronger matches", () => {
  assert.equal(matchClip("Pizza for dinner, then a drive?", audioClips).clip.label, "Ordering a Pizza");
  assert.equal(matchClip("What's in this gift box?", audioClips).clip.label, "Open It");
  assert.equal(matchClip("Help! BEES!", audioClips).clip.label, "Not the Bees");
});

test("matches a video phrase and uses a labeled fallback for unrelated prompts", () => {
  assert.equal(matchClip("Should I give up?", videoClips).clip.label, "You Can’t Quit");
  assert.equal(matchClip("This is about traffic", videoClips).score, 0);
  assert.equal(matchClip("This is about traffic", audioClips).clip.label, "Cage Driving");
  assert.equal(matchClip("This", audioClips).score, 0);
});
