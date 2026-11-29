import type { Finding } from "./types";

const disclosure =
   "Reported to the Rivals developers together with a proposed server-side fix. Patched before the research repository was made public.";

export const allusion = {
   period: "Jul 2025–Mar 2026",
   hoursPerWeek: 10,
   headline: "The server let the client tell it what happened.",
   context: "Client-side research on Rivals, a competitive Roblox shooter.",
   writeupUrl: "https://github.com/stafawashere/Allusion",
   disclosure:
      "All six reported to the Rivals developers and patched before the research went public",
};

export const caseStudy = {
   kicker: "Case study · Security research",
   title: "Where trust breaks.",
   lede: "Six places where a competitive Roblox shooter let the player's machine decide what the server should have checked. Each one reported with a fix, and all six patched before I published.",
   opening: {
      problem:
         "Rivals is a competitive shooter on Roblox. I wanted to know how much the game trusted the player's own machine. The answer was too much: the server accepted the client's account of hits, aim, facing and timing, and every client was sent information it should not have had.",
      role: "I did this alone over most of a school year, about 10 hours a week from July 2025 to March 2026.",
      scope: "Client-side only. I looked at the anti-cheat, the combat code and the rendering as they ran on my own machine. I never had the server code, so every fix is a proposal based on what the server accepted.",
      outcomes: [
         "Six findings, each written up with a server-side fix",
         "All six reported to the Rivals developers",
         "All six patched before the repository went public",
      ],
   },
   closing: {
      lessons: [
         "Almost every finding came back to one mistake: the server let the client tell it what happened instead of checking.",
         "Anti-cheat that lives on the player's machine slows people down but can't stop them. The fixes that worked moved a decision to the server.",
         "None of the fixes needed anything special. They needed the server to keep its own copy of the facts.",
      ],
      limitations: [
         "I only saw the client. I could tell what the server accepted, not how it was written, so I can't say which fix the developers chose.",
         "The repository keeps the research build as a record. It is not meant to be run against the live game, and the settings menu is built on LinoriaLib, which I didn't write.",
         "Patches are what the developers shipped. My part was finding each problem and proposing a fix.",
      ],
      principle: {
         name: "Server-side authority",
         statement:
            "The server decides what happened. The client can ask, suggest and display, but anything that affects other players is computed or checked where the player can't change it.",
      },
   },
   framing:
      "This page describes research and reported remediation. It leaves out code, memory locations and step-by-step reproduction on purpose.",
};

