export async function fillCode(page, code) {
  const editor = page.getByRole("textbox", { name: "Your code" });
  await editor.click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText(code);
}

export async function runSolution(page) {
  const raw = await page.locator("[data-code-solution]").evaluate(node => node.textContent);
  const code = raw.split(/\n(?=assert |console\.assert\()/)[0].trimEnd();
  await fillCode(page, `${code}\n`);
}
