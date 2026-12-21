import test from "node:test";
import assert from "node:assert/strict";
import { validate, speechText } from "./lesson.mjs";
const rows = Array.from({ length: 25 }, (_, i) => {
  const ja = String.fromCharCode((i < 10 ? 0x3042 : 0x30a2) + i);
  return {
    ja,
    zh: "词",
    example: ja + "です。",
    translation: "例",
    context: "情景",
    icon: "💬",
    extra: "hidden",
  };
});
const day = "2026-12-20";
test("keeps only public fields and strips examples from phrases", () => {
  const result = validate(day, rows);
  assert.deepEqual(Object.keys(result[24]), ["ja", "zh", "context", "icon"]);
  assert.equal(result[0].extra, undefined);
});
test("rejects malformed batches", () => {
  assert.throws(() => validate("2026-02-30", rows));
  assert.throws(() => validate(day, rows.slice(1)));
  for (const change of [
    { ja: "ア" },
    { zh: " " },
    { example: "other" },
    rows[1],
  ])
    assert.throws(() =>
      validate(day, [{ ...rows[0], ...change }, ...rows.slice(1)]),
    );
});

test("speech spelling stays separate from the visible kana", () => {
  const row = { ...rows[0], jaSpeech: "傘", example: "あ です。" };
  assert.equal(speechText(row, "ja"), "傘");
  assert.equal(speechText(row, "example"), "あです。");
  assert.throws(() => speechText({ ...row, jaSpeech: " " }, "ja"));
  assert.equal(validate(day, [row, ...rows.slice(1)])[0].jaSpeech, undefined);
});
