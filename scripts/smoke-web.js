import { mkdir, open, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { strToU8, zipSync } from "fflate";
import { openPage, withPreview } from "./smoke-common.js";

const smokeOutputDir = fileURLToPath(new URL("../../.build/smoke-web", import.meta.url));
await mkdir(smokeOutputDir, { recursive: true });

try {
  await withPreview(4175, async (baseUrl) => {
    await runMockedDirectoryCheck(baseUrl);
    await runActualConversionCheck(baseUrl);
    await runGoogleIosJsonCheck(baseUrl);
    await runGoogleTakeoutZipCheck(baseUrl);
  });
} finally {
  await rm(smokeOutputDir, { recursive: true, force: true });
}

async function runMockedDirectoryCheck(baseUrl) {
  const { browser, page, errors } = await openPage();
  await page.addInitScript(() => {
    window.__savePickerCalled = false;
    window.__lastOutput = null;
    window.showSaveFilePicker = async () => {
      window.__savePickerCalled = true;
      throw new Error("showSaveFilePicker should not be used on the directory picker path");
    };
    window.showDirectoryPicker = async () => ({
      kind: "directory",
      name: "movesarc",
      getFileHandle: async (name, options) => {
        if (name === "storyline.json" || options?.create) {
          return { kind: "file", name };
        }
        throw new DOMException("File not found", "NotFoundError");
      },
      entries: async function* () {
        yield [
          "storyline.json",
          {
            kind: "file",
            name: "storyline.json",
            getFile: async () => new File(["{}"], "storyline.json", { type: "application/json" }),
          },
        ];
      },
    });
    class MockWorker {
      constructor() {
        this.onmessage = null;
      }

      postMessage(request) {
        if (request.type === "scan") {
          setTimeout(
            () =>
              this.onmessage?.({
                data: {
                  id: request.id,
                  type: "scan-complete",
                  scan: { totalFileCount: 1, supportedFileCount: 1, bySource: [] },
                },
              }),
            10,
          );
        } else {
          window.__lastOutput = request.output;
          setTimeout(
            () =>
              this.onmessage?.({
                data: {
                  id: request.id,
                  type: "convert-complete",
                  filename: request.output.filename,
                  size: 3,
                  savedToDisk: Boolean(request.output.saveDirectory),
                  report: {},
                  diagnostics: [],
                },
              }),
            10,
          );
        }
      }

      terminate() {}
    }
    window.Worker = MockWorker;
  });

  await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 15_000 });
  await page.getByRole("button", { name: "Select backup folder" }).click();
  await page.getByText("Import file ready").waitFor({ timeout: 5_000 });
  await page.getByText("Saved to disk").waitFor({ timeout: 5_000 });
  const result = await page.evaluate(() => ({
    savePickerCalled: window.__savePickerCalled,
    outputName: window.__lastOutput?.filename,
    hasSaveDirectory: Boolean(window.__lastOutput?.saveDirectory),
    githubHref: document.querySelector(".github-badge")?.href,
    body: document.body.innerText,
  }));
  await page.screenshot({ path: path.join(smokeOutputDir, "path-import-smoke.png"), fullPage: true });
  await browser.close();

  if (errors.length > 0) {
    throw new Error(errors.join("\n"));
  }
  if (result.savePickerCalled || !result.hasSaveDirectory || !result.outputName?.endsWith(".db")) {
    throw new Error(JSON.stringify(result, null, 2));
  }
  if (
    result.githubHref !== "https://github.com/PathDevOrg/PathImportTools" ||
    !result.body.includes("designed to work offline")
  ) {
    throw new Error(JSON.stringify(result, null, 2));
  }
}

