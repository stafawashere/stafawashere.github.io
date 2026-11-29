import type { ServiceEntry } from "./types";

export const linkNyc = {
   program: "NYC DOE Workplace Challenge · with LinkNYC",
   period: "Mar–Apr 2026",
   title: "Student team, security track",
   summary:
      "A six-week student team challenge on securing the public Wi-Fi across 1,700+ LinkNYC kiosks. We ranked threats P0 to P3, proposed a five-layer defense plan, wrote incident-response playbooks and presented the plan to an industry stakeholder.",
   weeks: 6,
   points: [
      "We ranked threats P0 to P3",
      "We proposed a five-layer defense plan, mapped to NIST, ISO 27001, IEC 62443 and OWASP IoT",
      "We wrote incident-response playbooks",
      "We presented the plan to an industry stakeholder",
   ],
};

export const muna = {
   title: "MUNA Manhattan Youth",
   role: "Associate member",
   period: "2022–present",
   hoursPerWeek: 4,
   summary:
      "Plan weekly youth gatherings with the chapter president, run monthly events and record donations. I mentor 20 younger members, and helped renovate the chapter’s first Manhattan masjid before its opening for 50+ people.",
   mentees: 20,
   openingAttendance: "50+",
};

export const family = {
   title: "Family responsibilities",
   role: "Bengali-speaking household",
   period: "Ongoing",
   hoursPerWeek: 15,
   summary:
      "I handle English-language paperwork for a Bengali-speaking household (taxes, work filings, medical appointments, lease and bills) and care for a younger brother and grandmother.",
   paperwork: ["Taxes", "Work filings", "Medical", "Lease", "Bills"],
   caredFor: ["Younger brother", "Grandmother"],
};

export const service: ServiceEntry[] = [
   {
      id: "linknyc",
      title: linkNyc.program,
      role: linkNyc.title,
      period: linkNyc.period,
      summary: linkNyc.summary,
      isTeamWork: true,
      points: [
         "Six-week student team challenge on the public Wi-Fi across 1,700+ kiosks",
         ...linkNyc.points,
      ],
   },
   {
      id: "muna",
      title: muna.title,
      role: muna.role,
      period: muna.period,
      hoursPerWeek: muna.hoursPerWeek,
      summary: muna.summary,
      isTeamWork: true,
      points: [
         "Plan weekly youth gatherings with the chapter president",
         "Run monthly events and record donations",
         "Mentor 20 younger members",
         "Helped renovate the chapter’s first Manhattan masjid before its opening for 50+ people",
      ],
   },
   {
      id: "family",
      title: family.title,
      role: family.role,
      titleOnly: true,
      period: family.period,
      hoursPerWeek: family.hoursPerWeek,
      summary: family.summary,
      isTeamWork: false,
      points: [
         "English-language paperwork: taxes, work filings, medical appointments, lease and bills",
         "Care for a younger brother and grandmother",
      ],
   },
];
