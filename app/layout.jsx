import "./style.css";
export const metadata = { title: "Kana Daily · 每日假名 · 语音 elevenlabs.io" };
export default function Layout({ children }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
