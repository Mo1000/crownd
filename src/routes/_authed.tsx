import { ensureSession } from "#/lib/servers/auth/auth";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed")({
  beforeLoad: async ({ context }) => {
    const session = context.session;
    const user = await ensureSession(session);
    return { user };
  },
});
