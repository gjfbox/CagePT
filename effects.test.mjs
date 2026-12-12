import assert from "node:assert/strict";
import test from "node:test";
import { makeEffect } from "./effects.mjs";

test("sound effects produce a playable mono PCM WAV with audible samples", async () => {
  const audio = makeEffect([392, 294, 196]);
  assert.equal(audio.type, "audio/wav");
  const data = Buffer.from(await audio.arrayBuffer());
  assert.equal(data.toString("ascii", 0, 4), "RIFF");
  assert.equal(data.readUInt32LE(4), data.length - 8);
  assert.equal(data.toString("ascii", 8, 16), "WAVEfmt ");
  assert.equal(data.readUInt16LE(20), 1);
  assert.equal(data.readUInt16LE(22), 1);
  assert.equal(data.readUInt32LE(24), 22050);
  assert.equal(data.readUInt16LE(34), 16);
  assert.equal(data.toString("ascii", 36, 40), "data");
  assert.equal(data.readUInt32LE(40), data.length - 44);
  assert.notEqual(data.readInt16LE(84), 0);
});
