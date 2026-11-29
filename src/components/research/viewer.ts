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

type ChangeSource = "slider" | "plot" | "play" | "jump" | "seed" | "load";

const PLAY_STEP_MS = 280;
const URL_WRITE_DELAY_MS = 200;
const ANNOUNCE_DELAY_MS = 500;
const NEIGHBOUR_SPAN = 2;
const LOOKAHEAD_SPAN = 5;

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

function preload(source: FrameSource | undefined) {
   const isKnown = source === undefined || loaded.has(source.src);

   if (isKnown) {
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

async function swapImage(
   target: HTMLImageElement,
   source: FrameSource,
   alt: string,
   isLatest: () => boolean,
): Promise<boolean> {
   const isCurrent = target.dataset.current === source.src;
   dropPendingLoad(target);

   if (isCurrent) {
      target.alt = alt;
      return true;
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

   const wasReplaced = pendingLoads.get(target) !== next;
   const isSuperseded = wasReplaced || !isLatest();

   if (isSuperseded) {
      return false;
   }

   pendingLoads.delete(target);
   target.srcset = source.srcset;
   target.src = source.src;
   target.alt = alt;
   target.dataset.current = source.src;
   loaded.add(source.src);

   return true;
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
   const ofWord = root.dataset.ofWord ?? "";
   const referenceWord = root.dataset.referenceWord ?? "";
   const wipeWord = root.dataset.wipeWord ?? "";

   const scrubInput = root.querySelector<HTMLInputElement>("[data-scrubber-input]");
   const playButton = root.querySelector<HTMLButtonElement>("[data-scrubber-play]");
   const playText = root.querySelector<HTMLElement>("[data-scrubber-play-text]");
   const jumpButtons = [...root.querySelectorAll<HTMLButtonElement>("[data-scrubber-jump]")];
   const comparison = root.querySelector<HTMLElement>("[data-comparison]");
   const primary = root.querySelector<HTMLImageElement>("[data-compare-primary]");
   const primaryLabel = root.querySelector<HTMLElement>("[data-compare-primary-label]");
   const reference = root.querySelector<HTMLImageElement>("[data-compare-reference]");
   const wipe = root.querySelector<HTMLInputElement>("[data-compare-wipe]");
   const wipePresets = [...root.querySelectorAll<HTMLButtonElement>("[data-wipe-preset]")];
   const peerItems = [...root.querySelectorAll<HTMLElement>("[data-peer]")];
   const plots = [...root.querySelectorAll<HTMLElement>("[data-plot]")];
   const plotAreas = [...root.querySelectorAll<HTMLElement>("[data-plot-area]")];
   const status = root.querySelector<HTMLElement>("[data-viewer-status]");

   const params = new URL(window.location.href).searchParams;
   const seedNumbers = payload.seeds.map((entry) => entry.seed);
   const requestedSeed = Number(params.get("seed"));
   const requestedFrame = Number(params.get("frame"));
   const hasSeedParam = params.has("seed") && seedNumbers.includes(requestedSeed);
   const isWholeFrame = Number.isInteger(requestedFrame);
   const isInRange = requestedFrame >= 0 && requestedFrame <= lastIndex;
   const hasFrameParam = params.has("frame") && isWholeFrame && isInRange;

   const state = {
      seed: hasSeedParam ? requestedSeed : Number(root.dataset.seed ?? seedNumbers[0]),
      frame: hasFrameParam ? requestedFrame : Number(root.dataset.frame ?? 0),
      direction: 1,
      mode: (root.querySelector<HTMLElement>("[data-comparison]")?.dataset.compareMode ??
         "single") as CompareMode,
      playTimer: 0,
      urlTimer: 0,
      announceTimer: 0,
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
   const minuteAt = (seed: ViewerSeed | undefined, frame: number) =>
      seed?.minutes[frame] ?? missing;
   const describeFrame = (seed: ViewerSeed | undefined, frame: number) =>
      `${seedWord} ${seed?.seed ?? ""}, ${frameWord.toLowerCase()} ${frameText(frame)} ${ofWord} ${frameText(lastIndex)}, ${minuteWord.toLowerCase()} ${minuteAt(seed, frame)}`;

   function writeUrl() {
      window.clearTimeout(state.urlTimer);
      state.urlTimer = window.setTimeout(() => {
         const url = new URL(window.location.href);
         url.searchParams.set("seed", String(state.seed));
         url.searchParams.set("frame", String(state.frame));
         window.history.replaceState(window.history.state, "", url);
      }, URL_WRITE_DELAY_MS);
   }

   function announce() {
      window.clearTimeout(state.announceTimer);

      if (!status) {
         return;
      }

      state.announceTimer = window.setTimeout(() => {
         status.textContent = describeFrame(seedData(), state.frame);
      }, ANNOUNCE_DELAY_MS);
   }

   function preloadWindow(frame: number) {
      const seed = seedData();
      const ahead = state.direction * LOOKAHEAD_SPAN;
      const from = Math.min(frame - NEIGHBOUR_SPAN, frame + ahead);
      const to = Math.max(frame + NEIGHBOUR_SPAN, frame + ahead);

      for (let index = from; index <= to; index += 1) {
         preload(seed?.images[index]);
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
            `${frameWord} ${frameText(state.frame)} ${ofWord} ${frameText(lastIndex)}, ${minuteWord.toLowerCase()} ${minuteAt(seed, state.frame)}`,
         );
      }

      jumpButtons.forEach((button) => {
         const isHere = Number(button.dataset.scrubberJump) === state.frame;
         button.setAttribute("aria-pressed", isHere ? "true" : "false");
      });
   }

   function updateFields() {
      const seed = seedData();
      const row = rowAt(seed, state.frame);

      root.querySelectorAll<HTMLElement>("[data-param]").forEach((field) => {
         const key = field.dataset.param ?? "";
         const digits = Number(field.dataset.digits ?? 3);
         const output = field.querySelector<HTMLElement>("[data-param-value]");

         if (output) {
            output.textContent = format(row?.[key], digits, missing);
         }
      });

      root.querySelectorAll<HTMLElement>("[data-readout]").forEach((field) => {
         const key = field.dataset.readout ?? "";
         const digits = Number(field.dataset.digits ?? 0);

         if (key === "frame") {
            field.textContent = frameText(state.frame);
         } else if (key === "minute") {
            field.textContent = minuteAt(seed, state.frame);
         } else {
            field.textContent = format(row?.[key], digits, missing);
         }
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
   }

   function updateImages(): Promise<boolean> {
      state.renderId += 1;
      const renderId = state.renderId;
      const isLatest = () => renderId === state.renderId;
      const seed = seedData();
      const source = seed?.images[state.frame];
      const firstSource = seed?.images[0];
      const showsReference = state.mode === "wipe";
      const showsPeers = state.mode === "peers";

      if (reference && firstSource && showsReference) {
         const referenceAlt = `${referenceWord}: ${describeFrame(seed, 0)}`;
         swapImage(reference, firstSource, referenceAlt, () => true);
      }

      if (showsPeers) {
         peerItems.forEach((item) => {
            const peerSeed = payload.seeds.find(
               (entry) => String(entry.seed) === item.dataset.peer,
            );
            const image = item.querySelector<HTMLImageElement>("[data-compare-peer]");
            const detail = item.querySelector<HTMLElement>("[data-compare-peer-detail]");
            const peerSource = peerSeed?.images[state.frame];
            item.toggleAttribute("data-active", item.dataset.peer === String(state.seed));

            if (image && peerSource) {
               swapImage(image, peerSource, describeFrame(peerSeed, state.frame), isLatest);
            }

            if (detail) {
               const peerRmse = rowAt(peerSeed, state.frame)?.rmse;
               detail.textContent = `RMSE ${format(peerRmse, payload.rmseDigits, missing)}`;
            }
         });

         return Promise.resolve(true);
      }

      if (!primary || !source) {
         return Promise.resolve(true);
      }

      return swapImage(primary, source, describeFrame(seed, state.frame), isLatest);
   }

   function render(source: ChangeSource) {
      updateSlider();
      updatePlots();

      updateImages().then((isShown) => {
         if (isShown) {
            updateFields();
         }
      });

      const isQuiet = source === "slider" || source === "play" || source === "load";

      if (!isQuiet) {
         announce();
      }

      if (source !== "load") {
         writeUrl();
      }
   }

   function goTo(frame: number, source: ChangeSource) {
      const clamped = Math.min(Math.max(Math.round(frame), 0), lastIndex);

      if (clamped === state.frame) {
         return;
      }

      state.direction = clamped > state.frame ? 1 : -1;
      state.frame = clamped;
      preloadWindow(clamped);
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

         goTo(state.frame + 1, "play");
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
      updateImages().then((isShown) => {
         if (isShown) {
            updateFields();
         }
      });
   }

   function setWipe(value: number) {
      if (!wipe) {
         return;
      }

      wipe.value = String(value);
      wipe.setAttribute("aria-valuetext", `${value}% ${wipeWord}`);
      comparison?.style.setProperty("--wipe", `${value}%`);

      wipePresets.forEach((button) => {
         const isHere = Number(button.dataset.wipePreset) === value;
         button.setAttribute("aria-pressed", isHere ? "true" : "false");
      });
   }

   scrubInput?.addEventListener("input", () => {
      stopPlaying();
      goTo(Number(scrubInput.value), "slider");
   });

   scrubInput?.addEventListener("focus", () => preloadWindow(state.frame));
   scrubInput?.addEventListener("pointerdown", () => preloadWindow(state.frame));

   jumpButtons.forEach((button) => {
      button.addEventListener("click", () => {
         stopPlaying();
         goTo(Number(button.dataset.scrubberJump), "jump");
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

   root.addEventListener("viewchange", (event) => {
      const detail = (event as CustomEvent<{ name: string; value: string }>).detail;

      if (detail.name === "seed") {
         state.seed = Number(detail.value);
         preloadWindow(state.frame);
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

   if (wipe) {
      setWipe(Number(wipe.value));
   }

   const compareInput = root.querySelector<HTMLInputElement>('input[name="compare"]:checked');

   if (compareInput) {
      setMode(compareInput.value as CompareMode);
   }

   render("load");
}

document.querySelectorAll<HTMLElement>("[data-viewer]").forEach(initViewer);
