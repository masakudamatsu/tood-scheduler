import { expect, test, type Locator, type Page } from "@playwright/test";
import { addTask, card, newTaskPopup } from "./helpers";

function details(page: Page) {
  return page.getByRole("dialog", { name: "Task details" });
}

/** Tap outside a popup, above it: on a phone, the popup is a sheet that fills the lower half. */
async function tapAbove(page: Page, popup: Locator) {
  const top = (await popup.boundingBox())!.y;
  await page.mouse.click(10, top / 2);
}

/** The popup stays open and asks, with Keep editing focused. */
async function expectAsked(popup: Locator) {
  await expect(popup).toBeVisible();
  await expect(popup.getByText("Discard your changes?")).toBeVisible();
  await expect(popup.getByRole("button", { name: "Keep editing" })).toBeFocused();
  await expect(popup.getByRole("button", { name: "Discard" })).toBeVisible();
}

/** Keep editing hides the question, and the popup is still open. */
async function keepEditing(popup: Locator) {
  await popup.getByRole("button", { name: "Keep editing" }).click();
  await expect(popup.getByText("Discard your changes?")).toBeHidden();
  await expect(popup.getByRole("button", { name: "Discard" })).toHaveCount(0);
  await expect(popup.getByRole("button", { name: "Cancel" })).toBeVisible();
}

test("with nothing typed, the new task popup closes straight away", async ({ page }) => {
  await page.goto("/");
  const plus = page.getByRole("button", { name: "Add a task" });

  await plus.click();
  await page.keyboard.press("Escape");
  await expect(newTaskPopup(page)).toBeHidden();

  await plus.click();
  await tapAbove(page, newTaskPopup(page));
  await expect(newTaskPopup(page)).toBeHidden();

  await plus.click();
  await newTaskPopup(page).getByRole("button", { name: "Cancel" }).click();
  await expect(newTaskPopup(page)).toBeHidden();
});

test("with something typed, the new task popup asks before throwing it away", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add a task" }).click();
  const popup = newTaskPopup(page);
  await popup.getByLabel("Title").fill("Buy milk");

  await page.keyboard.press("Escape");
  await expectAsked(popup);
  await keepEditing(popup);
  await expect(popup.getByLabel("Title")).toHaveValue("Buy milk");

  await tapAbove(page, popup);
  await expectAsked(popup);
  await keepEditing(popup);

  await popup.getByRole("button", { name: "Cancel" }).click();
  await expectAsked(popup);
  await popup.getByRole("button", { name: "Discard" }).click();
  await expect(popup).toBeHidden();
  await expect(card(page, "Buy milk")).toHaveCount(0);

  // The next new task starts empty again.
  await page.getByRole("button", { name: "Add a task" }).click();
  await expect(popup.getByLabel("Title")).toHaveValue("");
});

test("a second tap or key press at the same spot doesn't throw the changes away", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add a task" }).click();
  const popup = newTaskPopup(page);
  await popup.getByLabel("Note").fill("A long note");

  // Cancel twice at the same spot lands on Keep editing.
  const cancel = (await popup.getByRole("button", { name: "Cancel" }).boundingBox())!;
  await page.mouse.click(cancel.x + cancel.width / 2, cancel.y + cancel.height / 2);
  await page.mouse.click(cancel.x + cancel.width / 2, cancel.y + cancel.height / 2);
  await expect(popup).toBeVisible();
  await expect(popup.getByLabel("Note")).toHaveValue("A long note");

  // Tapping outside again and again keeps asking.
  await popup.getByLabel("Note").click();
  await tapAbove(page, popup);
  await tapAbove(page, popup);
  await tapAbove(page, popup);
  await expectAsked(popup);

  // So does pressing Escape again and again.
  await keepEditing(popup);
  await popup.getByLabel("Note").click();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await expectAsked(popup);
  await expect(popup.getByLabel("Note")).toHaveValue("A long note");
});

test("with nothing changed, task details close straight away", async ({ page }) => {
  await page.goto("/");
  await addTask(page, "Amazon pickup", { note: "Locker 3" });
  const opener = card(page, "Amazon pickup").getByRole("button");

  await opener.click();
  await page.keyboard.press("Escape");
  await expect(details(page)).toBeHidden();

  // Showing the note for editing isn't a change.
  await opener.click();
  await details(page).getByRole("button", { name: "Edit note" }).click();
  await tapAbove(page, details(page));
  await expect(details(page)).toBeHidden();

  await opener.click();
  await details(page).getByRole("button", { name: "Cancel" }).click();
  await expect(details(page)).toBeHidden();
});

test("with changes, task details ask before throwing them away", async ({ page }) => {
  await page.goto("/");
  await addTask(page, "Amazon pickup", { hours: 1 });
  await card(page, "Amazon pickup").getByRole("button").click();
  const popup = details(page);
  await popup.getByLabel("Title").fill("Post office");
  await popup.getByLabel("Hours").fill("2");

  await page.keyboard.press("Escape");
  await expectAsked(popup);
  await keepEditing(popup);

  await tapAbove(page, popup);
  await expectAsked(popup);
  await keepEditing(popup);

  await popup.getByRole("button", { name: "Cancel" }).click();
  await expectAsked(popup);
  await popup.getByRole("button", { name: "Discard" }).click();
  await expect(popup).toBeHidden();
  await expect(card(page, "Amazon pickup")).toBeVisible();
  await expect(card(page, "Post office")).toHaveCount(0);

  // Opened again, it shows the saved task, not the thrown-away changes.
  await card(page, "Amazon pickup").getByRole("button").click();
  await expect(popup.getByLabel("Title")).toHaveValue("Amazon pickup");
  await expect(popup.getByLabel("Hours")).toHaveValue("1");
});

test("Save still saves while the question shows", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add a task" }).click();
  const popup = newTaskPopup(page);
  await popup.getByLabel("Title").fill("Buy milk");
  await page.keyboard.press("Escape");
  await expectAsked(popup);
  await popup.getByRole("button", { name: "Save" }).click();
  await expect(popup).toBeHidden();
  await expect(card(page, "Buy milk")).toBeVisible();
});

test("a tap outside asks first in browsers without closedby, like Safari", async ({ page }) => {
  // Make Chromium act like Safari: no closedBy property, and no closedby
  // attribute on a dialog when it opens.
  await page.addInitScript(() => {
    delete (HTMLDialogElement.prototype as { closedBy?: string }).closedBy;
    const showModal = HTMLDialogElement.prototype.showModal;
    HTMLDialogElement.prototype.showModal = function () {
      this.removeAttribute("closedby");
      showModal.call(this);
    };
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Add a task" }).click();
  const popup = newTaskPopup(page);
  await popup.getByLabel("Title").fill("Buy milk");

  await tapAbove(page, popup);
  await expectAsked(popup);
  await popup.getByRole("button", { name: "Discard" }).click();
  await expect(popup).toBeHidden();
});
