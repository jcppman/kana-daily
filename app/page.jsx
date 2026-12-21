import { latest } from "../scripts/storage.mjs";
import Lesson from "./lesson";
import Logo from "./header";
export const dynamic = "force-dynamic";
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
