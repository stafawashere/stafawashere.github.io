interface FrameSource {
   src: string;
   srcset: string;
}

interface ViewerSeed {
   seed: number;
   frames: FrameRow[];
   minutes: string[];
   images: FrameSource[];
}

interface ViewerPayload {
   count: number;
   final: number;
   rmseDigits: number;
   seeds: ViewerSeed[];
}

interface CompactPayload {
   count: number;
   final: number;
   rmseDigits: number;
   widths: [number, number];
   seeds: { seed: number; minutes: string[]; images: [string, string][] }[];
}

type FrameRow = Record<string, number | null>;

type CompareMode = "single" | "wipe" | "peers";

type ChangeSource = "slider" | "plot" | "play" | "jump" | "step" | "seed" | "link" | "load";

type SwapResult = "shown" | "stale" | "failed";

type LoadOutcome = "loaded" | "failed" | "abandoned";

interface FrameLoad {
   image: HTMLImageElement;
   ready: Promise<LoadOutcome>;
   abandon: () => void;
}

const PLAY_STEP_MS = 280;
const URL_WRITE_DELAY_MS = 200;
const ANNOUNCE_DELAY_MS = 500;
const LOADING_DELAY_MS = 120;
const SCRUB_COALESCE_MS = 60;
const SCRUB_MAX_WAIT_MS = 180;
const BEHIND_SPAN = 1;
const AHEAD_SPAN = 4;
const MAX_PREFETCHES = 2;
const FIRST_TOUCH_SPAN = 1;

const minusSign = "−";
const loaded = new Set<string>();
const requested = new Set<string>();
const pendingLoads = new WeakMap<HTMLImageElement, FrameLoad>();
let prefetchQueue: FrameSource[] = [];
let prefetchesInFlight = 0;
let preloadSizes = "";

function cellValue(text: string): number | null {
   const trimmed = text.trim().replace(minusSign, "-");
   const value = Number(trimmed);
   const isNumber = trimmed !== "" && Number.isFinite(value);

   return isNumber ? value : null;
}

function readTable(wrapper: HTMLElement): FrameRow[] {
   const keys = [...wrapper.querySelectorAll<HTMLElement>("thead th")].map(
      (cell) => cell.dataset.key ?? "",
   );

   return [...wrapper.querySelectorAll("tbody tr")].map((row) =>
      Object.fromEntries(
         [...row.children].map((cell, index) => [keys[index], cellValue(cell.textContent ?? "")]),
      ),
   );
}

function readFrameTables(): Map<number, FrameRow[]> {
   const wrappers = [...document.querySelectorAll<HTMLElement>("[data-frame-table]")];
   const shared = wrappers.find((wrapper) => wrapper.dataset.seed === undefined);
   const sharedRows = shared ? readTable(shared) : [];
   const tables = new Map<number, FrameRow[]>();

   wrappers
      .filter((wrapper) => wrapper !== shared)
      .forEach((wrapper) => {
         const rows = readTable(wrapper).map((row, index) => ({ ...sharedRows[index], ...row }));
         tables.set(Number(wrapper.dataset.seed), rows);
      });

   return tables;
}

function expandPayload(compact: CompactPayload): ViewerPayload {
   const [smallWidth, fullWidth] = compact.widths;
   const tables = readFrameTables();

   return {
      count: compact.count,
      final: compact.final,
      rmseDigits: compact.rmseDigits,
      seeds: compact.seeds.map((entry) => ({
         seed: entry.seed,
         frames: tables.get(entry.seed) ?? [],
         minutes: entry.minutes,
         images: entry.images.map(([full, small]) => ({
            src: full,
            srcset: `${small} ${smallWidth}w, ${full} ${fullWidth}w`,
         })),
      })),
   };
}

function format(value: unknown, digits: number, missing: string): string {
   const isRecorded = typeof value === "number" && Number.isFinite(value);

   if (!isRecorded) {
      return missing;
   }

   return value.toFixed(digits).replace("-", minusSign);
}

