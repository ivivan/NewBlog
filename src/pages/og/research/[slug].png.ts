import type { APIRoute, GetStaticPaths } from "astro";
import { categoryOf, getNotes } from "../../../utils/research";
import { formatDate } from "../../../utils/reading";
import { pngResponse, renderCard } from "../../../utils/og";

export const getStaticPaths = (async () => {
  const notes = await getNotes();
  return notes.map((note) => ({ params: { slug: note.id }, props: { note } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { note } = props as Awaited<ReturnType<typeof getStaticPaths>>[number]["props"];
  const png = await renderCard({
    kicker: `研究笔记 · ${categoryOf(note.data.category).name}`,
    title: note.data.title,
    description: note.data.description,
    stamp: formatDate(note.data.date),
  });
  return pngResponse(png);
};
