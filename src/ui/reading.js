/** How long words stay up: long enough to read twice without hurrying. */
export const readingTime = (line, least = 0) => Math.max(least, 1.1 + String(line || "").trim().split(/\s+/).filter(Boolean).length * 0.5);
