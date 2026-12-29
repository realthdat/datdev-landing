"use client";

import { useEffect, useState } from "react";

// Ký tự nối (u2060, u00a0) giữ dấu gạch và tên tác giả trên cùng một dòng
const lines = [
  "Small web apps that do one job well. Pick an address and go.",
  "“Stay hungry, stay foolish” –\u2060\u00a0Steve\u00a0Jobs",
  "“Talk is cheap. Show me the code.” –\u2060\u00a0Linus\u00a0Torvalds",
];

/** Lời giới thiệu tự gõ từng chữ, dừng cho đọc, xóa rồi gõ câu kế tiếp. */
export function TypingLead() {
  const [{ line, typed }, setState] = useState({ line: 0, typed: 0 });

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let line = 0;
    let typed = 0;
    let erasing = false;
    let timer = setTimeout(step, 700);

    function step() {
      typed += erasing ? -1 : 1;
      let wait = erasing ? 18 : 40 + Math.random() * 50;
      if (!erasing && typed === lines[line].length) {
        erasing = true;
        wait = 3200;
      } else if (erasing && typed === 0) {
        erasing = false;
        line = (line + 1) % lines.length;
        wait = 450;
      }
      setState({ line, typed });
      timer = setTimeout(step, wait);
    }
    return () => clearTimeout(timer);
  }, []);

  return (
    <p className="lead">
      <span className="sr-only">{lines.join(" ")}</span>
      {/* Các câu chồng lên nhau nên khung luôn cao bằng câu dài nhất, chữ không nhảy dòng khi đang gõ */}
      {lines.map((text, i) => {
        const n = i === line ? typed : 0;
        return (
          <span key={text} className="typing" data-now={i === line || undefined} aria-hidden="true">
            <span className="typed" data-idle={n === 0 || n === text.length || undefined}>{text.slice(0, n)}</span>
            <span className="untyped">{text.slice(n)}</span>
          </span>
        );
      })}
    </p>
  );
}