async function runActualConversionCheck(baseUrl) {
  const { browser, page, errors } = await openPage();
  await page.addInitScript(() => {
    window.showDirectoryPicker = undefined;
    window.showSaveFilePicker = undefined;
  });

  const archive = zipSync({
    "Export/JSON/Daily/2024-05-01.json": strToU8(
      JSON.stringify({
        timelineItems: [
          {
            isVisit: false,
            startDate: "2024-05-01T10:00:00Z",
            endDate: "2024-05-01T10:20:00Z",
            activityType: "walk",
            samples: [
              {
                date: "2024-05-01T10:00:00Z",
                latitude: -33.8688,
                longitude: 151.2093,
                horizontalAccuracy: 8,
              },
            ],
          },
        ],
      }),
    ),
  });

  await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 15_000 });
  await page.evaluate(() => {
    const input = document.querySelector("input[type=file]");
    input?.removeAttribute("webkitdirectory");
    input?.removeAttribute("directory");
  });
  const downloadPromise = page.waitForEvent("download", { timeout: 20_000 });
  await page.locator("input[type=file]").setInputFiles({
    name: "arc-export.zip",
    mimeType: "application/zip",
    buffer: Buffer.from(archive),
  });
  await page.getByText("Import file ready").waitFor({ timeout: 20_000 });
  await page.getByText("Download again").waitFor({ timeout: 5_000 });
  const download = await downloadPromise;
  const downloadedPath = await download.path();
  if (!downloadedPath) {
    throw new Error("Browser download did not produce a local file");
  }
  const downloadedFile = await open(downloadedPath, "r");
  const header = Buffer.alloc(16);
  try {
    await downloadedFile.read(header, 0, header.length, 0);
  } finally {
    await downloadedFile.close();
  }
  if (header.toString("utf8") !== "SQLite format 3\u0000") {
    throw new Error(`Unexpected downloaded database header: ${header.toString("hex")}`);
  }
  const retainedOpfsOutputs = await page.evaluate(async () => {
    const root = await navigator.storage.getDirectory();
    const output = await root.getDirectoryHandle("aura-importer-output");
    let count = 0;
    for await (const _ of output.values()) {
      count += 1;
    }
    return count;
  });
  if (retainedOpfsOutputs < 1) {
    throw new Error("OPFS download source was removed before the browser completed the download");
  }
  await page.screenshot({ path: path.join(smokeOutputDir, "path-import-actual-conversion-smoke.png"), fullPage: true });
  await browser.close();

  if (errors.length > 0) {
    throw new Error(errors.join("\n"));
  }
  console.log("web smoke passed");
}

async function assertDownloadedSqliteHeader(downloadPromise) {
  const download = await downloadPromise;
  const downloadedPath = await download.path();
  if (!downloadedPath) {
    throw new Error("Browser download did not produce a local file");
  }
  const downloadedFile = await open(downloadedPath, "r");
  const header = Buffer.alloc(16);
  try {
    await downloadedFile.read(header, 0, header.length, 0);
  } finally {
    await downloadedFile.close();
  }
  if (header.toString("utf8") !== "SQLite format 3\u0000") {
    throw new Error(`Unexpected downloaded database header: ${header.toString("hex")}`);
  }
}

async function runGoogleIosJsonCheck(baseUrl) {
  const { browser, page, errors } = await openPage();
  const outboundRequests = [];
  await page.addInitScript(() => {
    window.showDirectoryPicker = undefined;
    window.showSaveFilePicker = undefined;
  });

  const iosPayload = JSON.stringify([
    {
      startTime: "2024-06-01T09:00:00.000+09:00",
      endTime: "2024-06-01T11:30:00.000+09:00",
      visit: {
        hierarchyLevel: "0",
        probability: "0.95",
        topCandidate: {
          placeID: "ChIJOzN4exampleTokyo",
          semanticType: "Home",
          placeLocation: "geo:35.681236,139.767125",
        },
      },
    },
    {
      startTime: "2024-06-01T11:30:00.000+09:00",
      endTime: "2024-06-01T12:00:00.000+09:00",
      activity: {
        start: "geo:35.681236,139.767125",
        end: "geo:35.658034,139.701636",
        distanceMeters: "7800.0",
        topCandidate: { type: "in subway", probability: "0.91" },
      },
    },
    {
      startTime: "2024-06-01T02:00:00.000Z",
      endTime: "2024-06-01T04:00:00.000Z",
      timelinePath: [
        { point: "geo:35.681236,139.767125", durationMinutesOffsetFromStartTime: "30" },
        { point: "geo:35.669600,139.734000", durationMinutesOffsetFromStartTime: "45" },
        { point: "geo:35.658034,139.701636", durationMinutesOffsetFromStartTime: "60" },
      ],
    },
  ]);

  await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 15_000 });
  page.on("request", (req) => {
    const url = req.url();
    if (!url.startsWith(baseUrl) && !url.startsWith("blob:") && !url.startsWith("data:")) {
      outboundRequests.push(url);
    }
  });

  const downloadPromise = page.waitForEvent("download", { timeout: 20_000 });
  const chooserPromise = page.waitForEvent("filechooser", { timeout: 5_000 });
  await page.locator(".zip-select-btn").click();
  const chooser = await chooserPromise;
  await chooser.setFiles({
    name: "location-history.json",
    mimeType: "application/json",
    buffer: Buffer.from(iosPayload),
  });

  await page.getByText("Import file ready").waitFor({ timeout: 20_000 });
  await assertDownloadedSqliteHeader(downloadPromise);
  await page.screenshot({ path: path.join(smokeOutputDir, "path-import-google-ios.png"), fullPage: true });
  await browser.close();

  if (outboundRequests.length > 0) {
    throw new Error(`Unexpected outbound requests during iOS JSON conversion: ${outboundRequests.join(", ")}`);
  }
  if (errors.length > 0) {
    throw new Error(errors.join("\n"));
  }
  console.log("google ios json smoke passed");
}

