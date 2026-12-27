import { createFileRoute } from "@tanstack/react-router";
import { decodeTheme } from "@/lib/theme-generator/codec";
import { themeRegistryItem } from "@/lib/theme-generator/output";

// `shadcn add https://ui.nekode.id/r/theme/<code>.json` installs a theme made
// on /theme-generator. The code holds the whole theme, so nothing is stored.
export const Route = createFileRoute("/r/theme/$file")({
  server: {
    handlers: {
      GET: ({ params }) => {
        const theme = decodeTheme(params.file.replace(/\.json$/, ""));
        if (!theme) return new Response("Not found", { status: 404 });
        return Response.json(themeRegistryItem(theme), {
          headers: { "Access-Control-Allow-Origin": "*" },
        });
      },
    },
  },
});
