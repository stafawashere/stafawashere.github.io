import type { EducationRecord, School, SkillGroup } from "./types";

export const education: EducationRecord[] = [
   {
      id: "hsat",
      name: "High School of Arts and Technology",
      shortName: "HS of Arts and Technology",
      period: "Class of 2027",
      classYear: 2027,
      summary:
         "AP exams: Computer Science Principles 4, Precalculus 4, US History 4. Cumulative average 82.96 (weighted); junior spring 89.46, my strongest term.",
      details: [
         "AP Computer Science Principles: 4",
         "AP Precalculus: 4",
         "AP US History: 4",
         "Cumulative average 82.96 (weighted); junior spring 89.46, my strongest term",
      ],
   },
   {
      id: "bmcc",
      name: "Borough of Manhattan Community College",
      shortName: "BMCC",
      program: "FutureReady NYC dual enrollment",
      period: "Sep 2025–May 2027 · FutureReady NYC dual enrollment",
      start: "2025-09",
      end: "2027-05",
      summary:
         "CSC 101, Principles of Information and Computer Science: grade 100. AP Computer Science A in progress.",
      details: [
         "CSC 101, Principles of Information and Computer Science: grade 100",
         "AP Computer Science A in progress",
      ],
   },
];

export const schools: School[] = education.map(({ name, period, summary }) => ({
   name,
   period,
   summary,
}));

export const skills: SkillGroup[] = [
   { label: "Languages", items: ["Python", "TypeScript", "JavaScript", "Lua (Roblox)", "SQL"] },
   {
      label: "Tools",
      items: [
         "PyTorch",
         "Stable Diffusion",
         "React",
         "Next.js",
         "Node.js",
         "Express",
         "Prisma",
         "PostgreSQL",
         "SQLite",
         "Socket.IO",
         "Tailwind CSS",
         "Git",
      ],
   },
   {
      label: "Areas",
      items: [
         "Reverse engineering",
         "game security and anti-cheat",
         "WebSocket and REST APIs",
         "computational experiments on perception",
      ],
   },
   { label: "Spoken", items: ["English", "Bengali (fluent)"] },
];
