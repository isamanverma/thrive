import fs from "node:fs";
import path from "node:path";

import manifest from "../src/app/manifest";

const publicDir = path.join(process.cwd(), "public");

function pngSize(publicPath: string) {
  const buffer = fs.readFileSync(path.join(publicDir, publicPath));
  expect(buffer.subarray(0, 8)).toEqual(
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  );
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

describe("brand metadata assets", () => {
  it("publishes an installable manifest with any + maskable icons", () => {
    const appManifest = manifest();
    expect(appManifest.name).toContain("Thrive");
    expect(appManifest.short_name).toBe("Thrive");
    expect(appManifest.start_url).toBe("/dashboard");
    expect(appManifest.display).toBe("standalone");
    expect(appManifest.theme_color).toMatch(/^#[0-9a-f]{6}$/i);
    expect(appManifest.background_color).toMatch(/^#[0-9a-f]{6}$/i);

    const icons = appManifest.icons ?? [];
    expect(icons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          src: "/icons/icon-192.png",
          sizes: "192x192",
          type: "image/png",
          purpose: "any",
        }),
        expect.objectContaining({
          src: "/icons/icon-512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "any",
        }),
        expect.objectContaining({
          src: "/icons/icon-maskable-512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "maskable",
        }),
      ]),
    );

    for (const icon of icons) {
      expect(fs.existsSync(path.join(publicDir, icon.src))).toBe(true);
    }
  });

  it("ships the social card, apple touch icon and PWA icons at declared sizes", () => {
    expect(pngSize("og-image.png")).toEqual({ width: 1200, height: 630 });
    expect(pngSize("apple-touch-icon.png")).toEqual({
      width: 180,
      height: 180,
    });
    expect(pngSize("icons/icon-192.png")).toEqual({ width: 192, height: 192 });
    expect(pngSize("icons/icon-512.png")).toEqual({ width: 512, height: 512 });
    expect(pngSize("icons/icon-maskable-512.png")).toEqual({
      width: 512,
      height: 512,
    });
  });

  it("ships a multi-size favicon for browser tabs and shortcuts", () => {
    const ico = fs.readFileSync(path.join(publicDir, "favicon.ico"));
    expect(ico.subarray(0, 4)).toEqual(Buffer.from([0x00, 0x00, 0x01, 0x00]));
    expect(ico.readUInt16LE(4)).toBeGreaterThanOrEqual(3);
  });
});
