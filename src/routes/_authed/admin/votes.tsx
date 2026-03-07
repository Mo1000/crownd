import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/admin/votes")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div>
      Hello "/_authed/admin/vote"
      <div className='text-tertiary'>amos</div>
    </div>
  );
}
