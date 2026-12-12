import assert from "node:assert/strict";
import test from "node:test";
import { clipRiff, planReply } from "./director.mjs";

test("Auto answers practical questions and chooses formats from direct requests", () => {
  assert.equal(planReply("What should I eat for dinner?", "auto").format, "text");
  assert.equal(planReply("Let me hear Not the Bees", "auto").format, "audio");
  assert.equal(planReply("Show me Not the Bees", "auto").format, "video");
  assert.equal(planReply("What’s in the box?", "auto").format, "video");
  assert.equal(planReply("write it, not a clip", "auto").format, "text");
  assert.equal(planReply("Let me hear Not the Bees", "video").format, "video");
  assert.match(clipRiff("Put the Bunny Back in the Box"), /Con Hare/);
});

test("follow-ups retain the previous topic and can switch formats", () => {
  const first = planReply("Show me the bunny in the box", "auto");
  assert.deepEqual(planReply("another take!", "auto", first), first);
  assert.deepEqual(planReply("let me hear that", "auto", first), {
    topic: first.topic,
    format: "audio",
  });
  assert.deepEqual(planReply("Try text", "auto", first), { topic: first.topic, format: "text" });
});
