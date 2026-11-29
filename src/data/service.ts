import type { ServiceEntry } from "./types";

export const linkNyc = {
   program: "NYC DOE Workplace Challenge · with LinkNYC",
   period: "Mar–Apr 2026",
   title: "Security Analyst",
   brief: "Team project securing the public Wi-Fi on LinkNYC kiosks.",
   summary:
      "Six-week team project securing public Wi-Fi across 1,700+ kiosks. We ranked threats P0 to P3, built a five-layer defense, wrote incident-response playbooks and presented to an industry stakeholder.",
   kiosks: 1700,
   kiosksPerDot: 10,
   weeks: 6,
   stages: [
      { id: "rank", label: "Ranked threats", detail: "P0 to P3" },
      { id: "defend", label: "Built the defense", detail: "Five layers deep" },
      { id: "respond", label: "Wrote playbooks", detail: "Incident response" },
      { id: "present", label: "Presented", detail: "To an industry stakeholder" },
   ],
   frameworks: ["NIST", "ISO 27001", "IEC 62443", "OWASP IoT"],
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
         "Six-week team project on the public Wi-Fi across 1,700+ kiosks",
         "Ranked threats P0 to P3",
         "Built a five-layer defense benchmarked against NIST, ISO 27001, IEC 62443 and OWASP IoT",
         "Wrote incident-response playbooks and presented to an industry stakeholder",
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
