export interface SalahPosition {
   name: string;
   body: string;
   arm: string;
   head: [number, number];
   finger?: string;
}

const standingBody = "M50 31 V95 H41";
const seatedBody = "M63 51 L66 80 L33 89 L35 95 L70 95";
const seatedArm = "M63 55 L60 70 L44 81";

const prostration: SalahPosition = {
   name: "Sujud",
   body: "M87 95 L81 86 L63 92 L68 63 L40 79",
   arm: "M41 80 L46 91 L34 95",
   head: [25, 86.5],
};

export const salahPositions: SalahPosition[] = [
   { name: "Takbir", body: standingBody, arm: "M50 35 L41 46 L38 23", head: [51, 17] },
   { name: "Qiyam", body: standingBody, arm: "M50 35 L54 52 L40 45", head: [49, 18] },
   { name: "Ruku", body: "M33 57 H67 V95 H58", arm: "M37 59 L64 77", head: [19, 58] },
   { name: "I'tidal", body: standingBody, arm: "M51 35 L55 50 L56 64", head: [51, 17] },
   prostration,
   { name: "Jalsa", body: seatedBody, arm: seatedArm, head: [61, 36] },
   prostration,
   {
      name: "Tashahhud",
      body: seatedBody,
      arm: seatedArm,
      head: [61, 36],
      finger: "M41 80 L30 76",
   },
];

export const salahTrail =
   "M51 17 C100 17 100 18 149 18 C184 18 184 58 219 58 C285 58 285 17 351 17 C388 17 388 86.5 425 86.5 C493 86.5 493 36 561 36 C593 36 593 86.5 625 86.5 C693 86.5 693 36 761 36";
