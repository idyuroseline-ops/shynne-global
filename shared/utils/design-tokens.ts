import fs from "fs";
import path from "path";

export interface ColorToken {
  name: string;
  hex: string;
  usage: string;
}

export interface SemanticToken {
  token: string;
  value: string;
  hex: string;
  usage: string;
}

export interface TypographyToken {
  name: string;
  size: string;
  weight: string;
  lineHeight: string;
  sample: string;
  font: string;
  note: string;
  className: string;
}

export interface SpacingToken {
  name: string;
  value: string;
  usage: string;
}

export function parseColorTokens(cssContent: string) {
  const colors: Record<string, ColorToken[]> = {};
  let currentCategory = "Other";

  const lines = cssContent.split("\n");
  lines.forEach((line) => {
    const varMatch = line.match(
      /--color-([a-z0-9-]+):\s*([^;]+);(?:\s*\/\*\s*usage:\s*(.+)\s*\*\/)?/,
    );
    if (varMatch) {
      const name = varMatch[1]
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
      const hex = varMatch[2].trim();
      const usage = varMatch[3]?.trim() || "";

      if (currentCategory === "legacy") return;

      if (!colors[currentCategory]) {
        colors[currentCategory] = [];
      }
      colors[currentCategory].push({
        name,
        hex,
        usage,
      });
      return;
    }

    const categoryMatch = line.match(/^\s*\/\*\s+([^*/]+?)\s+\*\/\s*$/);
    if (categoryMatch) {
      currentCategory = categoryMatch[1].trim().toLowerCase().replace(" ", "");
      if (currentCategory === "neutral") currentCategory = "neutral";
      if (currentCategory === "skyblue") currentCategory = "skyBlue";
      if (currentCategory === "oceanblue") currentCategory = "oceanBlue";
      return;
    }
  });

  return colors;
}

export function parseSemanticTokens(cssContent: string) {
  const categories: Record<string, SemanticToken[]> = {};
  let currentCategory = "other";

  const lines = cssContent.split("\n");
  lines.forEach((line) => {
    const varMatch = line.match(
      /--color-([a-z0-9-]+):\s*([^;]+);(?:\s*\/\*\s*usage:\s*(.+)\s*\*\/)?/,
    );
    if (varMatch) {
      const token = `color-${varMatch[1]}`;
      const value = varMatch[2].trim();
      const usage = varMatch[3]?.trim() || "";

      if (!categories[currentCategory]) {
        categories[currentCategory] = [];
      }
      categories[currentCategory].push({
        token,
        value,
        hex: value, // In page context we will resolve this if needed
        usage,
      });
      return;
    }

    const categoryMatch = line.match(/^\s*\/\*\s+([^*/]+?)\s+\*\/\s*$/);
    if (categoryMatch) {
      currentCategory = categoryMatch[1].trim().toLowerCase();
      return;
    }
  });

  return categories;
}

export function parseTypographyTokens(cssContent: string) {
  const typography: TypographyToken[] = [];
  const classRegex = /\.text-([a-z0-9-]+)\s*\{([^}]+)\}/g;
  let match;

  while ((match = classRegex.exec(cssContent)) !== null) {
    const className = `text-${match[1]}`;
    const properties = match[2];
    const size = properties.match(/font-size:\s*([^;]+);/)?.[1] || "";
    if (!size) continue;

    const name = match[1]
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

    const weight = properties.match(/font-weight:\s*([^;]+);/)?.[1] || "";
    const lineHeight = properties.match(/line-height:\s*([^;]+);/)?.[1] || "";
    const fontVar =
      properties.match(/font-family:\s*var\(--([^)]+)\);/)?.[1] || "";

    const isHeadingSize = ["4xl", "5xl", "6xl", "7xl"].includes(match[1]);
    const isMonoSize = ["2xs", "xs"].includes(match[1]);

    const font = isHeadingSize
      ? "Noto Serif Georgian"
      : isMonoSize
        ? "Geist Mono / Geist"
        : "Geist";

    const note = isHeadingSize
      ? "Headings — Noto Serif Georgian"
      : isMonoSize
        ? "Captions & Technical Labels"
        : "Body Copy & Interface UI";

    const sample = isHeadingSize
      ? "Skin health rooted in intelligence."
      : isMonoSize
        ? "BIOMETRIC SCAN // EPIDERMAL HYDRATION 94%"
        : "Formulated with intentional actives to nurture barrier resilience.";

    typography.push({
      name: `Text ${name}`,
      size,
      weight: weight || "400",
      lineHeight: lineHeight || "1.5",
      sample,
      font,
      note,
      className,
    });
  }

  return typography;
}

export function parseSpacingTokens(cssContent: string) {
  const spacing: SpacingToken[] = [];
  const lines = cssContent.split("\n");
  lines.forEach((line) => {
    const varMatch = line.match(
      /--space-([a-z0-9-]+):\s*([^;]+);(?:\s*\/\*\s*usage:\s*(.+)\s*\*\/)?/,
    );
    if (varMatch) {
      const name = `Space ${varMatch[1]}`;
      const value = varMatch[2].trim();
      const usage = varMatch[3]?.trim() || "";

      if (spacing.some((s) => s.name === name)) return;

      spacing.push({
        name,
        value,
        usage,
      });
    }
  });
  return spacing;
}
