import type { ImportBookChapters } from "./types";
import * as moneyAtTheGate from "./money-at-the-gate";

/**
 * Books whose chapters are ready to import, one entry per converted manuscript.
 * DKSE volumes: { volume: <n>, … }. Other books: { book: "<bookstore slug>", … }.
 */
export const bookChapters: ImportBookChapters[] = [{ volume: moneyAtTheGate.volume, title: "Money at the Gate", chapters: moneyAtTheGate.chapters }];
