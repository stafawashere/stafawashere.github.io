import type { APIRoute } from "astro";
import { fieldNotes, runs, type RunFrame } from "@/data/research/runs";

const columns = Object.keys(fieldNotes) as (keyof RunFrame)[];

function escapeCell(value: string | number): string {
   const text = String(value);
   const needsQuotes = /[",\n]/.test(text);

   return needsQuotes ? `"${text.replace(/"/g, '""')}"` : text;
}

export const GET: APIRoute = () => {
   const header = ["seed", ...columns].join(",");
   const lines = runs.flatMap((run) =>
      run.frames.map((row) =>
         [run.seed, ...columns.map((column) => row[column])].map(escapeCell).join(","),
      ),
   );
   const body = `${[header, ...lines].join("\n")}\n`;

   return new Response(body, {
      headers: { "Content-Type": "text/csv; charset=utf-8" },
   });
};
