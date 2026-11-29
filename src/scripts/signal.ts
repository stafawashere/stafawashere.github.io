const SOURCE_SELECTOR = "[data-signal-source]";
const SELECTED_SELECTOR =
   '[aria-selected="true"], [aria-pressed="true"], [aria-current]:not([aria-current="false"]), :checked, [data-selected]';

function idsOf(element: Element, attribute: string) {
   return (element.getAttribute(attribute) ?? "").split(/\s+/).filter(Boolean);
}

function targetsFor(id: string, root: ParentNode) {
   return root.querySelectorAll<Element>(`[data-signal~="${CSS.escape(id)}"]`);
}

function sourcesFor(id: string, root: ParentNode) {
   return root.querySelectorAll<Element>(`[data-signal-source~="${CSS.escape(id)}"]`);
}

function isHeld(source: Element) {
   const isSelected = source.matches(SELECTED_SELECTOR);
   const isHovered = source.matches(":hover");
   const isFocused = source.matches(":focus-within");

   return isSelected || isHovered || isFocused;
}

export function activateSignal(id: string, root: ParentNode = document) {
   targetsFor(id, root).forEach((target) => target.setAttribute("data-active", ""));
   sourcesFor(id, root).forEach((source) => source.setAttribute("data-signal-active", ""));
   document.dispatchEvent(new CustomEvent("signalchange", { detail: { id, active: true } }));
}

export function releaseSignal(id: string, root: ParentNode = document) {
   const sources = Array.from(sourcesFor(id, root));
   const stillHeld = sources.some(isHeld);

   if (stillHeld) {
      return;
   }

   targetsFor(id, root).forEach((target) => target.removeAttribute("data-active"));
   sources.forEach((source) => source.removeAttribute("data-signal-active"));
   document.dispatchEvent(new CustomEvent("signalchange", { detail: { id, active: false } }));
}

function sourceFrom(event: Event) {
   const target = event.target as Element | null;

   return target?.closest?.(SOURCE_SELECTOR) ?? null;
}

function refreshSelections(root: ParentNode) {
   root.querySelectorAll(SOURCE_SELECTOR).forEach((source) => {
      const ids = idsOf(source, "data-signal-source");

      if (source.matches(SELECTED_SELECTOR)) {
         ids.forEach((id) => activateSignal(id, root));
      } else {
         ids.forEach((id) => releaseSignal(id, root));
      }
   });
}

export function initSignals(root: Document = document) {
   if (root.documentElement.hasAttribute("data-signals-ready")) {
      return;
   }

   root.documentElement.setAttribute("data-signals-ready", "");

   const activateFrom = (event: Event) => {
      const source = sourceFrom(event);

      if (source) {
         idsOf(source, "data-signal-source").forEach((id) => activateSignal(id, root));
      }
   };

   const releaseFrom = (event: Event) => {
      const source = sourceFrom(event);

      if (source) {
         window.requestAnimationFrame(() => {
            idsOf(source, "data-signal-source").forEach((id) => releaseSignal(id, root));
         });
      }
   };

   root.addEventListener("pointerover", activateFrom);
   root.addEventListener("focusin", activateFrom);
   root.addEventListener("pointerout", releaseFrom);
   root.addEventListener("focusout", releaseFrom);
   root.addEventListener("change", () => refreshSelections(root));
   root.addEventListener("click", () =>
      window.requestAnimationFrame(() => refreshSelections(root)),
   );

   refreshSelections(root);
}
