import type { Finding } from "./types";

export const allusion = {
   period: "Jul 2025–Mar 2026",
   hoursPerWeek: 10,
   headline: "The server let the client tell it what happened.",
   context: "Client-side research on Rivals, a competitive Roblox shooter.",
   writeupUrl: "https://github.com/stafawashere/Allusion",
   disclosure:
      "All six reported to the Rivals developers and patched before the research went public",
};

export const findings: Finding[] = [
   {
      id: "F.01",
      title: "Anti-cheat reachable from the client",
      claim: "All clear.",
      flow: "toServer",
      clientControl:
         "Its report functions sat in the garbage collector, so a modified client could intercept its own reports.",
      trusted: "Heard nothing back and took the silence as a clean client.",
      serverFix:
         "Treat client anti-cheat as a speed bump. The checks that matter run on the server.",
   },
   {
      id: "F.02",
      title: "Hit detection trusted a client raycast",
      claim: "My shot hit.",
      flow: "toServer",
      clientControl: "Redirecting one shared function landed shots the camera wasn’t aimed at.",
      trusted: "Counted the hit the client reported.",
      serverFix: "Recompute hits on the server from its own positions, with a lag allowance.",
   },
   {
      id: "F.03",
      title: "Wall check worked around",
      claim: "Nothing was in the way.",
      flow: "toServer",
      clientControl:
         "Shifting the shot origin on the y-axis got past the shoot-through-walls check.",
      trusted: "Ran the wall check from wherever the client said the shot started.",
      serverFix: "Derive the line of fire on the server and run the wall check there.",
   },
   {
      id: "F.04",
      title: "Body rotation set by the client",
      claim: "I’m facing this way.",
      flow: "toServer",
      clientControl: "The client decided which way its character faced, without tripping flags.",
      trusted: "Turned the character to any angle, at any speed.",
      serverFix: "Cap how fast and how far rotation can change between updates.",
   },
   {
      id: "F.05",
      title: "Firing input automatable",
      claim: "I pulled the trigger.",
      flow: "toServer",
      clientControl: "Nothing told a real trigger pull from a scripted one.",
      trusted: "Fired on every request, however inhumanly timed.",
      serverFix: "Flag reaction times and shot intervals that are too consistent.",
   },
   {
      id: "F.06",
      title: "Every client knew where everyone was",
      claim: "I know where everyone is.",
      flow: "toClient",
      clientControl: "Positions and health reached all clients, even behind walls.",
      trusted: "Sent every player’s position and health to everyone.",
      serverFix: "Interest management: only send what the player can see.",
   },
];
