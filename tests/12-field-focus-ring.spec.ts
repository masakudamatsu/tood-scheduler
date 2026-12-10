import { expect, test, type Locator } from "@playwright/test";
import { newTaskPopup } from "./helpers";

// iOS Safari draws its own focus ring (outline-style: auto) on only some sides
// of a text field (#97). So text fields draw a plain solid ring of our own.
async function ring(el: Locator) {
  return el.evaluate((e) => {
    const s = getComputedStyle(e);
    return { style: s.outlineStyle, width: s.outlineWidth };
  });
}

test("fields you type in, in the new task popup, show a solid ring on all four sides when focused", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add a task" }).click();
  const popup = newTaskPopup(page);

  for (const field of [popup.getByLabel("Hours"), popup.getByLabel("Note")]) {
    await field.click();
    await expect(field).toBeFocused();
    expect(await ring(field)).toEqual({ style: "solid", width: "2px" });
  }

  // The ring stays while the user types.
  const hours = popup.getByLabel("Hours");
  await hours.fill("1.5");
  expect(await ring(hours)).toEqual({ style: "solid", width: "2px" });
});

test("the daily limit field shows a solid ring when focused", async ({ page }) => {
  await page.goto("/");
  const field = page.getByLabel("Maximum hours per day");
  await field.click();
  await expect(field).toBeFocused();
  expect(await ring(field)).toEqual({ style: "solid", width: "2px" });
});
