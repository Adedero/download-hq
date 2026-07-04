// import type { Page } from "puppeteer";
// import puppeteer from "puppeteer-extra";
// import StealthPlugin from "puppeteer-extra-plugin-stealth";
// import type { IDownloaderService, MediaInfo } from "./types";
// import fs from "node:fs";
// import path from "node:path";

// export default class BoyfriendTVDownloader implements IDownloaderService {
//   url: string;
//   constructor(url: string) {
//     this.url = url;
//   }

//   async getMediaInfo(): Promise<MediaInfo | null> {
//     const browser = await puppeteer.use(StealthPlugin()).launch({
//       headless: true,
//       args: [
//         "--no-sandbox",
//         "--disable-setuid-sandbox",
//         "--disable-dev-shm-usage",
//         "--disable-accelerated-2d-canvas",
//         "--disable-gpu"
//       ]
//     });
//     const page = await browser.newPage();
//     try {
//       const m3u8Promise = this.getM3U8Url(page);

//       await page.goto(this.url, {
//         waitUntil: "domcontentloaded",
//         timeout: 120_000 // 60 seconds
//       });

//       try {
//         await page.locator("#rtaAcceptButton > button").click();
//       } catch (error) {
//         // do nothing
//       }
//       // Get video title
//       let title: string = "Unknown title";
//       try {
//         await page.waitForSelector(".video-top-header > h1", {
//           timeout: 10_000
//         });
//         title = await page.$eval(".video-top-header > h1", (el) => {
//           const texts = el?.textContent?.split("\n") || [];
//           return (texts.find((t) => t.trim()) || "").trim();
//         });
//       } catch (err) {
//         // do nothing
//       }

//       // Get video thumbnail URL
//       let thumbnailUrl: string = "";
//       try {
//         await page.waitForSelector("img[alt=poster]", {
//           timeout: 10_000
//         });
//         thumbnailUrl = await page.$eval(
//           "img[alt=poster]",
//           (el) => (el as HTMLImageElement)?.src ?? ""
//         );
//       } catch (err) {
//         // do nothing
//       }

//       const m3u8Url = await m3u8Promise;

//       return {
//         title,
//         thumbnailUrl,
//         m3u8Url: m3u8Url ?? ""
//       };
//     } catch (error) {
//       try {
//         await page.screenshot({ path: "error-screenshot.png" });
//         const bodyHandle = await page.$("body");
//         const html = await page.evaluate((body) => body?.innerHTML, bodyHandle);
//         fs.writeFileSync(path.resolve("site.html"), html || "", {
//           encoding: "utf-8"
//         });
//       } catch (e) {
//         //
//       }
//       console.error(error);
//       return null;
//     } finally {
//       await browser.close();
//     }
//   }

//   async getM3U8Url(page: Page): Promise<string | null> {
//     return new Promise<string | null>((resolve) => {
//       let resolved = false;

//       const tryResolve = (value: string | null) => {
//         if (!resolved) {
//           resolved = true;
//           page.removeAllListeners("request");
//           page.removeAllListeners("response");
//           resolve(value);
//         }
//       };

//       // Response listener
//       page.on("response", async (res) => {
//         const url = res.url();

//         if (
//           url.startsWith("https://cdn.boyfriendtv.com") &&
//           url.endsWith(".mp4")
//         ) {
//           const headers = res.headers();
//           const m3u8Url = headers["x-message"];

//           if (m3u8Url && m3u8Url.endsWith(".m3u8")) {
//             tryResolve(m3u8Url);
//           }
//         }
//       });

//       // Safety timeout
//       setTimeout(() => tryResolve(null), 30_000);
//     });
//   }
// }
