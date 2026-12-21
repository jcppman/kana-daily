import test from "node:test";
import assert from "node:assert/strict";
import { latest, publish } from "./storage.mjs";

const today = "2026-12-21";
const yesterday = "2026-12-20";
const midnight = new Date("2026-12-20T15:00:00Z");
const cards = Array.from({ length: 25 }, (_, i) =>
  i < 20
    ? { audio: "word", example: "例", exampleAudio: "phrase" }
    : { audio: "phrase" },
);
const files = new Map([
  ["word", "mp3"],
  ["phrase", "mp3"],
]);

function store() {
  const objects = new Map();
  const load = async (path) => objects.get(path);
  async function upload(path, body, options) {
    if (path.endsWith(".json")) {
      if (path.endsWith("index.json"))
        assert.equal(options.ifMatch, objects.get(path)?.etag);
      objects.set(path, { data: JSON.parse(body), etag: String(objects.size) });
    }
    return { url: "https://example.org/" + path };
  }
  return { load, upload };
}

test("Tokyo midnight, backfills, and same-day corrections", async () => {
  const { load, upload } = store();
  assert.equal(await latest(midnight, load), null);
  await publish(today, cards, files, load, upload);
  const before = new Date(+midnight - 1);
  assert.equal(await latest(before, load), null);
  await publish(yesterday, cards, files, load, upload);
  assert.equal((await latest(before, load)).day, yesterday);
  await publish(
    today,
    cards.map((c) => ({ ...c, zh: "更新" })),
    files,
    load,
    upload,
  );
  const result = await latest(midnight, load);
  assert.equal(result.day, today);
  assert.equal(result.cards[0].zh, "更新");
  assert.match(result.cards[0].exampleAudio, /audio\/phrase$/);
  assert.equal((await load("kana-daily/index.json")).data.length, 2);
});

test("failures at each upload leave the previous lesson visible", async () => {
  for (let fail = 1; fail <= 4; fail++) {
    const { load, upload } = store();
    await publish(yesterday, cards, files, load, upload);
    let calls = 0;
    await assert.rejects(
      publish(today, cards, files, load, async (...args) => {
        if (++calls === fail) throw Error("interrupted");
        return upload(...args);
      }),
      /interrupted/,
    );
    assert.equal((await latest(midnight, load)).day, yesterday);
    await publish(today, cards, files, load, upload);
    assert.equal((await latest(midnight, load)).day, today);
  }
});
