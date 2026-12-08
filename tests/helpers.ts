import { expect, type Locator, type Page } from "@playwright/test";

/** Today's date as "YYYY-MM-DD", in the browser's own time zone. */
export async function today(page: Page): Promise<string> {
  return page.evaluate(() => {
    const d = new Date();
    const p = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  });
}

export async function addDays(page: Page, key: string, days: number): Promise<string> {
  return page.evaluate(
    ([k, n]) => {
      const [y, m, d] = (k as string).split("-").map(Number);
      const date = new Date(y, m - 1, d + (n as number));
      const p = (x: number) => String(x).padStart(2, "0");
      return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
    },
    [key, days]
  );
}

export async function addTask(
  page: Page,
  title: string,
  opts: { date?: string; hours?: number; note?: string } = {}
) {
  await page.getByRole("button", { name: "Add a task" }).click();
  const popup = newTaskPopup(page);
  await popup.getByLabel("Title").fill(title);
  if (opts.date) await popup.getByLabel("Date").fill(opts.date);
  if (opts.hours !== undefined) await popup.getByLabel("Hours").fill(String(opts.hours));
  if (opts.note !== undefined) await popup.getByLabel("Note").fill(opts.note);
  await popup.getByRole("button", { name: "Save" }).click();
  await expect(popup).toBeHidden();
  await expect(card(page, title)).toBeVisible();
}

export function newTaskPopup(page: Page) {
  return page.getByRole("dialog", { name: "New task" });
}

export function day(page: Page, key: string) {
  return page.getByTestId(`day-${key}`);
}

export function card(page: Page, title: string) {
  return page.locator(`[data-testid="task-card"][data-test-task-title="${title}"]`);
}

/** Titles of the cards in a day, top to bottom. */
export async function titlesIn(page: Page, key: string): Promise<string[]> {
  return day(page, key)
    .getByTestId("task-card")
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-test-task-title") ?? ""));
}

/** The copy of the card that follows the pointer while dragging. */
export function dragPreview(page: Page) {
  return page.getByTestId("drag-preview");
}

/**
 * Drag a card with the mouse and drop it on a point inside `target`.
 * `at` picks where in the target: "top", "center" (default) or "bottom".
 *
 * Before letting go, it waits until the app has caught up with the pointer.
 * Otherwise, on a slow machine, the card drops on something the pointer
 * passed on the way. Why: docs/adrs/0042-drag-preview-shows-drop-target.md
 */
export async function dragCard(
  page: Page,
  title: string,
  target: Locator,
  at: "top" | "center" | "bottom" = "center"
) {
  const from = (await card(page, title).boundingBox())!;
  const to = (await target.boundingBox())!;
  const start = { x: from.x + 10, y: from.y + from.height / 2 };
  const end = {
    x: to.x + 20,
    y: { top: to.y + 4, center: to.y + to.height / 2, bottom: to.y + to.height - 4 }[at],
  };
  const allowed = await dropTargetsOf(target);

  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  // Move in small steps so the drag library sees a real drag.
  await page.mouse.move(start.x, start.y + 10, { steps: 5 });
  await page.mouse.move(end.x, end.y, { steps: 15 });

  // 1. The preview has reached the pointer, so the app has seen the last move.
  const preview = dragPreview(page);
  await expect
    .poll(async () => {
      const box = await preview.boundingBox();
      return box && Math.hypot(box.x - (from.x + end.x - start.x), box.y - (from.y + end.y - start.y));
    })
    .toBeLessThan(2);
  // 2. The drop target is the one we aim at, not one passed on the way.
  await expect
    .poll(async () => allowed.includes((await preview.getAttribute("data-test-drop-target")) ?? "none"))
    .toBe(true);
  await page.mouse.up();
}

/**
 * The drop targets that count as "dropped on `target`": the card itself, or,
 * for any other part of a day, that day or one of its cards (the nearest one,
 * see docs/adrs/0041-drop-in-the-nearest-spot.md).
 */
async function dropTargetsOf(target: Locator): Promise<string[]> {
  return target.evaluate((el) => {
    const cardEl = el.closest('[data-testid="task-card"]');
    const id = (c: Element) => c.getAttribute("data-test-task-id") ?? "no id";
    if (cardEl) return [id(cardEl)];
    const section = el.closest('section[data-testid^="day-"]')!;
    const cards = [...section.querySelectorAll('[data-testid="task-card"]')];
    return [
      `day:${section.getAttribute("data-testid")!.slice(4)}`,
      ...cards.map(id),
    ];
  });
}
