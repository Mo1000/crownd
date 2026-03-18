import {createFileRoute, useNavigate} from "@tanstack/react-router";
import {EventWizard} from "#/components/organizer/wizard/EventWizard";
import type {EventFormData} from "#/types/organizer";
import {useCreateEvent, useOrganizerCreditBalance} from "#/services/hook/queries/organizer.service";
import {notify} from "#/utils/toast/toast";

export const Route = createFileRoute("/_authed/organizer/events/new")({
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  const createEvent = useCreateEvent();
  const {data: creditData} = useOrganizerCreditBalance();

  const handleSubmit = (values: EventFormData) => {
    createEvent.mutate(
      {
        step1: values.step1,
        step2: values.step2,
        step3: values.step3,
        step4: values.step4,
      },
      {
        onSuccess: ({eventId}) => {
          notify("Événement créé avec succès !");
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
      mode="create"
      onSubmit={handleSubmit}
      isSubmitting={createEvent.isPending}
      userCredits={creditData?.creditBalance ?? 0}
    />
  );
}
