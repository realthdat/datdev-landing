export type Product = {
  /** Phần đứng trước .datdev.tech, cũng là tên file ảnh trong public/products/<slug>.png (tỉ lệ 16:10) */
  slug: string;
  name: string;
  description: string;
  /** Ngày ra mắt, YYYY-MM-DD */
  date: string;
};

export const DOMAIN = "datdev.tech";

// Thêm sản phẩm mới: thêm một mục ở đây và một ảnh chụp màn hình. Thứ tự ở đây là thứ tự trên trang.
export const products: Product[] = [
  {
    slug: "pro5",
    name: "My portfolio",
    description: "My projects, certificates and tech stack in one place, plus a form to get in touch.",
    date: "2026-12-08",
  },
  {
    slug: "qr",
    name: "Share anything with a QR code",
    description:
      "Turn a link, a note, your Wi-Fi or a contact card into a code the person next to you can scan. Everything stays in your browser.",
    date: "2026-12-16",
  },
  {
    slug: "lucky-draw",
    name: "Pick a lucky envelope",
    description:
      "A Vietnamese Lunar New Year tradition in 3D. Pick a red envelope from the blossom tree and see what luck it holds.",
    date: "2027-01-01",
  },
];

export const productUrl = (slug: string) => `https://${slug}.${DOMAIN}`;
