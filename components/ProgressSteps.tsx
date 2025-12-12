import clsx from "clsx";
import { AppointmentState } from "@/lib/types";

const steps = [
  { id: "patient", label: "Patient details" },
  { id: "contact", label: "Contact method" },
  { id: "reason", label: "Visit reason" },
  { id: "time", label: "Preferred schedule" },
  { id: "confirm", label: "Confirm appointment" }
] as const;

interface ProgressStepsProps {
  state?: AppointmentState;
}

export function ProgressSteps({ state }: ProgressStepsProps) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
      <h3 className="text-sm font-semibold text-slate-900">
        Intake Progress
      </h3>
      <ol className="mt-4 space-y-3">
        {steps.map((step, index) => {
          const complete = isStepComplete(step.id, state);
          const active = !complete && isCurrentStep(index, state);
          return (
            <li
              key={step.id}
              className={clsx(
                "flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm transition",
                complete
                  ? "border-emerald-100 bg-emerald-50 text-emerald-700"
                  : active
                  ? "border-brand-200 bg-brand-50 text-brand-800"
                  : "border-slate-200 bg-white text-slate-500"
              )}
            >
              <span
                className={clsx(
                  "mt-0.5 inline-flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                  complete
                    ? "bg-emerald-600 text-white"
                    : active
                    ? "bg-brand-600 text-white"
                    : "bg-slate-200 text-slate-600"
                )}
              >
                {index + 1}
              </span>
              <span>{step.label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function isStepComplete(stepId: typeof steps[number]["id"], state?: AppointmentState) {
  if (!state) return false;
  switch (stepId) {
    case "patient":
      return Boolean(state.patientName);
    case "contact":
      return Boolean(state.contactValue);
    case "reason":
      return Boolean(state.reason);
    case "time":
      return Boolean(state.proposedSlots?.length || state.confirmedSlot);
    case "confirm":
      return state.status === "completed";
    default:
      return false;
  }
}

function isCurrentStep(index: number, state?: AppointmentState) {
  if (!state) return index === 0;
  const completedCount = steps.reduce((acc, step) => {
    return acc + (isStepComplete(step.id, state) ? 1 : 0);
  }, 0);
  return completedCount === index;
}
