interface FrameSource {
   src: string;
   srcset: string;
}

interface ViewerSeed {
   seed: number;
   frames: FrameRow[];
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
   seeds: { seed: number; images: [string, string][] }[];
}

type FrameRow = Record<string, number | null>;

type CompareMode = "single" | "wipe" | "peers";

const PLAY_STEP_MS = 280;
const URL_WRITE_DELAY_MS = 200;
const NEIGHBOUR_SPAN = 3;

const minusSign = "−";
const loaded = new Set<string>();
const pendingLoads = new WeakMap<HTMLImageElement, HTMLImageElement>();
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

function preload(source: FrameSource | undefined) {
   const isNew = source !== undefined && !loaded.has(source.src);

   if (!isNew || !source) {
      return;
   }

   loaded.add(source.src);
   const image = new Image();
   image.decoding = "async";
   image.sizes = preloadSizes;
   image.srcset = source.srcset;
   image.src = source.src;
}

function dropPendingLoad(target: HTMLImageElement) {
   const pending = pendingLoads.get(target);

   if (pending) {
      pendingLoads.delete(target);
      pending.removeAttribute("srcset");
      pending.removeAttribute("src");
   }
}

async function swapImage(target: HTMLImageElement, source: FrameSource, token: () => boolean) {
   const isCurrent = target.dataset.current === source.src;
   dropPendingLoad(target);

   if (isCurrent) {
      return;
   }

   const next = new Image();
   next.decoding = "async";
   next.sizes = target.sizes;
   next.srcset = source.srcset;
   next.src = source.src;
   pendingLoads.set(target, next);

   try {
      await next.decode();
   } catch {
      // Decode can reject for images that still load; fall through and swap anyway.
   }

   const isSuperseded = pendingLoads.get(target) !== next || !token();

   if (isSuperseded) {
      return;
   }

   pendingLoads.delete(target);
   target.srcset = source.srcset;
   target.src = source.src;
   target.dataset.current = source.src;
   loaded.add(source.src);
}

