import { get, put } from "@vercel/blob";

const indexPath = "kana-daily/index.json";
const jsonOptions = {
  access: "public",
  contentType: "application/json",
  allowOverwrite: true,
  cacheControlMaxAge: 60,
};

async function read(path) {
  const result = await get(path, { access: "public", useCache: false });
  if (!result) return null;
  return {
    data: await new Response(result.stream).json(),
    etag: result.blob.etag,
  };
}

export async function latest(now = new Date(), load = read) {
  const today = now.toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });
  const index = await load(indexPath);
  if (!index) return null;
  const day = index.data
    .filter((date) => date <= today)
    .sort()
    .at(-1);
  if (!day) return null;
  const lesson = await load("kana-daily/" + day + "/lesson.json");
  if (lesson?.data.day !== day || lesson.data.cards?.length !== 25)
    throw Error("Invalid published lesson");
  return lesson.data;
}

export async function publish(day, cards, files, load = read, upload = put) {
  const index = await load(indexPath);
  const urls = new Map();
  for (const [name, bytes] of files) {
    const { url } = await upload("kana-daily/audio/" + name, bytes, {
      access: "public",
      contentType: "audio/mpeg",
      allowOverwrite: true,
      cacheControlMaxAge: 31536000,
    });
    urls.set(name, url);
  }
  const published = cards.map((card) => {
    const copy = { ...card };
    for (const key of card.example ? ["audio", "exampleAudio"] : ["audio"]) {
      copy[key] = urls.get(card[key]);
      if (!copy[key]) throw Error("Missing audio");
    }
    return copy;
  });
  await upload(
    "kana-daily/" + day + "/lesson.json",
    JSON.stringify({ day, cards: published }),
    jsonOptions,
  );
  if (index?.data.includes(day)) return;
  await upload(indexPath, JSON.stringify([...(index?.data ?? []), day]), {
    ...jsonOptions,
    allowOverwrite: Boolean(index),
    ...(index && { ifMatch: index.etag }),
  });
}
