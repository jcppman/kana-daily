# Kana Daily

The Next.js server reads the most recent complete lesson dated today or earlier in Tokyo. Reload for a new day. Reading and playback do not call ElevenLabs.

Use Node 22.13+ and npm ci. Apply schema.sql once in a dedicated Supabase project. Lessons and media are publicly readable. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in Vercel and in the local .env. Keep SUPABASE_SECRET_KEY and ELEVENLABS_API_KEY only in the local .env. KANA_VOICE_ID optionally overrides the Japanese Lisa voice. Run npm run dev locally. Run npm test and npm run build before deployment.

## Orca morning routine

Run from the checkout with the local .env and persistent lessons directory. Use today's Tokyo date as YYYY-MM-DD. Resume an existing batch on retries. Check previous lesson.json files to avoid repeating recent words. Do not run two publishers concurrently.

1. Write lessons/YYYY-MM-DD/lesson.json as a JSON array of 25 unique N5–N4 cards about daily life. Start with ten hiragana words and ten katakana words, in that order. Use kana for Japanese and Simplified Chinese for meanings. Each example must contain its exact headword. A vocabulary record looks like `{"ja":"かさ","zh":"雨伞","example":"かさを もっていきます。","translation":"我会带伞。"}`.
2. Finish with five frequently used standalone sentences. They can be unrelated to the words. Give a situation that does not disclose the meaning. For example `{"ja":"もう いちど おねがいします。","zh":"请再说一遍。","context":"没听清时","icon":"💬"}`.
3. Make 20 wide WebP illustrations named 1.webp through 20.webp in card order alongside lesson.json. Use a centered subject, warm Japanese picture book style, 1.9 to 1 aspect ratio, no labels. Check every pairing, reading and translation.
4. Run the commands below with the actual date. Only generate uses credits. It reuses clips by voice, settings and text. Verify the clips before publishing. Publish uploads media first and replaces the date's row last. If a step fails, stop and report the failure. Never commit credentials or lesson files.

```sh
npm run publish-day -- YYYY-MM-DD check
npm run publish-day -- YYYY-MM-DD generate
npm run publish-day -- YYYY-MM-DD publish
```

Reload the deployment and verify the date, image and playback. Report the result.
