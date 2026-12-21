import { readFile, writeFile, rename, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { publish } from "./storage.mjs";
import { validate, speechText } from "./lesson.mjs";
const [day, mode] = process.argv.slice(2);
if (
  !/^\d{4}-\d\d-\d\d$/.test(day) ||
  !["check", "generate", "publish"].includes(mode)
)
  throw Error("Expected YYYY-MM-DD check|generate|publish");
const dir = "lessons/" + day + "/";
const rows = JSON.parse(await readFile(dir + "lesson.json", "utf8"));
const cards = validate(day, rows);
const readings = rows.map((row, i) => ({
  ja: speechText(row, "ja"),
  example: cards[i].example && speechText(row, "example"),
}));
const files = new Map();
const hash = (buf) => createHash("sha256").update(buf).digest("hex");
for (let i = 0; i < 20; i++) {
  const img = await readFile(dir + (i + 1) + ".webp");
  if (img.toString("ascii", 8, 12) !== "WEBP" || img.length < 100)
    throw Error("Invalid image " + (i + 1));
  cards[i].image = "data:image/webp;base64," + img.toString("base64");
}
if (mode === "check") {
  console.log("25 cards and 20 image headers checked");
  process.exit(0);
}
const voice = process.env.KANA_VOICE_ID || "EXAVITQu4vr4xnSDxMaL";
const api = mode === "generate" ? new ElevenLabsClient() : null;
await mkdir("lessons/audio", { recursive: true });
const playlist = [];
for (const [i, c] of cards.entries()) {
  for (const [src, dest] of [
    ["ja", "audio"],
    ["example", "exampleAudio"],
  ]) {
    if (!c[src]) continue;
    const request = {
      text: readings[i][src],
      languageCode: "ja",
      modelId: "eleven_v3",
      voiceSettings: { speed: 0.9 },
    };
    const path =
      "lessons/audio/" + hash(JSON.stringify([voice, request])) + ".mp3";
    let buf;
    try {
      buf = await readFile(path);
    } catch (e) {
      if (e.code !== "ENOENT" || mode !== "generate") throw e;
      const stream = await api.textToSpeech.convert(voice, request, {
        maxRetries: 0,
      });
      buf = Buffer.from(await new Response(stream).arrayBuffer());
      if (buf.length < 1000) throw Error("Short clip");
      await writeFile(path + ".part", buf);
      await rename(path + ".part", path);
    }
    if (buf.length < 1000) throw Error("Invalid cache " + path);
    playlist.push("../audio/" + path.split("/").at(-1));
    c[dest] = hash(buf) + ".mp3";
    files.set(c[dest], buf);
  }
}
if (mode === "generate") {
  await writeFile(dir + "review.m3u8", playlist.join("\n") + "\n");
  console.log("Listen to all 45 clips in " + dir + "review.m3u8");
}
if (mode === "publish") {
  await publish(day, cards, files);
  console.log("Published", day);
}
