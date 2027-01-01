import type { APIRoute, GetStaticPaths } from "astro";
import { movedPages, redirectPage } from "@/lib/seo";

export const getStaticPaths: GetStaticPaths = () =>
   Object.entries(movedPages).map(([from, to]) => ({
      params: { slug: from.replace("/projects/", "") },
      props: { target: to },
   }));

export const GET: APIRoute<{ target: string }> = ({ props }) =>
   new Response(redirectPage(props.target), {
      headers: { "Content-Type": "text/html; charset=utf-8" },
   });
