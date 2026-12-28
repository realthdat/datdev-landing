"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent } from "react";
import { DOMAIN, productUrl, type Product } from "./products";

/** Tạo bản đồ khúc xạ đúng cỡ thanh kính: giữa phẳng, mép bẻ cong hình phía sau. */
function lensMap(w: number, h: number) {
  const r = h / 2;
  const edge = h * 0.16;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
<defs><linearGradient id="x" x1="1" x2="0"><stop stop-color="#f00"/><stop offset="1" stop-color="#000"/></linearGradient>
<linearGradient id="y" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#000"/><stop offset="1" stop-color="#00f"/></linearGradient></defs>
<rect width="${w}" height="${h}"/>
<rect width="${w}" height="${h}" rx="${r}" fill="url(#x)"/>
<rect width="${w}" height="${h}" rx="${r}" fill="url(#y)" style="mix-blend-mode:screen"/>
<rect x="${edge}" y="${edge}" width="${w - edge * 2}" height="${h - edge * 2}" rx="${r - edge}" fill="#808080" style="filter:blur(${edge / 2}px)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const normalize = (s: string) =>
  s.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "").replace(`.${DOMAIN}`, "");

/** Thanh địa chỉ bằng kính: gõ hoặc chọn một ứng dụng để mở, luôn ghim ở đầu trang khi cuộn. */
export function AddressBar({ products }: { products: Product[] }) {
  const ref = useRef<HTMLFormElement>(null);
  const [size, setSize] = useState<[number, number]>();
  const [slug, setSlug] = useState(products[0]?.slug ?? "");
  const [error, setError] = useState("");
  const [choosing, setChoosing] = useState(false);
  const [typed, setTyped] = useState(false);
  const [active, setActive] = useState(-1);
  const [up, setUp] = useState(true);

  const q = normalize(slug);
  const options = typed ? products.filter((p) => p.slug.includes(q) || p.name.toLowerCase().includes(q)) : products;
  const showList = choosing && products.length > 1 && options.length > 0;

  useEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(() => setSize([el.offsetWidth, el.offsetHeight]));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Danh sách mở về phía còn nhiều chỗ: lên trên khi thanh ở đáy, xuống dưới khi thanh ghim ở đầu trang
  useEffect(() => {
    const place = () => setUp(ref.current!.getBoundingClientRect().top > innerHeight / 2);
    place();
    addEventListener("scroll", place, { passive: true });
    return () => removeEventListener("scroll", place);
  }, []);

  const go = (p: Product) => {
    window.location.href = productUrl(p.slug);
  };

  function submit(e: FormEvent) {
    e.preventDefault();
    const hit = (showList && options[active]) || products.find((p) => p.slug === q || p.name.toLowerCase() === q);
    if (hit) return go(hit);
    setChoosing(false);
    setError(q ? `Nothing lives at ${q}.${DOMAIN} yet` : "Type an app name to open it");
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape") {
      setChoosing(false);
      setActive(-1);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setChoosing(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      const n = options.length;
      if (n) setActive((i) => (i < 0 ? (step > 0 ? 0 : n - 1) : (i + step + n) % n));
    }
  }

  return (
    <div className="bar-wrap" data-up={up}>
      {size && (
        <svg className="lens" aria-hidden="true">
          <filter id="lens" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
            <feImage href={lensMap(...size)} x="0" y="0" width={size[0]} height={size[1]} result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={size[1] * 0.9} xChannelSelector="R" yChannelSelector="B" />
          </filter>
        </svg>
      )}
      <form ref={ref} className="bar" onSubmit={submit} noValidate>
        <label className="address" style={{ "--len": slug.length } as CSSProperties}>
          <span className="sr-only">App name</span>
          <input
            value={slug}
            size={Math.max(slug.length, 1)}
            onChange={(e) => {
              setSlug(e.target.value);
              setError("");
              setTyped(true);
              setActive(-1);
              setChoosing(true);
            }}
            onFocus={(e) => {
              e.target.select();
              setTyped(false);
              setChoosing(true);
            }}
            onClick={() => setChoosing(true)}
            onBlur={() => {
              setChoosing(false);
              setActive(-1);
            }}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-expanded={showList}
            aria-controls="app-options"
            aria-autocomplete="list"
            aria-activedescendant={showList && active >= 0 ? `option-${options[active].slug}` : undefined}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="go"
            aria-invalid={!!error}
            aria-describedby="bar-error"
          />
          <span className="suffix">.{DOMAIN}</span>
        </label>
        <button>Open</button>
      </form>
      <ul id="app-options" className="options" role="listbox" aria-label="Apps" hidden={!showList}>
        {options.map((p, i) => (
          <li
            key={p.slug}
            id={`option-${p.slug}`}
            role="option"
            aria-selected={i === active}
            ref={i === active ? (el) => el?.scrollIntoView({ block: "nearest" }) : undefined}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => go(p)}
          >
            <strong>{p.slug}</strong>
            <span>{p.name}</span>
          </li>
        ))}
      </ul>
      <p id="bar-error" className="bar-error" role="status">
        {error}
      </p>
    </div>
  );
}
