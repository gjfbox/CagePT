import assert from "node:assert/strict";
import test from "node:test";
import { audioClips, matchClip, videoClips, videoEmbedUrl } from "./clips.mjs";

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
  const first = matchClip("Should I quit?", videoClips, 0);
  const second = matchClip("Should I quit?", videoClips, 1);
  assert.equal(first.clip.id, second.clip.id);
  assert.notEqual(first.clip.start, second.clip.start);
  assert.equal(first.score, second.score);
  assert.notEqual(matchClip("unmatched", videoClips, 0).clip.id, matchClip("unmatched", videoClips, 1).clip.id);
});
