import { expect, test } from "@playwright/test";
import { addDays, addTask, card, day, dragCard, dragPreview, titlesIn, today } from "./helpers";

test("dragging a card up within a day reorders it, and the order survives a reload", async ({ page }) => {
  await page.goto("/");
  const t0 = await today(page);
  await addTask(page, "First", { date: t0 });
  await addTask(page, "Second", { date: t0 });
  await addTask(page, "Third", { date: t0 });
  expect(await titlesIn(page, t0)).toEqual(["First", "Second", "Third"]);

  await dragCard(page, "Third", card(page, "First"));
  await expect.poll(() => titlesIn(page, t0)).toEqual(["Third", "First", "Second"]);

  await page.reload();
  await expect.poll(() => titlesIn(page, t0)).toEqual(["Third", "First", "Second"]);
});

test("dragging a card down within a day reorders it", async ({ page }) => {
  await page.goto("/");
  const t0 = await today(page);
  await addTask(page, "First", { date: t0 });
  await addTask(page, "Second", { date: t0 });
  await addTask(page, "Third", { date: t0 });

  await dragCard(page, "First", card(page, "Third"));
  await expect.poll(() => titlesIn(page, t0)).toEqual(["Second", "Third", "First"]);
});

test("dropping a card onto a card in another day puts it at that spot", async ({ page }) => {
  await page.goto("/");
  const t0 = await today(page);
  const t1 = await addDays(page, t0, 1);
  await addTask(page, "Tomorrow A", { date: t1 });
  await addTask(page, "Tomorrow B", { date: t1 });
  await addTask(page, "Mover", { date: t0 });

  // Drop on the top edge of "Tomorrow A", so it lands above it.
  await dragCard(page, "Mover", card(page, "Tomorrow A"), "top");
  await expect.poll(() => titlesIn(page, t1)).toEqual(["Mover", "Tomorrow A", "Tomorrow B"]);
  expect(await titlesIn(page, t0)).toEqual([]);

  // A new task added to that day goes to the bottom.
  await addTask(page, "Tomorrow C", { date: t1 });
  await expect.poll(() => titlesIn(page, t1)).toEqual([
    "Mover",
    "Tomorrow A",
    "Tomorrow B",
    "Tomorrow C",
  ]);

  await page.reload();
  await expect.poll(() => titlesIn(page, t1)).toEqual([
    "Mover",
    "Tomorrow A",
    "Tomorrow B",
    "Tomorrow C",
  ]);
});

test("dropping a card on another day's date puts it at the top of that day", async ({ page }) => {
  await page.goto("/");
  const t0 = await today(page);
  const t1 = await addDays(page, t0, 1);
  await addTask(page, "Tomorrow A", { date: t1 });
  await addTask(page, "Tomorrow B", { date: t1 });
  await addTask(page, "Mover", { date: t0 });

  // The date is above every card, so the nearest spot is the top.
  await dragCard(page, "Mover", day(page, t1).getByRole("heading"));
  await expect.poll(() => titlesIn(page, t1)).toEqual(["Mover", "Tomorrow A", "Tomorrow B"]);
  expect(await titlesIn(page, t0)).toEqual([]);
});

// On a slow machine, the release can come before the app has caught up with
// the last move. dragCard waits for the drop target on the drag preview, so
// that target must be where the card drops, even when released at once.
test("a card drops on the drop target the drag preview shows, even when released at once", async ({
  page,
}) => {
  await page.goto("/");
  const t0 = await today(page);
  await addTask(page, "First", { date: t0 });
  await addTask(page, "Second", { date: t0 });
  await addTask(page, "Third", { date: t0 });

  // Drag "Third" up onto "Second" and wait there.
  const from = (await card(page, "Third").boundingBox())!;
  const second = (await card(page, "Second").boundingBox())!;
  await page.mouse.move(from.x + 10, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + 10, from.y + from.height / 2 - 10, { steps: 5 });
  await page.mouse.move(second.x + 20, second.y + second.height / 2, { steps: 5 });
  await expect(dragPreview(page)).toHaveAttribute(
    "data-test-drop-target",
    (await card(page, "Second").getAttribute("data-test-task-id"))!
  );

  // Move onto "First", and let go the moment the preview shows "First".
  const first = (await card(page, "First").boundingBox())!;
  const firstId = (await card(page, "First").getAttribute("data-test-task-id"))!;
  await page.evaluate(
    async ([x, y, id]) => {
      const fire = (type: string) =>
        document.dispatchEvent(
          new MouseEvent(type, { clientX: +x, clientY: +y, bubbles: true, buttons: 1 })
        );
      const target = () =>
        document.querySelector('[data-testid="drag-preview"]')?.getAttribute("data-test-drop-target");
      fire("mousemove");
      for (let i = 0; target() !== id; i++) {
        if (i > 500) throw new Error(`The drop target stayed at ${target()}`);
        await new Promise((r) => setTimeout(r, 0));
      }
      fire("mouseup");
    },
    [first.x + 20, first.y + first.height / 2, firstId]
  );

  await expect.poll(() => titlesIn(page, t0)).toEqual(["Third", "First", "Second"]);
});