async function runGoogleTakeoutZipCheck(baseUrl) {
  const { browser, page, errors } = await openPage();
  const outboundRequests = [];
  await page.addInitScript(() => {
    window.showDirectoryPicker = undefined;
    window.showSaveFilePicker = undefined;
  });

  const archive = zipSync({
    "Takeout/Location History/Semantic Location History/2024/2024_MAY.json": strToU8(
      JSON.stringify({
        timelineObjects: [
          {
            placeVisit: {
              location: {
                latitudeE7: 377749295,
                longitudeE7: -1224194155,
                placeId: "ChIJIQBpAG2ahYAR_6128GcTUEo",
                name: "San Francisco Ferry Building",
                address: "1 Ferry Building, San Francisco, CA",
              },
              duration: {
                startTimestamp: "2024-05-10T09:00:00.000-07:00",
                endTimestamp: "2024-05-10T10:30:00.000-07:00",
              },
            },
          },
          {
            activitySegment: {
              startLocation: { latitudeE7: 377749295, longitudeE7: -1224194155 },
              endLocation: { latitudeE7: 378060532, longitudeE7: -1224103311 },
              duration: {
                startTimestamp: "2024-05-10T10:30:00.000-07:00",
                endTimestamp: "2024-05-10T10:55:00.000-07:00",
              },
              distance: 3600,
              activityType: "WALKING",
            },
          },
        ],
      }),
    ),
    "Takeout/Location History/Records.json": strToU8(
      JSON.stringify({
        locations: [
          {
            latitudeE7: 377749295,
            longitudeE7: -1224194155,
            accuracy: 10,
            timestamp: "2024-05-10T17:30:00Z",
          },
          {
            latitudeE7: 377955170,
            longitudeE7: -1223936930,
            accuracy: 8,
            timestamp: "2024-05-10T17:42:00Z",
          },
          {
            latitudeE7: 378060532,
            longitudeE7: -1224103311,
            accuracy: 9,
            timestamp: "2024-05-10T17:55:00Z",
          },
        ],
      }),
    ),
  });

  await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 15_000 });
  page.on("request", (req) => {
    const url = req.url();
    if (!url.startsWith(baseUrl) && !url.startsWith("blob:") && !url.startsWith("data:")) {
      outboundRequests.push(url);
    }
  });

  const downloadPromise = page.waitForEvent("download", { timeout: 20_000 });
  const chooserPromise = page.waitForEvent("filechooser", { timeout: 5_000 });
  await page.locator(".zip-select-btn").click();
  const chooser = await chooserPromise;
  await chooser.setFiles({
    name: "google-takeout.zip",
    mimeType: "application/zip",
    buffer: Buffer.from(archive),
  });

  await page.getByText("Import file ready").waitFor({ timeout: 20_000 });
  await assertDownloadedSqliteHeader(downloadPromise);
  await page.screenshot({ path: path.join(smokeOutputDir, "path-import-google-takeout.png"), fullPage: true });
  await browser.close();

  if (outboundRequests.length > 0) {
    throw new Error(`Unexpected outbound requests during Takeout ZIP conversion: ${outboundRequests.join(", ")}`);
  }
  if (errors.length > 0) {
    throw new Error(errors.join("\n"));
  }
  console.log("google takeout zip smoke passed");
}
