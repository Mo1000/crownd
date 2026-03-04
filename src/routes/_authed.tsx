import { getUser } from "#/lib/servers/auth/auth";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed")({
  beforeLoad: async () => {
    const user = await getUser();
    return { user };
  },
});
