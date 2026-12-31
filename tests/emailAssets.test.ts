import fs from "node:fs";
import path from "node:path";

import {
  renderMealReminderEmail,
  renderWeeklyRecapEmail,
  renderWeighInNudgeEmail,
  renderWelcomeEmail,
} from "../src/lib/emailTemplates";

const originalEnv = { ...process.env };
const APP_URL = "https://thrive.example";
const publicDir = path.join(process.cwd(), "public");
const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);
const EXPECTED_MASCOT_FILES = [
  "cooking.png",
  "juggling-vegetables.png",
  "looking-at-fridge.png",
  "loving-avocado.png",
  "meditating.png",
  "relaxing-coffee.png",
  "running-happy.png",
  "saying-hello.png",
  "scanning-phone.png",
  "showing-plan.png",
  "thinking.png",
  "thumbs-up.png",
].sort();
const MAX_EMAIL_PNG_BYTES = 100_000;

const recap = {
  weekStart: "2026-12-21",
  weekEnd: "2026-12-27",
  mealsCompleted: 12,
  daysLogged: 6,
  avgCalories: 1850,
  calorieTarget: 2100,
  workoutsCompleted: 3,
  weightChange: -0.8,
  streakDays: 5,
};

function renderedEmails(): string[] {
  return [
    renderWelcomeEmail({ name: "Sam" }).html,
    renderWeeklyRecapEmail({ ...recap, name: "Sam" }).html,
    renderMealReminderEmail({
      name: "Sam",
      dateKey: "2026-12-27",
      plannedMeal: { title: "Dal bowl", calories: 520, slotLabel: "Dinner" },
    }).html,
    renderMealReminderEmail({
      name: "Sam",
      dateKey: "2026-12-27",
      plannedMeal: null,
    }).html,
    renderWeighInNudgeEmail({
      name: "Sam",
      lastWeighInDate: "2026-12-10",
    }).html,
  ];
}

interface ImgTag {
  src: string;
  width: number;
  height: number;
}

function imgTags(html: string): ImgTag[] {
  const tags = html.match(/<img\b[^>]*>/g) ?? [];
  return tags.map((tag) => ({
    src: /\bsrc="([^"]+)"/.exec(tag)?.[1] ?? "",
    width: Number(/\bwidth="(\d+)"/.exec(tag)?.[1] ?? 0),
    height: Number(/\bheight="(\d+)"/.exec(tag)?.[1] ?? 0),
  }));
}

function readPng(relativePublicPath: string): {
  width: number;
  height: number;
  size: number;
  colorType: number;
} {
  const filePath = path.join(publicDir, relativePublicPath);
  expect(fs.existsSync(filePath)).toBe(true);
  const buffer = fs.readFileSync(filePath);
  expect(buffer.subarray(0, 8)).toEqual(PNG_SIGNATURE);
  expect(buffer.subarray(12, 16).toString("ascii")).toBe("IHDR");
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
    size: buffer.length,
    colorType: buffer[25],
  };
}

function listPngs(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return listPngs(full);
    return entry.isFile() && entry.name.endsWith(".png") ? [full] : [];
  });
}

function toPublicRelative(src: string): string {
  return src.slice(APP_URL.length + 1);
}

beforeEach(() => {
  process.env = { ...originalEnv, NEXT_PUBLIC_APP_URL: APP_URL };
});

afterAll(() => {
  process.env = originalEnv;
});

describe("email image assets", () => {
  it("references only existing, valid, email-sized PNGs under /email/", () => {
    const images = renderedEmails().flatMap(imgTags);
    expect(images.length).toBeGreaterThan(0);

    for (const image of images) {
      expect(image.width).toBeGreaterThan(0);
      expect(image.height).toBeGreaterThan(0);
      expect(image.src.startsWith(`${APP_URL}/email/`)).toBe(true);
      const relativePath = toPublicRelative(image.src);
      expect(relativePath).toMatch(/^email\/.+\.png$/);

      const png = readPng(relativePath);
      const longestSide = Math.max(png.width, png.height);
      expect(longestSide).toBeGreaterThanOrEqual(32);
      expect(longestSide).toBeLessThanOrEqual(220);
      expect(png.size).toBeGreaterThan(2_000);
      expect(png.size).toBeLessThan(10_000);

      // Rendered height must follow the real PNG aspect ratio (MASCOTS metadata in sync).
      expect(image.height).toBe(
        Math.round((image.width * png.height) / png.width),
      );

      if (relativePath.includes("/mascots/")) {
        // Palette PNG8, <=220px keeps each mascot pose around 5-8KB.
        expect(longestSide).toBeGreaterThanOrEqual(100);
        expect(png.colorType).toBe(3);
        expect(png.size).toBeLessThanOrEqual(9_000);
      }
    }
  });

  it("uses all 12 expected mascot poses, at least two per email", () => {
    const perEmail = renderedEmails().map((html) =>
      imgTags(html)
        .map((image) => toPublicRelative(image.src))
        .filter((relativePath) => relativePath.startsWith("email/mascots/")),
    );
    for (const poses of perEmail) {
      expect(poses.length).toBeGreaterThanOrEqual(2);
    }
    const referencedPoseFiles = [
      ...new Set(
        perEmail.flat().map((relativePath) => path.basename(relativePath)),
      ),
    ].sort();
    expect(referencedPoseFiles).toEqual(EXPECTED_MASCOT_FILES);
  });

  it("publishes no unreferenced email PNGs and stays under the 100KB budget", () => {
    const onDisk = listPngs(path.join(publicDir, "email"))
      .map((file) => path.relative(publicDir, file).split(path.sep).join("/"))
      .sort();
    const totalBytes = onDisk.reduce(
      (sum, relativePath) =>
        sum + fs.statSync(path.join(publicDir, relativePath)).size,
      0,
    );
    const referenced = [
      ...new Set(
        renderedEmails()
          .flatMap(imgTags)
          .map((image) => toPublicRelative(image.src)),
      ),
    ].sort();

    expect(onDisk).toEqual(referenced);
    expect(onDisk).toContain("email/logo.png");
    expect(onDisk).not.toContain("email/mascot.png");
    expect(totalBytes).toBeLessThanOrEqual(MAX_EMAIL_PNG_BYTES);
  });
});
