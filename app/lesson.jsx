"use client";
import { useState, useRef, useEffect } from "react";
const labels = ["平假名", "片假名", "日常用语"];
function Icon({ path }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}
function Meaning({ children }) {
  const [open, set] = useState(false);
  return (
    <button className="mean" aria-expanded={open} onClick={() => set(!open)}>
      {open ? (
        children
      ) : (
        <>
          <Icon path="M2 12Q12 -2 22 12Q12 26 2 12Z M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0" />
          查看中文
        </>
      )}
    </button>
  );
}
export default function Lesson({ cards }) {
  const [index, set] = useState(0),
    [active, mark] = useState(null),
    [auto, loop] = useState(false),
    [failed, fail] = useState(false);
  const player = useRef(null),
    timer = useRef(),
    token = useRef(0),
    saved = useRef([0, 10, 20]);
  const group = Math.floor(index / 10),
    p = index % 10,
    n = group === 2 ? 5 : 10,
    c = cards[index];
  function cancel() {
    token.current++;
    clearTimeout(timer.current);
    player.current?.pause();
  }
  useEffect(() => cancel, []);
  function stop() {
    cancel();
    mark(null);
    loop(false);
    fail(false);
  }
  function move(i) {
    stop();
    saved.current[Math.floor(i / 10)] = i;
    set(i);
  }
  function play(i, example, continuous) {
    stop();
    const id = token.current;
    const audio = (player.current ??= new Audio());
    const card = cards[i];
    loop(continuous);
    mark(example);
    audio.src = example ? card.exampleAudio : card.audio;
    function error() {
      if (id === token.current) {
        stop();
        fail(true);
      }
    }
    audio.onerror = error;
    audio.onended = () => {
      if (id !== token.current) return;
      mark(null);
      if (!continuous) return;
      if (i === 24) return stop();
      timer.current = setTimeout(() => {
        if (card.example && !example) return play(i, true, true);
        move(i + 1);
        play(i + 1, false, true);
      }, 850);
    };
    audio.play().catch(error);
  }
  function sound(example) {
    return (
      <button
        className={"sound " + (active === example ? "playing" : "")}
        aria-label={example || group === 2 ? "播放句子" : "播放单词"}
        onClick={() => play(index, example, false)}
      >
        <Icon path="M3 9H7L12 5V19L7 15H3Z M16 8Q20 12 16 16 M19 5Q26 12 19 19" />
      </button>
    );
  }
  const split = c.example?.indexOf(c.ja);
  return (
    <>
      <nav>
        {labels.map((name, i) => (
          <button
            key={name}
            aria-pressed={group === i}
            onClick={() => move(saved.current[i])}
          >
            {name}
          </button>
        ))}
      </nav>
      <div className="meta">
        <span>
          {p + 1} / {n}
        </span>
        <div id="steps">
          {Array.from({ length: n }, (_, i) => (
            <i key={i} className={i <= p ? "done" : ""} />
          ))}
        </div>
        <button
          id="all"
          onClick={() => (auto ? stop() : play(index, false, true))}
        >
          {auto ? (
            "Ⅱ 停止连播"
          ) : (
            <>
              <Icon path="M4 17V12a8 8 0 0 1 16 0V17M4 13h4v7H5Q4 20 4 17M20 13h-4v7h3Q20 20 20 17" />
              {failed ? "播放失败，重试" : "连续播放"}
            </>
          )}
        </button>
      </div>
      <article key={index}>
        <div id="art">
          {c.image ? (
            <img alt="" src={c.image} />
          ) : (
            <span aria-hidden="true">{c.icon}</span>
          )}
        </div>
        <section>
          {c.example ? (
            <>
              <div id="word">
                <div className="pair">
                  <h1 lang="ja">{c.ja}</h1>
                  {sound(false)}
                </div>
                <Meaning>{c.zh}</Meaning>
              </div>
              <small>例句</small>
              <div className="row">
                <div lang="ja">
                  {c.example.slice(0, split)}
                  <b>{c.ja}</b>
                  {c.example.slice(split + c.ja.length)}
                </div>
                {sound(true)}
              </div>
              <Meaning>{c.translation}</Meaning>
            </>
          ) : (
            <>
              <small>{c.context}</small>
              <div className="row">
                <div lang="ja">{c.ja}</div>
                {sound(false)}
              </div>
              <Meaning>{c.zh}</Meaning>
            </>
          )}
        </section>
      </article>
      <footer>
        <button disabled={!index} onClick={() => move(index - 1)}>
          ←　上一张
        </button>
        <button id="next" onClick={() => move((index + 1) % 25)}>
          {p < n - 1 ? "下一张" : group < 2 ? labels[group + 1] : "再练一次"}　
          {index === 24 ? "↻" : "→"}
        </button>
      </footer>
    </>
  );
}
