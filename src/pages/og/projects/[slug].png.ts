import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";
import { pngResponse, renderCard } from "../../../utils/og";

export const getStaticPaths = (async () => {
  const projects = await getCollection("projects", ({ data }) => !data.draft);
  return projects.map((project) => ({ params: { slug: project.id }, props: { project } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { project } = props as Awaited<ReturnType<typeof getStaticPaths>>[number]["props"];
  const png = await renderCard({
    kicker: "项目",
    title: project.data.title,
    description: project.data.summary,
    stamp: project.data.stack.slice(0, 3).join(" / "),
  });
  return pngResponse(png);
};
