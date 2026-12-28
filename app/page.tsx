import Image from "next/image";
import type { CSSProperties } from "react";
import { AddressBar } from "./address-bar";
import { DeskScene } from "./desk-scene";
import { GlassDrops } from "./glass-drops";
import { DOMAIN, products, productUrl, type Product } from "./products";

const GITHUB = "https://github.com/realthdat";
const LINKEDIN = "https://www.linkedin.com/in/realthdat/";

const formatDate = (d: string, day?: "numeric") =>
  new Date(d).toLocaleDateString("en-US", { month: "long", day, year: "numeric", timeZone: "UTC" });

// Ba ứng dụng đầu có thẻ kèm ảnh, các ứng dụng sau xuống danh sách gọn.
const cards = products.slice(0, 3);
const older = products.slice(3);
const latestDate = products.map((p) => p.date).sort().at(-1);

/** Thẻ ứng dụng; thẻ rộng chiếm cả hàng, dành cho ứng dụng đứng đầu. */
function AppCard({ app: p, latest, wide }: { app: Product; latest: boolean; wide: boolean }) {
  return (
    <li className={wide ? "app app-wide" : "app"}>
      <h3 style={{ "--len": p.slug.length } as CSSProperties}>
        <a href={productUrl(p.slug)}>
          {p.slug}
          <span>.{DOMAIN}</span>
        </a>
      </h3>
      <div className="app-text">
        <p className="app-name">{p.name}</p>
        <p>{p.description}</p>
        <p className="app-date">
          {latest ? "Latest release, " : "Released "}
          <time dateTime={p.date}>{formatDate(p.date, "numeric")}</time>
        </p>
      </div>
      <div className="window">
        <Image
          src={`/products/${p.slug}.png`}
          alt={`Screenshot of ${p.name}`}
          width={1920}
          height={1200}
          sizes={`(min-width: 900px) ${wide ? 60 : 45}vw, 100vw`}
        />
      </div>
    </li>
  );
}

export default function Home() {
  return (
    <>
      <header className="hero">
        <nav aria-label="Main">
          <a href="#apps">Apps</a>
          <a href="#about">About</a>
          <a href={GITHUB}>GitHub</a>
        </nav>
        <h1 className="wordmark">DATDEV</h1>
        <p className="lead">Small web apps that do one job well. Pick an address and go.</p>
        <GlassDrops />
        <DeskScene />
      </header>

      <AddressBar products={products} />

      <main>
        <section id="apps" aria-labelledby="apps-title">
          <h2 id="apps-title">Every app gets its own address.</h2>
          <ul className="apps">
            {cards.map((p, i) => (
              <AppCard key={p.slug} app={p} latest={p.date === latestDate} wide={i === 0 || cards.length === 2} />
            ))}
          </ul>
          {older.length > 0 && (
            <ul className="older" aria-label="More apps">
              {older.map((p) => (
                <li key={p.slug}>
                  <a href={productUrl(p.slug)}>
                    <strong>
                      {p.slug}
                      <span>.{DOMAIN}</span>
                    </strong>
                    <span>{p.name}</span>
                    <time dateTime={p.date}>{formatDate(p.date)}</time>
                  </a>
                </li>
              ))}
            </ul>
          )}
          <p className="next">
            The next app will show up here.{" "}
            <a href={GITHUB}>Follow along on GitHub</a>
          </p>
        </section>

        <section id="about" className="about" aria-labelledby="about-title">
          <h2 id="about-title">I’m Dat, a software developer. When something small gets in my way, I build a tool for it and put it here.</h2>
          <p>
            Found a bug or have an idea for the next one? Message me on <a href={LINKEDIN}>LinkedIn</a> or open an issue
            on <a href={GITHUB}>GitHub</a>.
          </p>
        </section>
      </main>

      <footer>
        <p className="foot-mark">DATDEV</p>
        <p>{DOMAIN}</p>
      </footer>
    </>
  );
}
