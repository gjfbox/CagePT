// Encode short original effects as PCM so mobile media playback can start on tap.
export function makeEffect(notes) {
  const rate = 22050;
  const noteLength = Math.round(rate * .22);
  const spacing = Math.round(rate * .13);
  const samples = noteLength + spacing * (notes.length - 1);
  const buffer = new ArrayBuffer(44 + samples * 2);
  const view = new DataView(buffer);
  const writeTag = (offset, tag) => {
    [...tag].forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)));
  };

  writeTag(0, "RIFF");
  view.setUint32(4, buffer.byteLength - 8, true);
  writeTag(8, "WAVE");
  writeTag(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeTag(36, "data");
  view.setUint32(40, samples * 2, true);

  notes.forEach((frequency, note) => {
    for (let sample = 0; sample < noteLength; sample++) {
      const seconds = sample / rate;
      const envelope = Math.min(1, seconds / .008) * (1 - sample / noteLength) ** 2;
      const wave = Math.sin(2 * Math.PI * frequency * seconds);
      const offset = 44 + 2 * (note * spacing + sample);
      view.setInt16(offset, view.getInt16(offset, true) + wave * envelope * 10000, true);
    }
  });
  return new Blob([buffer], { type: "audio/wav" });
}
