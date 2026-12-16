import { chromium } from "playwright";

export async function getBrilliants(username) {
  const browser = await chromium.launch({
    headless: true,
  });

  try {
    const page = await browser.newPage();

    const url = `https://www.chess.com/member/${encodeURIComponent(username)}/stats?time=0`;

    const response = await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: 45000,
    });

    if (!response || response.status() === 404) {
      return {
        username,
        success: false,
        message: "Chess.com profile not found.",
      };
    }

    await page.waitForTimeout(3000);
    console.log(await page.locator("body").innerText());

    console.log(
      "Rating elements:",
      await page.locator(".all-stats-item-adv-rating").count(),
    );

    const brilliantCount = await page.evaluate(() => {
      const labels = [...document.querySelectorAll("*")].filter(
        (el) =>
          el.children.length === 0 &&
          el.textContent.trim() === "Brilliant Moves",
      );

      for (const label of labels) {
        let parent = label.parentElement;

        for (let i = 0; i < 8 && parent; i++) {
          const ratings = parent.querySelectorAll(
            ".cc-text-medium-bold.all-stats-item-adv-rating",
          );

          if (ratings.length === 1) {
            const text = ratings[0].textContent.trim();

            if (/^[\d,]+$/.test(text)) {
              return Number(text.replace(/,/g, ""));
            }
          }

          parent = parent.parentElement;
        }
      }

      return null;
    });

    if (brilliantCount === null) {
      return {
        username,
        success: false,
        message: "Brilliant stats unavailable. Diamond membership required.",
      };
    }

    return {
      username,
      success: true,
      brilliants: brilliantCount,
    };
  } finally {
    await browser.close();
  }
}