function fetchFrame(source: FrameSource, sizes: string): FrameLoad {
   const image = new Image();
   image.decoding = "async";
   image.sizes = sizes;
   image.srcset = source.srcset;
   image.src = source.src;

   let finish: (outcome: LoadOutcome) => void = () => {};
   const ready = new Promise<LoadOutcome>((resolve) => {
      finish = resolve;
   });

   const settle = () => {
      image.decode().then(
         () => finish("loaded"),
         () => finish("loaded"),
      );
   };
   const isAlreadyLoaded = image.complete && image.naturalWidth > 0;

   if (isAlreadyLoaded) {
      settle();
   } else {
      image.addEventListener("load", settle, { once: true });
      image.addEventListener("error", () => finish("failed"), { once: true });
   }

   const abandon = () => {
      finish("abandoned");
      image.removeAttribute("srcset");
      image.removeAttribute("src");
   };

   return { image, ready, abandon };
}

function pumpPrefetches() {
   while (prefetchesInFlight < MAX_PREFETCHES && prefetchQueue.length > 0) {
      const source = prefetchQueue.shift();

      if (!source) {
         break;
      }

      requested.add(source.src);
      prefetchesInFlight += 1;

      fetchFrame(source, preloadSizes).ready.then((outcome) => {
         if (outcome === "loaded") {
            loaded.add(source.src);
         } else {
            requested.delete(source.src);
         }

         prefetchesInFlight -= 1;
         pumpPrefetches();
      });
   }
}

function queuePrefetches(sources: (FrameSource | undefined)[]) {
   const unique = new Map<string, FrameSource>();

   sources.forEach((source) => {
      const isWanted =
         source !== undefined && !requested.has(source.src) && !loaded.has(source.src);

      if (isWanted) {
         unique.set(source.src, source);
      }
   });

   prefetchQueue = [...unique.values()];
   pumpPrefetches();
}

function dropPendingLoad(target: HTMLImageElement) {
   const pending = pendingLoads.get(target);

   if (pending) {
      pendingLoads.delete(target);
      pending.abandon();
   }
}

async function swapImage(
   target: HTMLImageElement,
   source: FrameSource,
   alt: string,
   isLatest: () => boolean,
): Promise<SwapResult> {
   const isCurrent = target.dataset.current === source.src;
   dropPendingLoad(target);

   if (isCurrent) {
      target.alt = alt;
      return "shown";
   }

   const load = fetchFrame(source, target.sizes);
   pendingLoads.set(target, load);

   const outcome = await load.ready;
   const wasReplaced = pendingLoads.get(target) !== load;
   const isSuperseded = outcome === "abandoned" || wasReplaced || !isLatest();

   if (isSuperseded) {
      return "stale";
   }

   pendingLoads.delete(target);

   if (outcome === "failed") {
      return "failed";
   }

   target.srcset = source.srcset;
   target.src = source.src;
   target.alt = alt;
   target.dataset.current = source.src;
   loaded.add(source.src);

   return "shown";
}

