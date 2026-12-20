import { createClient } from "@supabase/supabase-js";
import Lesson from "./lesson";
import Logo from "./header";
export const dynamic = "force-dynamic";
async function latest() {
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = process.env;
  if (!url || !key) return null;
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Asia/Tokyo",
  });
  const { data, error } = await createClient(url, key)
    .from("lessons")
    .select("day,cards")
    .lte("day", today)
    .order("day", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}
export default async function Home() {
  let lesson,
    failed = false;
  try {
    lesson = await latest();
  } catch {
    failed = true;
  }
  return (
    <main>
      <header>
        <Logo />
        {lesson &&
          new Date(lesson.day + "T12:00:00Z").toLocaleDateString("zh-CN", {
            month: "long",
            day: "numeric",
            weekday: "short",
            timeZone: "Asia/Tokyo",
          })}
      </header>
      {lesson ? (
        <Lesson key={lesson.day} cards={lesson.cards} />
      ) : (
        <p>{failed ? "加载失败，请刷新重试。" : "课程准备中，请稍后再来。"}</p>
      )}
    </main>
  );
}
