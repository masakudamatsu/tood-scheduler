import { expect, test } from "@playwright/test";
import { addDays, addTask, day, dragCard, today } from "./helpers";

test("dragging a card to another day changes its date", async ({ page }) => {
  await page.goto("/");
  const t0 = await today(page);
  const t1 = await addDays(page, t0, 1);

  await addTask(page, "Move me", { date: t0, hours: 2 });

  await dragCard(page, "Move me", day(page, t1));

  await expect(day(page, t1).getByText("Move me")).toBeVisible();
  await expect(day(page, t0).getByText("Move me")).toHaveCount(0);

  await page.reload();
  await expect(day(page, t1).getByText("Move me")).toBeVisible();
});
