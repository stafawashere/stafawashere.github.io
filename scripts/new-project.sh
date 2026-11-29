#!/usr/bin/env bash
# Print the next free project id and a stub to paste into the projects array in src/data/projects.ts.
# The fields follow the Project type in src/data/types.ts. caseStudy, team and image are optional.
source "$(dirname "$0")/_common.sh"

name="${1:-Project name}"
slug="$(printf "%s" "$name" | tr "[:upper:]" "[:lower:]" | tr -cs "a-z0-9" "-" | sed "s/^-//; s/-$//")"
last="$(grep -o 'PRJ-[0-9]*' src/data/projects.ts | sort -t- -k2 -n | tail -1 | cut -d- -f2)"
next="$(printf "PRJ-%02d" $((10#$last + 1)))"
month="$(date +"%b %Y")"
start="$(date +"%Y-%m")"

cat <<STUB
   {
      id: "$next",
      slug: "$slug",
      name: "$name",
      tier: "supporting",
      capabilities: ["systems"],
      discipline: "Developer tooling",
      kind: "Kind of project",
      summary: "One or two sentences on what it does and why.",
      role: "What I did on it.",
      period: "$month",
      start: "$start",
      stack: ["TypeScript"],
      evidence: [{ label: "Measured result", value: "Value" }],
      links: [{ label: "Source", href: github("$slug"), kind: "source" }],
      url: github("$slug"),
      concept: "How the project is presented on the site.",
   },
STUB