function initViewer(root: HTMLElement) {
   const payloadNode = root.querySelector<HTMLScriptElement>("[data-viewer-payload]");

   if (!payloadNode?.textContent) {
      return;
   }

   const payload = expandPayload(JSON.parse(payloadNode.textContent) as CompactPayload);
   const lastIndex = payload.count - 1;
   const missing = root.dataset.missing ?? "";
   const frameWord = root.dataset.frameWord ?? "";
   const minuteWord = root.dataset.minuteWord ?? "";
   const seedWord = root.dataset.seedWord ?? "";

   const scrubInput = root.querySelector<HTMLInputElement>("[data-scrubber-input]");
   const playButton = root.querySelector<HTMLButtonElement>("[data-scrubber-play]");
   const playText = root.querySelector<HTMLElement>("[data-scrubber-play-text]");
   const jumpButtons = [...root.querySelectorAll<HTMLButtonElement>("[data-scrubber-jump]")];
   const comparison = root.querySelector<HTMLElement>("[data-comparison]");
   const primary = root.querySelector<HTMLImageElement>("[data-compare-primary]");
   const primaryLabel = root.querySelector<HTMLElement>("[data-compare-primary-label]");
   const reference = root.querySelector<HTMLImageElement>("[data-compare-reference]");
   const wipe = root.querySelector<HTMLInputElement>("[data-compare-wipe]");
   const peerItems = [...root.querySelectorAll<HTMLElement>("[data-peer]")];
   const plots = [...root.querySelectorAll<HTMLElement>("[data-plot]")];
   const plotAreas = [...root.querySelectorAll<HTMLElement>("[data-plot-area]")];
   const status = root.querySelector<HTMLElement>("[data-viewer-status]");

   const params = new URL(window.location.href).searchParams;
   const seedNumbers = payload.seeds.map((entry) => entry.seed);
   const requestedSeed = Number(params.get("seed"));
   const requestedFrame = Number(params.get("frame"));
   const hasSeedParam = params.has("seed") && seedNumbers.includes(requestedSeed);
   const hasFrameParam =
      params.has("frame") &&
      Number.isInteger(requestedFrame) &&
      requestedFrame >= 0 &&
      requestedFrame <= lastIndex;

   const state = {
      seed: hasSeedParam ? requestedSeed : Number(root.dataset.seed ?? seedNumbers[0]),
      frame: hasFrameParam ? requestedFrame : Number(root.dataset.frame ?? 0),
      mode: (root.querySelector<HTMLElement>("[data-comparison]")?.dataset.compareMode ??
         "single") as CompareMode,
      playTimer: 0,
      urlTimer: 0,
      renderId: 0,
   };

   root.querySelectorAll<HTMLElement>("[data-needs-js]").forEach((node) => {
      node.hidden = false;
   });
   root.dataset.ready = "";

   const seedData = () =>
      payload.seeds.find((entry) => entry.seed === state.seed) ?? payload.seeds[0];
   const rowAt = (seed: ViewerSeed | undefined, frame: number) => seed?.frames[frame];
   const frameText = (frame: number) => String(frame).padStart(2, "0");

   function writeUrl() {
      window.clearTimeout(state.urlTimer);
      state.urlTimer = window.setTimeout(() => {
         const url = new URL(window.location.href);
         url.searchParams.set("seed", String(state.seed));
         url.searchParams.set("frame", String(state.frame));
         window.history.replaceState(window.history.state, "", url);
      }, URL_WRITE_DELAY_MS);
   }

   function preloadAround(frame: number) {
      const seed = seedData();

      for (let offset = -NEIGHBOUR_SPAN; offset <= NEIGHBOUR_SPAN; offset += 1) {
         preload(seed?.images[frame + offset]);
      }
   }

   function preloadSeed() {
      preloadAround(state.frame);
      seedData()?.images.forEach(preload);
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

   function updateFields() {
      const row = rowAt(seedData(), state.frame);

      root.querySelectorAll<HTMLElement>("[data-param]").forEach((field) => {
         const key = field.dataset.param ?? "";
         const digits = Number(field.dataset.digits ?? 3);
         const value = row?.[key];
         const output = field.querySelector<HTMLElement>("[data-param-value]");

         if (output) {
            output.textContent = format(value, digits, missing);
         }

         const hasRange = field.dataset.min !== undefined && field.dataset.max !== undefined;
         const isNumber = typeof value === "number";

         if (hasRange && isNumber) {
            const min = Number(field.dataset.min);
            const span = Number(field.dataset.max) - min || 1;
            const share = Math.min(Math.max((value - min) / span, 0), 1);
            field.style.setProperty("--fill", share.toFixed(4));
         }
      });

      root.querySelectorAll<HTMLElement>("[data-readout]").forEach((field) => {
         const key = field.dataset.readout ?? "";
         const digits = Number(field.dataset.digits ?? 0);
         const isFrame = key === "frame";
         field.textContent = isFrame ? frameText(state.frame) : format(row?.[key], digits, missing);
      });

      root.querySelectorAll<HTMLElement>("[data-seed-readout]").forEach((field) => {
         field.textContent = String(state.seed);
      });

      const isFinal = state.frame === payload.final;
      root.querySelectorAll<HTMLElement>("[data-return-note]").forEach((note) => {
         const belongsToSeed = note.dataset.returnNote === String(state.seed);
         note.hidden = !(isFinal && belongsToSeed);
      });

      if (primaryLabel) {
         primaryLabel.textContent = `${seedWord} ${state.seed} · F${frameText(state.frame)}`;
      }

      if (status) {
         const minute = format(row?.minute, 1, missing);
         status.textContent = `${seedWord} ${state.seed}, ${frameWord} ${frameText(state.frame)}, ${minuteWord} ${minute}`;
      }

      if (scrubInput) {
         scrubInput.value = String(state.frame);
         scrubInput.setAttribute(
            "aria-valuetext",
            `${frameWord} ${frameText(state.frame)}, ${minuteWord} ${format(row?.minute, 1, missing)}`,
         );
      }

      jumpButtons.forEach((button) => {
         const isHere = Number(button.dataset.scrubberJump) === state.frame;
         button.setAttribute("aria-pressed", isHere ? "true" : "false");
      });
   }

   function updateImages() {
      state.renderId += 1;
      const renderId = state.renderId;
      const isLatest = () => renderId === state.renderId;
      const seed = seedData();
      const source = seed?.images[state.frame];

      if (primary && source) {
         swapImage(primary, source, isLatest);
      }

      const needsReference = state.mode === "wipe" && reference && seed?.images[0];

      if (needsReference && reference && seed?.images[0]) {
         swapImage(reference, seed.images[0], () => true);
      }

      if (state.mode === "peers") {
         peerItems.forEach((item) => {
            const peerSeed = payload.seeds.find(
               (entry) => String(entry.seed) === item.dataset.peer,
            );
            const image = item.querySelector<HTMLImageElement>("[data-compare-peer]");
            const detail = item.querySelector<HTMLElement>("[data-compare-peer-detail]");
            const peerSource = peerSeed?.images[state.frame];
            const rmseDigits = payload.rmseDigits;
            item.toggleAttribute("data-active", item.dataset.peer === String(state.seed));

            if (image && peerSource) {
               swapImage(image, peerSource, isLatest);
            }

            if (detail) {
               detail.textContent = `RMSE ${format(rowAt(peerSeed, state.frame)?.rmse, rmseDigits, missing)}`;
            }
         });
      }
   }

   function render() {
      updateImages();
      updateFields();
      updatePlots();
      writeUrl();
   }

   function goTo(frame: number) {
      const clamped = Math.min(Math.max(Math.round(frame), 0), lastIndex);

      if (clamped === state.frame) {
         return;
      }

      state.frame = clamped;
      preloadAround(clamped);
      render();
   }

   function stopPlaying() {
      window.clearInterval(state.playTimer);
      state.playTimer = 0;
      playButton?.setAttribute("aria-pressed", "false");

      if (playText && playButton) {
         playText.textContent = playButton.dataset.playLabel ?? "";
      }
   }

   function startPlaying() {
      const isAtEnd = state.frame >= lastIndex;

      if (isAtEnd) {
         goTo(0);
      }

      playButton?.setAttribute("aria-pressed", "true");

      if (playText && playButton) {
         playText.textContent = playButton.dataset.pauseLabel ?? "";
      }

      state.playTimer = window.setInterval(() => {
         const reachedEnd = state.frame >= lastIndex;

         if (reachedEnd) {
            stopPlaying();
            return;
         }

         goTo(state.frame + 1);
      }, PLAY_STEP_MS);
   }

   function setMode(mode: CompareMode) {
      state.mode = mode;

      if (comparison) {
         comparison.dataset.compareMode = mode;
         const stage = comparison.querySelector<HTMLElement>(".comparison-stage");
         const peers = comparison.querySelector<HTMLElement>("[data-compare-peers]");

         if (stage) {
            stage.hidden = mode === "peers";
         }

         if (peers) {
            peers.hidden = mode !== "peers";
         }
      }

      root.dataset.compare = mode;
      updateImages();
   }

   scrubInput?.addEventListener("input", () => {
      stopPlaying();
      goTo(Number(scrubInput.value));
   });

   scrubInput?.addEventListener("focus", () => preloadAround(state.frame));
   scrubInput?.addEventListener("pointerdown", preloadSeed);

   jumpButtons.forEach((button) => {
      button.addEventListener("click", () => {
         stopPlaying();
         goTo(Number(button.dataset.scrubberJump));
      });
      button.addEventListener("pointerenter", () => {
         preload(seedData()?.images[Number(button.dataset.scrubberJump)]);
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

   wipe?.addEventListener("input", () => {
      comparison?.style.setProperty("--wipe", `${wipe.value}%`);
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

         preloadSeed();
         stopPlaying();
         area.setPointerCapture(event.pointerId);
         area.dataset.scrubbing = "";
         goTo(frameAt(event));
      });

      area.addEventListener("pointermove", (event) => {
         const isScrubbing = area.hasPointerCapture(event.pointerId);

         if (isScrubbing) {
            goTo(frameAt(event));
         }
      });

      const release = () => {
         delete area.dataset.scrubbing;
      };

      area.addEventListener("pointerup", release);
      area.addEventListener("pointercancel", release);
   });

   root.addEventListener("viewchange", (event) => {
      const detail = (event as CustomEvent<{ name: string; value: string }>).detail;

      if (detail.name === "seed") {
         state.seed = Number(detail.value);
         preloadAround(state.frame);
         render();
      }

      if (detail.name === "compare") {
         setMode(detail.value as CompareMode);
      }

      if (detail.name === "metric") {
         root.dataset.metric = detail.value;
      }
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
   }

   const compareInput = root.querySelector<HTMLInputElement>('input[name="compare"]:checked');

   if (compareInput) {
      setMode(compareInput.value as CompareMode);
   }

   render();
}

document.querySelectorAll<HTMLElement>("[data-viewer]").forEach(initViewer);