function initViewer(root: HTMLElement) {
   const payloadNode = root.querySelector<HTMLScriptElement>("[data-viewer-payload]");

   if (!payloadNode?.textContent) {
      return;
   }

   const payload = expandPayload(JSON.parse(payloadNode.textContent) as CompactPayload);
   const lastIndex = payload.count - 1;
   const words = {
      missing: root.dataset.missing ?? "",
      frame: root.dataset.frameWord ?? "",
      minute: root.dataset.minuteWord ?? "",
      seed: root.dataset.seedWord ?? "",
      of: root.dataset.ofWord ?? "",
      reference: root.dataset.referenceWord ?? "",
      wipe: root.dataset.wipeWord ?? "",
      loading: root.dataset.loadingWord ?? "",
      failed: root.dataset.failedWord ?? "",
      showing: root.dataset.showingWord ?? "",
   };

   const scrubInput = root.querySelector<HTMLInputElement>("[data-scrubber-input]");
   const scrubFill = root.querySelector<HTMLElement>("[data-scrubber-fill]");
   const playButton = root.querySelector<HTMLButtonElement>("[data-scrubber-play]");
   const playText = root.querySelector<HTMLElement>("[data-scrubber-play-text]");
   const jumpButtons = [...root.querySelectorAll<HTMLButtonElement>("[data-scrubber-jump]")];
   const stepButtons = [...root.querySelectorAll<HTMLButtonElement>("[data-scrubber-step]")];
   const comparison = root.querySelector<HTMLElement>("[data-comparison]");
   const stage = root.querySelector<HTMLElement>("[data-viewer-stage]");
   const stageState = root.querySelector<HTMLElement>("[data-viewer-state]");
   const stageRetry = root.querySelector<HTMLButtonElement>("[data-viewer-retry]");
   const primary = root.querySelector<HTMLImageElement>("[data-compare-primary]");
   const primaryLabel = root.querySelector<HTMLElement>("[data-compare-primary-label]");
   const reference = root.querySelector<HTMLImageElement>("[data-compare-reference]");
   const wipe = root.querySelector<HTMLInputElement>("[data-compare-wipe]");
   const wipePresets = [...root.querySelectorAll<HTMLButtonElement>("[data-wipe-preset]")];
   const peerItems = [...root.querySelectorAll<HTMLElement>("[data-peer]")];
   const plots = [...root.querySelectorAll<HTMLElement>("[data-plot]")];
   const plotAreas = [...root.querySelectorAll<HTMLElement>("[data-plot-area]")];
   const status = root.querySelector<HTMLElement>("[data-viewer-status]");
   const permalinkButton = root.querySelector<HTMLButtonElement>(".viewer-permalink button");
   const expandButton = root.querySelector<HTMLButtonElement>("[data-viewer-expand]");
   const dialog = root.querySelector<HTMLDialogElement>("[data-viewer-dialog]");
   const dialogImage = root.querySelector<HTMLImageElement>("[data-dialog-image]");
   const dialogStage = root.querySelector<HTMLElement>(".viewer-dialog-stage");
   const dialogState = root.querySelector<HTMLElement>("[data-dialog-state]");
   const dialogRetry = root.querySelector<HTMLButtonElement>("[data-dialog-retry]");
   const dialogTitle = root.querySelector<HTMLElement>("[data-dialog-title]");
   const dialogRmse = root.querySelector<HTMLElement>("[data-dialog-rmse]");
   const dialogSteps = [...root.querySelectorAll<HTMLButtonElement>("[data-dialog-step]")];
   const dialogClose = root.querySelector<HTMLButtonElement>("[data-dialog-close]");

   const params = new URL(window.location.href).searchParams;
   const seedNumbers = payload.seeds.map((entry) => entry.seed);
   const requestedSeed = Number(params.get("seed"));
   const requestedFrame = Number(params.get("frame"));
   const hasSeedParam = params.has("seed") && seedNumbers.includes(requestedSeed);
   const isWholeFrame = Number.isInteger(requestedFrame);
   const isInRange = requestedFrame >= 0 && requestedFrame <= lastIndex;
   const hasFrameParam = params.has("frame") && isWholeFrame && isInRange;
   const renderedSeed = Number(root.dataset.seed ?? seedNumbers[0]);
   const renderedFrame = Number(root.dataset.frame ?? 0);

   const state = {
      seed: hasSeedParam ? requestedSeed : renderedSeed,
      frame: hasFrameParam ? requestedFrame : renderedFrame,
      shownSeed: renderedSeed,
      shownFrame: renderedFrame,
      direction: 1,
      mode: (comparison?.dataset.compareMode ?? "single") as CompareMode,
      playTimer: 0,
      urlTimer: 0,
      announceTimer: 0,
      loadingTimer: 0,
      dialogLoadingTimer: 0,
      hasPendingAnnouncement: false,
      imageTimer: 0,
      imageDueAt: 0,
      renderId: 0,
      dialogRenderId: 0,
      hasStarted: false,
   };

   root.querySelectorAll<HTMLElement>("[data-needs-js]").forEach((node) => {
      node.hidden = false;
   });
   root.dataset.ready = "";

   const seedEntry = (seed: number) =>
      payload.seeds.find((entry) => entry.seed === seed) ?? payload.seeds[0];
   const seedData = () => seedEntry(state.seed);
   const rowAt = (seed: ViewerSeed | undefined, frame: number) => seed?.frames[frame];
   const frameText = (frame: number) => String(frame).padStart(2, "0");
   const minuteAt = (seed: ViewerSeed | undefined, frame: number) =>
      seed?.minutes[frame] ?? words.missing;
   const describeFrame = (seed: ViewerSeed | undefined, frame: number) =>
      `${words.seed} ${seed?.seed ?? ""}, ${words.frame.toLowerCase()} ${frameText(frame)} ${words.of} ${frameText(lastIndex)}, ${words.minute.toLowerCase()} ${minuteAt(seed, frame)}`;
   const shortLabel = (seed: number, frame: number) =>
      `${words.seed} ${seed} · F${frameText(frame)}`;

   function linkFor(seed: number, frame: number) {
      const url = new URL(window.location.href);
      url.searchParams.set("seed", String(seed));
      url.searchParams.set("frame", String(frame));
      url.hash = root.id;

      return url;
   }

   function writeUrl() {
      window.clearTimeout(state.urlTimer);
      state.urlTimer = window.setTimeout(() => {
         const url = linkFor(state.seed, state.frame);
         url.hash = window.location.hash;
         window.history.replaceState(window.history.state, "", url);
      }, URL_WRITE_DELAY_MS);
   }

   function updatePermalink() {
      if (permalinkButton) {
         permalinkButton.dataset.copyValue = linkFor(state.shownSeed, state.shownFrame).href;
      }
   }

   function writeStatus(text: string) {
      window.clearTimeout(state.announceTimer);
      state.hasPendingAnnouncement = false;

      if (status) {
         status.textContent = text;
      }
   }

   function scheduleAnnouncement() {
      window.clearTimeout(state.announceTimer);
      state.announceTimer = window.setTimeout(() => {
         writeStatus(describeFrame(seedEntry(state.shownSeed), state.shownFrame));
      }, ANNOUNCE_DELAY_MS);
   }

   function announce() {
      const isShowingRequest = state.shownSeed === state.seed && state.shownFrame === state.frame;
      state.hasPendingAnnouncement = true;
      window.clearTimeout(state.announceTimer);

      if (isShowingRequest) {
         scheduleAnnouncement();
      }
   }

   function failureText(frame: number) {
      return `${words.frame} ${frameText(frame)} ${words.failed} ${words.showing} ${frameText(state.shownFrame)}.`;
   }

   function prefetchAround(frame: number) {
      const seed = seedData();
      const ahead = state.direction > 0 ? AHEAD_SPAN : BEHIND_SPAN;
      const behind = state.direction > 0 ? BEHIND_SPAN : AHEAD_SPAN;
      const wanted: number[] = [];

      for (let distance = 1; distance <= Math.max(ahead, behind); distance += 1) {
         if (distance <= ahead) {
            wanted.push(frame + distance * state.direction);
         }

         if (distance <= behind) {
            wanted.push(frame - distance * state.direction);
         }
      }

      const inRange = wanted.filter((index) => index >= 0 && index <= lastIndex);
      queuePrefetches(inRange.map((index) => seed?.images[index]));
   }

   function prefetchNeighbours() {
      const seed = seedData();
      const neighbours = [state.frame - FIRST_TOUCH_SPAN, state.frame + FIRST_TOUCH_SPAN].filter(
         (index) => index >= 0 && index <= lastIndex,
      );
      queuePrefetches(neighbours.map((index) => seed?.images[index]));
   }

   function prefetchFrame(frame: number) {
      queuePrefetches([seedData()?.images[frame]]);
   }

   function setStageState(holder: HTMLElement | null, label: HTMLElement | null, text: string) {
      if (!holder || !label) {
         return;
      }

      if (text === "") {
         delete holder.dataset.state;
         label.textContent = "";
         return;
      }

      label.textContent = text;
   }

   function showLoading(holder: HTMLElement | null, label: HTMLElement | null, frame: number) {
      if (!holder || !label) {
         return;
      }

      holder.dataset.state = "loading";
      holder.setAttribute("aria-busy", "true");
      label.textContent = `${words.loading} ${frameText(frame)}`;
   }

   function showFailure(
      holder: HTMLElement | null,
      label: HTMLElement | null,
      retry: HTMLButtonElement | null,
      frame: number,
   ) {
      if (!holder || !label) {
         return;
      }

      holder.dataset.state = "failed";
      holder.removeAttribute("aria-busy");
      label.textContent = failureText(frame);

      if (retry) {
         retry.hidden = false;
      }
   }

   function clearStageState(
      holder: HTMLElement | null,
      label: HTMLElement | null,
      retry: HTMLButtonElement | null,
      focusAfterRetry: HTMLElement | null,
   ) {
      holder?.removeAttribute("aria-busy");
      setStageState(holder, label, "");

      if (!retry || retry.hidden) {
         return;
      }

      const hadFocus = document.activeElement === retry;
      retry.hidden = true;

      if (hadFocus) {
         focusAfterRetry?.focus();
      }
   }

   function updatePlots() {
      const fractionX = state.frame / lastIndex;

      plots.forEach((plot) => {
         const metric = plot.dataset.metric ?? "";
         const min = Number(plot.dataset.min);
         const max = Number(plot.dataset.max);
         const span = max - min || 1;
         plot.style.setProperty("--cursor-x", fractionX.toFixed(4));
         plot.dataset.activeSeries = String(state.seed);

         plot.querySelectorAll<SVGPathElement>(".plot-series").forEach((path) => {
            path.toggleAttribute("data-active", path.dataset.series === String(state.seed));
         });

         plot.querySelectorAll<HTMLElement>(".plot-dot").forEach((dot) => {
            const seed = payload.seeds.find((entry) => String(entry.seed) === dot.dataset.series);
            const value = rowAt(seed, state.frame)?.[metric];
            const isRecorded = typeof value === "number" && Number.isFinite(value);
            dot.hidden = !isRecorded;
            dot.toggleAttribute("data-active", dot.dataset.series === String(state.seed));

            if (isRecorded) {
               dot.style.top = `${((1 - (value - min) / span) * 100).toFixed(2)}%`;
            }
         });
      });
   }

   function updateSlider() {
      const seed = seedData();

      if (scrubInput) {
         scrubInput.value = String(state.frame);
         scrubInput.setAttribute(
            "aria-valuetext",
            `${words.frame} ${frameText(state.frame)} ${words.of} ${frameText(lastIndex)}, ${words.minute.toLowerCase()} ${minuteAt(seed, state.frame)}`,
         );
      }

      if (scrubFill) {
         scrubFill.style.width = `${((state.frame / lastIndex) * 100).toFixed(3)}%`;
      }

      jumpButtons.forEach((button) => {
         const isHere = Number(button.dataset.scrubberJump) === state.frame;
         button.setAttribute("aria-pressed", isHere ? "true" : "false");
      });

      stepButtons.forEach((button) => {
         const step = Number(button.dataset.scrubberStep);
         const isBlocked = step < 0 ? state.frame <= 0 : state.frame >= lastIndex;
         button.disabled = isBlocked;
      });

      dialogSteps.forEach((button) => {
         const step = Number(button.dataset.dialogStep);
         const isBlocked = step < 0 ? state.frame <= 0 : state.frame >= lastIndex;
         button.disabled = isBlocked;
      });
   }

   function updateFields() {
      const seed = seedEntry(state.shownSeed);
      const frame = state.shownFrame;
      const row = rowAt(seed, frame);

      root.querySelectorAll<HTMLElement>("[data-param]").forEach((field) => {
         const key = field.dataset.param ?? "";
         const digits = Number(field.dataset.digits ?? 3);
         const output = field.querySelector<HTMLElement>("[data-param-value]");

         if (output) {
            output.textContent = format(row?.[key], digits, words.missing);
         }
      });

      root.querySelectorAll<HTMLElement>("[data-readout]").forEach((field) => {
         const key = field.dataset.readout ?? "";
         const digits = Number(field.dataset.digits ?? 0);

         if (key === "frame") {
            field.textContent = frameText(frame);
         } else if (key === "minute") {
            field.textContent = minuteAt(seed, frame);
         } else {
            field.textContent = format(row?.[key], digits, words.missing);
         }
      });

      const isFinal = frame === payload.final;
      root.querySelectorAll<HTMLElement>("[data-return-note]").forEach((note) => {
         const belongsToSeed = note.dataset.returnNote === String(state.shownSeed);
         note.hidden = !(isFinal && belongsToSeed);
      });

      if (primaryLabel) {
         primaryLabel.textContent = shortLabel(state.shownSeed, frame);
      }

      root.dataset.shownSeed = String(state.shownSeed);
      root.dataset.shownFrame = String(frame);
      updatePermalink();
   }

   function updateDialog() {
      const isOpen = dialog?.open === true;
      const seed = seedData();
      const source = seed?.images[state.frame];

      if (!isOpen || !dialogImage || !source) {
         return;
      }

      state.dialogRenderId += 1;
      const renderId = state.dialogRenderId;
      const frame = state.frame;
      const seedNumber = state.seed;
      window.clearTimeout(state.dialogLoadingTimer);
      state.dialogLoadingTimer = window.setTimeout(
         () => showLoading(dialogStage, dialogState, frame),
         LOADING_DELAY_MS,
      );

      swapImage(dialogImage, source, describeFrame(seed, frame), () => {
         return renderId === state.dialogRenderId;
      }).then((result) => {
         if (result === "stale") {
            return;
         }

         window.clearTimeout(state.dialogLoadingTimer);

         if (result === "failed") {
            showFailure(dialogStage, dialogState, dialogRetry, frame);
            return;
         }

         clearStageState(dialogStage, dialogState, dialogRetry, dialogClose);

         if (dialogTitle) {
            dialogTitle.textContent = `${shortLabel(seedNumber, frame)} · ${minuteAt(seed, frame)} min`;
         }

         if (dialogRmse) {
            dialogRmse.textContent = `RMSE ${format(rowAt(seed, frame)?.rmse, payload.rmseDigits, words.missing)}`;
         }
      });
   }

   function updateImages() {
      state.renderId += 1;
      const renderId = state.renderId;
      const isLatest = () => renderId === state.renderId;
      const seed = seedData();
      const seedNumber = state.seed;
      const frame = state.frame;
      const source = seed?.images[frame];
      const firstSource = seed?.images[0];
      const showsReference = state.mode === "wipe";
      const showsPeers = state.mode === "peers";

      if (reference && firstSource && showsReference) {
         const referenceAlt = `${words.reference}: ${describeFrame(seed, 0)}`;
         swapImage(reference, firstSource, referenceAlt, () => true);
      }

      if (showsPeers) {
         peerItems.forEach((item) => {
            const peerSeed = payload.seeds.find(
               (entry) => String(entry.seed) === item.dataset.peer,
            );
            const image = item.querySelector<HTMLImageElement>("[data-compare-peer]");
            const detail = item.querySelector<HTMLElement>("[data-compare-peer-detail]");
            const peerSource = peerSeed?.images[frame];
            item.toggleAttribute("data-active", item.dataset.peer === String(seedNumber));

            if (!image || !peerSource) {
               return;
            }

            swapImage(image, peerSource, describeFrame(peerSeed, frame), isLatest).then(
               (result) => {
                  const isShown = result === "shown";

                  if (isShown && detail) {
                     const peerRmse = rowAt(peerSeed, frame)?.rmse;
                     detail.textContent = `RMSE ${format(peerRmse, payload.rmseDigits, words.missing)}`;
                  }
               },
            );
         });
      }

      if (!primary || !source) {
         return;
      }

      window.clearTimeout(state.loadingTimer);
      state.loadingTimer = window.setTimeout(
         () => showLoading(stage, stageState, frame),
         LOADING_DELAY_MS,
      );

      swapImage(primary, source, describeFrame(seed, frame), isLatest).then((result) => {
         if (result === "stale") {
            return;
         }

         window.clearTimeout(state.loadingTimer);

         if (result === "failed") {
            showFailure(stage, stageState, stageRetry, frame);

            if (state.hasPendingAnnouncement) {
               writeStatus(failureText(frame));
            }

            return;
         }

         state.shownSeed = seedNumber;
         state.shownFrame = frame;
         clearStageState(stage, stageState, stageRetry, scrubInput);
         updateFields();

         if (state.hasPendingAnnouncement) {
            scheduleAnnouncement();
         }
      });
   }

   function showRequestedFrame() {
      state.imageDueAt = 0;
      updateImages();
      prefetchAround(state.frame);
   }

   function scheduleImages(source: ChangeSource) {
      const isScrubbing = source === "slider" || source === "plot";
      window.clearTimeout(state.imageTimer);

      if (source === "load") {
         updateImages();
         return;
      }

      if (!isScrubbing) {
         showRequestedFrame();
         return;
      }

      const now = performance.now();

      if (!state.imageDueAt) {
         state.imageDueAt = now + SCRUB_MAX_WAIT_MS;
      }

      const wait = Math.min(SCRUB_COALESCE_MS, Math.max(0, state.imageDueAt - now));
      state.imageTimer = window.setTimeout(showRequestedFrame, wait);
   }

   function render(source: ChangeSource) {
      updateSlider();
      updatePlots();
      scheduleImages(source);
      updateDialog();

      const isQuiet = source === "slider" || source === "play" || source === "load";

      if (!isQuiet) {
         announce();
      }

      if (source !== "load") {
         writeUrl();
      }
   }

   function start() {
      if (state.hasStarted) {
         return;
      }

      state.hasStarted = true;
      prefetchNeighbours();
   }

   function goTo(frame: number, source: ChangeSource) {
      const clamped = Math.min(Math.max(Math.round(frame), 0), lastIndex);

      if (clamped === state.frame) {
         return;
      }

      state.direction = clamped > state.frame ? 1 : -1;
      state.frame = clamped;
      state.hasStarted = true;
      render(source);
   }

   function setPlayingLook(isPlaying: boolean) {
      if (!playButton || !playText) {
         return;
      }

      playButton.toggleAttribute("data-playing", isPlaying);
      playText.textContent =
         (isPlaying ? playButton.dataset.pauseLabel : playButton.dataset.playLabel) ?? "";
   }

   function stopPlaying() {
      const wasPlaying = state.playTimer !== 0;
      window.clearInterval(state.playTimer);
      state.playTimer = 0;
      setPlayingLook(false);

      if (wasPlaying) {
         announce();
      }
   }

   function startPlaying() {
      const isAtEnd = state.frame >= lastIndex;

      if (isAtEnd) {
         goTo(0, "play");
      }

      setPlayingLook(true);

      state.playTimer = window.setInterval(() => {
         const reachedEnd = state.frame >= lastIndex;

         if (reachedEnd) {
            stopPlaying();
            return;
         }

         const isWaiting = stage?.dataset.state === "loading";

         if (isWaiting) {
            return;
         }

         goTo(state.frame + 1, "play");
      }, PLAY_STEP_MS);
   }

   function setMode(mode: CompareMode) {
      state.mode = mode;

      if (comparison) {
         comparison.dataset.compareMode = mode;
         const comparisonStage = comparison.querySelector<HTMLElement>(".comparison-stage");
         const peers = comparison.querySelector<HTMLElement>("[data-compare-peers]");

         if (comparisonStage) {
            comparisonStage.hidden = mode === "peers";
         }

         if (peers) {
            peers.hidden = mode !== "peers";
         }
      }

      root.dataset.compare = mode;
      updateImages();
   }

   function setWipe(value: number) {
      if (!wipe) {
         return;
      }

      wipe.value = String(value);
      wipe.setAttribute("aria-valuetext", `${value}% ${words.wipe}`);
      comparison?.style.setProperty("--wipe", `${value}%`);

      wipePresets.forEach((button) => {
         const isHere = Number(button.dataset.wipePreset) === value;
         button.setAttribute("aria-pressed", isHere ? "true" : "false");
      });
   }

   function openDialog() {
      if (!dialog || !dialogImage) {
         return;
      }

      stopPlaying();
      delete dialogImage.dataset.current;
      dialogImage.removeAttribute("src");
      dialogImage.removeAttribute("srcset");
      dialog.showModal();
      updateSlider();
      updateDialog();
   }

   scrubInput?.addEventListener("input", () => {
      stopPlaying();
      goTo(Number(scrubInput.value), "slider");
   });

   scrubInput?.addEventListener("change", () => announce());
   root.addEventListener("pointerdown", start);
   root.addEventListener("focusin", start);
   stageRetry?.addEventListener("click", () => {
      announce();
      updateImages();
   });
   dialogRetry?.addEventListener("click", () => updateDialog());

   stepButtons.forEach((button) => {
      button.addEventListener("click", () => {
         stopPlaying();
         goTo(state.frame + Number(button.dataset.scrubberStep), "step");
      });
   });

   jumpButtons.forEach((button) => {
      const landmark = Number(button.dataset.scrubberJump);
      button.addEventListener("pointerenter", () => prefetchFrame(landmark));
      button.addEventListener("focus", () => prefetchFrame(landmark));
      button.addEventListener("click", () => {
         stopPlaying();
         goTo(Number(button.dataset.scrubberJump), "jump");
      });
   });

   playButton?.addEventListener("click", () => {
      const isPlaying = state.playTimer !== 0;

      if (isPlaying) {
         stopPlaying();
      } else {
         startPlaying();
      }
   });

   wipe?.addEventListener("input", () => setWipe(Number(wipe.value)));

   wipePresets.forEach((button) => {
      button.addEventListener("click", () => setWipe(Number(button.dataset.wipePreset)));
   });

   plotAreas.forEach((area) => {
      const frameAt = (event: PointerEvent) => {
         const box = area.getBoundingClientRect();
         const share = (event.clientX - box.left) / box.width;

         return share * lastIndex;
      };

      area.addEventListener("pointerdown", (event) => {
         const isPrimaryButton = event.button === 0;

         if (!isPrimaryButton) {
            return;
         }

         stopPlaying();
         area.setPointerCapture(event.pointerId);
         area.dataset.scrubbing = "";
         goTo(frameAt(event), "plot");
      });

      area.addEventListener("pointermove", (event) => {
         const isScrubbing = area.hasPointerCapture(event.pointerId);

         if (isScrubbing) {
            goTo(frameAt(event), "slider");
         }
      });

      const release = () => {
         delete area.dataset.scrubbing;
      };

      area.addEventListener("pointerup", release);
      area.addEventListener("pointercancel", release);
   });

   expandButton?.addEventListener("click", openDialog);
   dialogClose?.addEventListener("click", () => dialog?.close());

   dialogSteps.forEach((button) => {
      button.addEventListener("click", () => {
         goTo(state.frame + Number(button.dataset.dialogStep), "step");
      });
   });

   dialog?.addEventListener("click", (event) => {
      const isBackdrop = event.target === dialog;

      if (isBackdrop) {
         dialog.close();
      }
   });

   dialog?.addEventListener("keydown", (event) => {
      const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };
      const step = steps[event.key];

      if (step !== undefined) {
         event.preventDefault();
         goTo(state.frame + step, "step");
      } else if (event.key === "Home") {
         event.preventDefault();
         goTo(0, "jump");
      } else if (event.key === "End") {
         event.preventDefault();
         goTo(lastIndex, "jump");
      }
   });

   dialog?.addEventListener("close", () => {
      state.dialogRenderId += 1;
      window.clearTimeout(state.dialogLoadingTimer);
      clearStageState(dialogStage, dialogState, dialogRetry, null);

      if (dialogImage) {
         dropPendingLoad(dialogImage);
      }

      expandButton?.focus();
   });

   root.addEventListener("viewchange", (event) => {
      const detail = (event as CustomEvent<{ name: string; value: string }>).detail;

      if (detail.name === "seed") {
         stopPlaying();
         state.seed = Number(detail.value);
         state.hasStarted = true;
         render("seed");
      }

      if (detail.name === "compare") {
         setMode(detail.value as CompareMode);
         announce();
      }

      if (detail.name === "metric") {
         root.dataset.metric = detail.value;
      }
   });

   document.addEventListener("click", (event) => {
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");

      if (!link) {
         return;
      }

      const url = new URL(link.href);
      const isThisPage = url.pathname === window.location.pathname;
      const pointsHere = url.hash === `#${root.id}`;
      const linkSeed = Number(url.searchParams.get("seed"));
      const linkFrame = Number(url.searchParams.get("frame"));
      const hasPosition = url.searchParams.has("frame") && seedNumbers.includes(linkSeed);
      const isInstrumentLink = isThisPage && pointsHere && hasPosition;
      const isNewTab = event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0;

      if (!isInstrumentLink || isNewTab) {
         return;
      }

      event.preventDefault();
      stopPlaying();

      const isHidden = root.getClientRects().length === 0;

      if (isHidden) {
         root.dispatchEvent(new CustomEvent("viewerreveal", { bubbles: true }));
      }

      if (linkSeed !== state.seed) {
         const seedInput = root.querySelector<HTMLInputElement>(
            `input[name="seed"][value="${linkSeed}"]`,
         );

         if (seedInput) {
            seedInput.checked = true;
         }

         state.seed = linkSeed;
         state.frame = -1;
      }

      goTo(linkFrame, "link");
      window.history.replaceState(window.history.state, "", linkFor(state.seed, state.frame));
      root.scrollIntoView({ block: "start" });
      root.querySelector<HTMLElement>("[data-scrubber-input]")?.focus({ preventScroll: true });
   });

   const seedToggle = root.querySelector<HTMLInputElement>(
      `input[name="seed"][value="${state.seed}"]`,
   );

   if (seedToggle) {
      seedToggle.checked = true;
   }

   if (primary) {
      primary.dataset.current = primary.getAttribute("src") ?? "";
      preloadSizes = primary.sizes;
      loaded.add(primary.dataset.current);
   }

   if (wipe) {
      setWipe(Number(wipe.value));
   }

   const compareInput = root.querySelector<HTMLInputElement>('input[name="compare"]:checked');

   if (compareInput) {
      setMode(compareInput.value as CompareMode);
   }

   updatePermalink();
   render("load");
}

document.querySelectorAll<HTMLElement>("[data-viewer]").forEach(initViewer);