export const findings: Finding[] = [
   {
      id: "F.01",
      title: "Anti-cheat reachable from the client",
      claim: "All clear.",
      flow: "toServer",
      area: "anti-cheat",
      clientControl:
         "Its report functions sat in the garbage collector, so a modified client could intercept its own reports.",
      trusted: "Heard nothing back and took the silence as a clean client.",
      serverFix:
         "Treat client anti-cheat as a speed bump. The checks that matter run on the server.",
      trustAssumption: "A check running on the player's machine will honestly report that machine.",
      before: {
         client: "Runs the anti-cheat and decides whether to send a report about itself",
         server: "Waits for reports and treats silence as a clean client",
         messages: [{ from: "client", message: "A report, or nothing at all" }],
         decides: "client",
      },
      after: {
         client: "Keeps light local checks that only slow casual tampering",
         server: "Checks outcomes it can see itself: movement, hits and timing",
         messages: [
            { from: "client", message: "Ordinary gameplay input" },
            { from: "server", message: "Accepts or rejects it from its own state" },
         ],
         decides: "server",
      },
      principle:
         "A check that runs on the machine it is checking can be switched off by that machine.",
      status: ["reported", "patched"],
      disclosure,
   },
   {
      id: "F.02",
      title: "Hit detection trusted a client raycast",
      claim: "My shot hit.",
      flow: "toServer",
      area: "combat",
      clientControl: "Redirecting one shared function landed shots the camera wasn’t aimed at.",
      trusted: "Counted the hit the client reported.",
      serverFix: "Recompute hits on the server from its own positions, with a lag allowance.",
      trustAssumption: "The client's own calculation of what a shot hit is correct.",
      before: {
         client: "Works out what the shot hit",
         server: "Applies the damage it is told about",
         messages: [{ from: "client", message: "Shot result: this target was hit" }],
         decides: "client",
      },
      after: {
         client: "Sends that it fired, and where it was looking",
         server: "Recomputes the shot from its own copy of every position, with a lag allowance",
         messages: [
            { from: "client", message: "Fired, with view direction and time" },
            { from: "server", message: "Hit or miss, decided on the server" },
         ],
         decides: "server",
      },
      principle: "Recompute outcomes on the server instead of accepting the client's result.",
      status: ["reported", "patched"],
      disclosure,
   },
   {
      id: "F.03",
      title: "Wall check worked around",
      claim: "Nothing was in the way.",
      flow: "toServer",
      area: "combat",
      clientControl:
         "Shifting the shot origin on the y-axis got past the shoot-through-walls check.",
      trusted: "Ran the wall check from wherever the client said the shot started.",
      serverFix: "Derive the line of fire on the server and run the wall check there.",
      trustAssumption: "The client reports honestly where a shot started.",
      before: {
         client: "Says where the shot started",
         server: "Runs the wall check from that starting point",
         messages: [{ from: "client", message: "Shot origin and direction" }],
         decides: "client",
      },
      after: {
         client: "Sends only that it fired",
         server: "Takes the origin from where the player actually is, then runs the wall check",
         messages: [
            { from: "client", message: "Fired" },
            { from: "server", message: "Line of fire derived and checked on the server" },
         ],
         decides: "server",
      },
      principle: "Never let the client supply an input the server already knows.",
      status: ["reported", "patched"],
      disclosure,
   },
   {
      id: "F.04",
      title: "Body rotation set by the client",
      claim: "I’m facing this way.",
      flow: "toServer",
      area: "movement",
      clientControl: "The client decided which way its character faced, without tripping flags.",
      trusted: "Turned the character to any angle, at any speed.",
      serverFix: "Cap how fast and how far rotation can change between updates.",
      trustAssumption: "Any facing the client reports is one a real player could reach.",
      before: {
         client: "Sets which way its character faces",
         server: "Applies the angle, however large the change",
         messages: [{ from: "client", message: "New facing angle" }],
         decides: "client",
      },
      after: {
         client: "Still sends its facing",
         server: "Caps how fast and how far the facing can change between updates",
         messages: [
            { from: "client", message: "New facing angle" },
            { from: "server", message: "Clamped to a reachable change" },
         ],
         decides: "server",
      },
      principle: "Bound how much a client may change between updates.",
      status: ["reported", "patched"],
      disclosure,
   },
   {
      id: "F.05",
      title: "Firing input automatable",
      claim: "I pulled the trigger.",
      flow: "toServer",
      area: "input",
      clientControl: "Nothing told a real trigger pull from a scripted one.",
      trusted: "Fired on every request, however inhumanly timed.",
      serverFix: "Flag reaction times and shot intervals that are too consistent.",
      trustAssumption: "Every fire request comes from a person.",
      before: {
         client: "Sends fire requests at any rhythm",
         server: "Fires on every request",
         messages: [{ from: "client", message: "Fire, fire, fire at machine-perfect intervals" }],
         decides: "client",
      },
      after: {
         client: "Sends fire requests as before",
         server: "Keeps timing statistics and sends accounts with too-consistent timing for review",
         messages: [
            { from: "client", message: "Fire" },
            { from: "server", message: "Fires, and records the timing" },
         ],
         decides: "server",
      },
      principle: "Judge behavior over time, not one request at a time.",
      status: ["reported", "patched"],
      disclosure,
   },
   {
      id: "F.06",
      title: "Every client knew where everyone was",
      claim: "I know where everyone is.",
      flow: "toClient",
      area: "rendering",
      clientControl: "Positions and health reached all clients, even behind walls.",
      trusted: "Sent every player’s position and health to everyone.",
      serverFix: "Interest management: only send what the player can see.",
      trustAssumption: "Clients will only draw what their player is allowed to see.",
      before: {
         client: "Receives everyone and decides what to draw",
         server: "Sends every player's position and health to every client",
         messages: [{ from: "server", message: "All positions and health, walls or not" }],
         decides: "client",
      },
      after: {
         client: "Draws what it receives",
         server: "Sends only the players this client could see",
         messages: [{ from: "server", message: "Only what is in view" }],
         decides: "server",
      },
      principle: "Send each client only what its player needs. Data never sent can't be drawn.",
      status: ["reported", "patched"],
      disclosure,
   },
];
