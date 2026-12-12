import assert from "node:assert/strict";
import test from "node:test";
import { audioClips, matchClip, videoClips, videoEmbedUrl } from "./clips.mjs";

test("selects an audio clip from prompt topics and favors stronger matches", () => {
  assert.equal(matchClip("Pizza for dinner, then a drive?", audioClips).clip.label, "Ordering a Pizza");
  assert.equal(matchClip("What's in this gift box?", audioClips).clip.label, "Open It");
  assert.equal(matchClip("Help! BEES!", audioClips).clip.label, "Not the Bees");
});

test("matches a video phrase and uses a labeled fallback for unrelated prompts", () => {
  assert.equal(matchClip("Should I give up?", videoClips).clip.label, "Snap Out of It");
  assert.equal(matchClip("This is about traffic", videoClips).score, 0);
  assert.equal(matchClip("This is about traffic", audioClips).clip.label, "Cage Driving");
  assert.equal(matchClip("This", audioClips).score, 0);
});

test("video catalog has 50 distinct excerpts under 15 seconds from ten uploads", () => {
  assert.equal(videoClips.length, 50);
  assert.equal(new Set(videoClips.map(clip => clip.id)).size, 10);
  assert.equal(new Set(videoClips.map(clip => videoEmbedUrl(clip))).size, 50);
  for (const clip of videoClips) {
    assert.ok(clip.start >= 0 && clip.end > clip.start && clip.end - clip.start < 15);
    const url = new URL(videoEmbedUrl(clip));
    assert.equal(url.searchParams.get("start"), String(clip.start));
    assert.equal(url.searchParams.get("end"), String(clip.end));
  }
});

test("repeated prompts rotate without replacing a relevant match with a wild card", () => {
  const first = matchClip("Help, bees!", videoClips, 0);
  assert.equal(first.clip.relatedLabel, "Watch Not the Bees on YouTube");
  const second = matchClip("Help, bees!", videoClips, 1);
  assert.equal(first.clip.id, second.clip.id);
  assert.notEqual(first.clip.start, second.clip.start);
  assert.equal(first.score, second.score);
  assert.notEqual(matchClip("unmatched", videoClips, 0).clip.id, matchClip("unmatched", videoClips, 1).clip.id);
});

test("classic Cage prompts select the expected absurd moment", () => {
  assert.equal(matchClip("I need to sort this alphabet", videoClips).clip.label, "Alphabetical Order");
  assert.equal(matchClip("What’s in the box?", videoClips).clip.label, "Put the Bunny Back in the Box");
  assert.equal(matchClip("How did the toast get burned?", videoClips).clip.label, "How’d It Get Burned?");
  assert.equal(matchClip("Should I eat a peach for dinner?", videoClips).clip.label, "What a Predicament");
});
