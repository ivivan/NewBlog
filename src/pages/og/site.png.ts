import type { APIRoute } from "astro";
import { homeContent, siteConfig } from "../../config/content";
import { pngResponse, renderCard } from "../../utils/og";

// Default card for pages without their own (home, about, lists).
export const GET: APIRoute = async () =>
  pngResponse(
    await renderCard({
      kicker: "AI · 风控 · 投资研究",
      title: homeContent.title,
      description: siteConfig.description,
    }),
  );
