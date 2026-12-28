"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import casePc from "@/public/desk/case-pc.webp";
import headphone from "@/public/desk/headphone.webp";
import keyboard from "@/public/desk/keyboard.webp";
import macbook from "@/public/desk/macbook.webp";
import me from "@/public/desk/me.webp";
import monitor from "@/public/desk/monitor.webp";
import mouse from "@/public/desk/mouse.webp";
import quote1 from "@/public/desk/quotes-1.webp";
import quote2 from "@/public/desk/quotes-2.webp";
import quote3 from "@/public/desk/quotes-3.webp";
import s from "./desk-scene.module.css";

type Item = {
  img: StaticImageData;
  /** Điểm đến: trái, trên, rộng, tính theo % khung */
  to: [number, number, number];
  /** Điểm xuất phát so với điểm đến: ngang (vw), dọc (vh) */
  from: [number, number];
  /** Góc lúc xuất phát: xoay phẳng, quay quanh trục dọc (độ), cỡ */
  pose: [number, number, number];
  /** Bắt đầu (tính từ lúc nhân vật đã vào chỗ) và thời lượng bay, theo giây */
  time: [number, number];
  /** Độ sâu: âm là sau lưng, dương là trước mặt; càng lớn càng lệch nhiều theo con trỏ */
  depth: number;
};

const items: Item[] = [
  // Đồ nặng ở sau lưng: vào trước, chậm, ít xoay
  { img: quote3, to: [48.4, 6.2, 18], from: [6, -70], pose: [10, -50, 0.5], time: [1.9, 1.1], depth: -5 },
  { img: casePc, to: [8.7, 10.7, 32.6], from: [-62, -34], pose: [-16, 35, 1.25], time: [0.15, 1.7], depth: -3 },
  { img: monitor, to: [53.4, 14.4, 43.2], from: [64, -26], pose: [12, -60, 1.2], time: [0.35, 1.6], depth: -4 },
  // Laptop trượt vào từ trái theo hướng nghiêng của thân máy
  { img: macbook, to: [3, 31.8, 34], from: [-66, 22], pose: [-34, 40, 1.15], time: [0.65, 1.5], depth: -2 },
  // Trước mặt: tai nghe bị tung lên, bàn phím lao theo cạnh dài, chuột bám theo sau
  { img: headphone, to: [75.6, 31.5, 18.6], from: [58, 48], pose: [220, 0, 1.4], time: [0.85, 1.7], depth: 4 },
  { img: keyboard, to: [54.5, 76.8, 41.8], from: [66, 46], pose: [38, 0, 1.6], time: [1.05, 1.4], depth: 8 },
  { img: mouse, to: [82.4, 69.2, 13], from: [54, 10], pose: [-150, 0, 1.8], time: [1.3, 1.3], depth: 6 },
  // Khung trích dẫn: tiến ra từ phía người xem rồi dừng lại
  { img: quote1, to: [4, 58.6, 29.8], from: [-34, 30], pose: [-8, 70, 2.1], time: [1.6, 1.2], depth: 10 },
  { img: quote2, to: [72.4, 50.4, 24.8], from: [36, 4], pose: [8, -70, 1.9], time: [1.75, 1.2], depth: 9 },
];

/** Thời gian nhân vật bay lên vào chỗ (giây) */
const ME_DUR = 1.8;

/** Bàn làm việc tự lắp ráp: nhân vật bay từ dưới lên trước, vào chỗ rồi đồ vật mới bay vào quanh. */
export function DeskScene() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const follow = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      ref.current?.style.setProperty("--px", String(e.clientX / innerWidth - 0.5));
      ref.current?.style.setProperty("--py", String(e.clientY / innerHeight - 0.5));
    };
    addEventListener("pointermove", follow, { passive: true });
    return () => removeEventListener("pointermove", follow);
  }, []);

  const place = (it: Item, i: number) => {
    const [x, y, w] = it.to;
    const style = {
      left: `${x}%`,
      top: `${y}%`,
      width: `${w}%`,
      "--fx": `${it.from[0]}vw`,
      "--fy": `${it.from[1]}vh`,
      "--rz": `${it.pose[0]}deg`,
      "--ry": `${it.pose[1]}deg`,
      "--s": it.pose[2],
      "--at": `${(ME_DUR + it.time[0]).toFixed(2)}s`,
      "--dur": `${it.time[1]}s`,
      "--depth": it.depth,
      "--bob": `${5 + (i % 4) * 0.8}s`,
    } as CSSProperties;
    return (
      <div key={it.img.src} className={s.item} style={style}>
        <div className={s.x}>
          <div className={s.y}>
            <Image className={s.img} src={it.img} alt="" sizes={`(orientation: landscape) ${Math.ceil(w * 0.8)}vh, ${Math.ceil(w)}vw`} loading="eager" />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={`stage ${s.stage}`} ref={ref} style={{ "--me": `${ME_DUR}s` } as CSSProperties}>
      {items.filter((it) => it.depth < 0).map(place)}
      <Image className={s.me} src={me} alt="Dat sitting in a desk chair, facing the camera" sizes="(orientation: landscape) 67vh, 84vw" preload />
      {items.filter((it) => it.depth > 0).map(place)}
    </div>
  );
}
