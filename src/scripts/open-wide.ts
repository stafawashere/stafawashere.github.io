const isWide = window.matchMedia("(min-width: 720px)").matches;

if (isWide) {
   document.querySelectorAll<HTMLDetailsElement>("details[data-open-wide]").forEach((details) => {
      details.open = true;
   });
}
