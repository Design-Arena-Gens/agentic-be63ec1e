import { format } from "date-fns";
import { AppointmentState } from "@/lib/types";

interface AssistantSummaryProps {
  state?: AppointmentState;
}

export function AssistantSummary({ state }: AssistantSummaryProps) {
  if (!state) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
        <h3 className="text-sm font-semibold text-slate-900">
          Appointment Summary
        </h3>
        <p className="mt-3 text-sm text-slate-500">
          Share the patient details, preferred time, and reason for the visit.
          Bright will handle the rest.
        </p>
      </div>
    );
  }

  const items: { label: string; value?: string }[] = [
    { label: "Patient", value: state.patientName },
    {
      label: "Contact",
      value:
        state.contactPreference && state.contactValue
          ? `${state.contactPreference === "phone" ? "Phone" : "Email"} · ${
              state.contactValue
            }`
          : undefined
    },
    {
      label: "Reason",
      value: state.reason
    },
    {
      label: "Preferred time",
      value:
        state.preferredDate && state.preferredTime
          ? `${format(new Date(state.preferredDate), "EEEE, MMMM d")} · ${
              state.preferredTime
            }`
          : undefined
    },
    state.confirmedSlot
      ? {
          label: "Confirmed",
          value: `${format(
            new Date(state.confirmedSlot.dateISO),
            "EEEE, MMM d · h:mm a"
          )}`
        }
      : undefined
  ].filter(Boolean) as { label: string; value?: string }[];

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
      <h3 className="text-sm font-semibold text-slate-900">
        Appointment Summary
      </h3>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <div key={item.label} className="flex items-start justify-between">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
              {item.label}
            </span>
            <span className="max-w-[65%] text-sm text-slate-700 text-right">
              {item.value ?? "Pending"}
            </span>
          </div>
        ))}
      </div>
      <StatusBadge state={state} />
    </div>
  );
}

function StatusBadge({ state }: { state: AppointmentState }) {
  const statusMap: Record<
    AppointmentState["status"],
    { label: string; className: string }
  > = {
    collecting: {
      label: "Collecting Details",
      className: "bg-brand-50 text-brand-700 border border-brand-100"
    },
    confirming: {
      label: "Awaiting Confirmation",
      className: "bg-amber-50 text-amber-700 border border-amber-200"
    },
    completed: {
      label: "Appointment Scheduled",
      className: "bg-emerald-50 text-emerald-700 border border-emerald-200"
    }
  };

  const { label, className } = statusMap[state.status] ?? statusMap.collecting;

  return (
    <p
      className={`mt-6 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${className}`}
    >
      {label}
    </p>
  );
}
