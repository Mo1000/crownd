import { ensureSession } from "#/lib/servers/auth/auth";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed")({
  beforeLoad: async ({ context }) => {
    const sessionFromRoot = context.session;
    const session = await ensureSession({ data: sessionFromRoot });
    return { session };
  },
});
