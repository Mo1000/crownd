// Server function to fetch active events
import {createServerFn} from "@tanstack/react-start";
import {EventStatusEnum} from "#/enums/event.enum.ts";

export  const getActivePublicEvents = createServerFn({ method: "GET" }).handler(async () => {
  const {getEm,Event} = await import("#/lib/db");

  const em = await getEm();
  const events = await em.find(
    Event,
    {
      status: { $in: [EventStatusEnum.ACTIVE, EventStatusEnum.CLOSED] },
    },
    {
      orderBy: { votingOpenAt: "DESC" },
      limit: 50,
    }
  );
  return events.map((event) => ({
    id: event.id,
    name: event.name,
    slug: event.slug,
    description: event.description,
    bannerUrl: event.bannerUrl,
    logoUrl: event.logoUrl,
    status: event.status,
    votingOpenAt: event.votingOpenAt.toString(),
    votingCloseAt: event.votingCloseAt.toString(),
    ceremonyAt: event.ceremonyAt?.toString(),
  }));
});
