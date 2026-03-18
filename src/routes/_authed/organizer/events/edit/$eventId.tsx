import {createFileRoute, useNavigate} from "@tanstack/react-router";
import {EventWizard} from "#/components/organizer/wizard/EventWizard";
import type {EventFormData} from "#/types/organizer";
import {useOrganizerEventDetail, useUpdateEventFull} from "#/services/hook/queries/organizer.service";
import {LoadingState, ErrorState} from "#/components/states";
import {IdentificationMethodEnum, VoteTypeEnum} from "#/enums/user.enum";
import {notify} from "#/utils/toast/toast";

export const Route = createFileRoute("/_authed/organizer/events/edit/$eventId")({
  component: RouteComponent,
});

function RouteComponent() {
  const {eventId} = Route.useParams();
  const navigate = useNavigate();
  const {data, isLoading, error} = useOrganizerEventDetail(eventId);
  const updateEventFull = useUpdateEventFull(eventId);

  if (isLoading) return <LoadingState />;
  if (error || !data) return <ErrorState />;

  const {event, categories, nomineesForEdit} = data;

  // Map server data to wizard form shape
  const initialData: Partial<EventFormData> = {
    step1: {
      name: event.name,
      description: event.description ?? "",
      slug: event.slug,
      emoji: event.emoji,
      location: event.location ?? "",
      votingOpenAt: event.votingOpenAt,
      votingCloseAt: event.votingCloseAt,
      ceremonyAt: event.ceremonyAt ?? "",
    },
    step2: {
      categories: categories.map((cat) => ({
        id: String(cat.id),
        name: cat.name,
        description: cat.description ?? "",
        emoji: cat.icon,
        active: cat.active,
        order: cat.order,
      })),
    },
    step3: {
      nominees: nomineesForEdit,
    },
    step4: {
      voteType: event.settings.paidVotes ? VoteTypeEnum.PAID : VoteTypeEnum.FREE,
      pricePerVote: event.settings.pricePerVote ?? 100,
      requireAccount: event.settings.requireAccount ?? false,
      identificationMethod: IdentificationMethodEnum.EMAIL,
      juryEnabled: event.settings.jury ?? false,
      juryWeight: event.settings.juryWeight ?? 50,
      publicResults: event.settings.publicResults,
    },
  };

  const handleSubmit = (values: EventFormData) => {
    updateEventFull.mutate(
      {
        eventId,
        step1: values.step1,
        step2: values.step2,
        step3: values.step3,
        step4: values.step4,
      },
      {
        onSuccess: () => {
          notify("Événement mis à jour !");
          void navigate({to: "/organizer/events/details/$eventId", params: {eventId}});
        },
        onError: (err: any) => {
          notify(err?.message ?? "Une erreur est survenue.", {type: "error"});
        },
      },
    );
  };

  return (
    <EventWizard
      mode="edit"
      initialData={initialData}
      onSubmit={handleSubmit}
      isSubmitting={updateEventFull.isPending}
      currentEventId={eventId}
    />
  );
}
