import assert from "node:assert/strict";
import test from "node:test";
import { composeReply, models } from "./replies.mjs";

test("replies match food, gifts, jokes and greetings", () => {
  assert.match(composeReply("What should I EAT?", "standard"), /grilled cheese/);
  assert.match(composeReply("Pick a gift", "standard"), /flashlight/);
  assert.match(composeReply("Tell me a joke", "standard"), /theremin/);
  assert.match(composeReply("Hello", "standard"), /dramatic tension/);
  assert.match(composeReply("Help me organize", "standard"), /Wicker Plan/);
});

test("each model adds its own style and invalid models fall back", () => {
  const replies = Object.entries(models).map(([id, model]) => {
    const reply = composeReply("dinner", id);
    assert.ok(reply.endsWith(model.ending));
    return reply;
  });
  assert.match(replies[0], /only need two\.$/);
  assert.equal(new Set(replies).size, 4);
  assert.equal(composeReply("dinner", "constructor"), replies[0]);
});

test("successive prompts rotate through original lines", () => {
  assert.notEqual(composeReply("dinner", "standard", 0), composeReply("dinner", "standard", 1));
  assert.equal(composeReply("dinner", "standard", 0), composeReply("dinner", "standard", 2));
});
