'use client';

import { useConversation } from "@/hooks/useConversation";
import { ChatWindow } from "@/components/ChatWindow";
import { AssistantSummary } from "@/components/AssistantSummary";
import { ProgressSteps } from "@/components/ProgressSteps";
import Image from "next/image";

export default function HomePage() {
  const { messages, send, state, suggestions, isPending, error } = useConversation();

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-slate-100 pb-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 pt-16 lg:flex-row">
        <section className="flex-1 space-y-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-xl">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center">
              <div className="flex-1 space-y-5">
                <p className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-medium uppercase tracking-wide text-brand-700">
                  Lakeside Dental · Virtual Reception
                </p>
                <h1 className="text-4xl font-semibold text-slate-900 leading-tight">
                  AI receptionist that books appointments while you care for patients.
                </h1>
                <p className="text-base text-slate-600">
                  Bright handles intake, checks availability, captures patient details,
                  and confirms visits in natural language. Clinicians receive a complete
                  summary without lifting a finger.
                </p>
                <ul className="grid gap-2 text-sm text-slate-600 md:grid-cols-2">
                  <li className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-brand-500" />
                    Real-time schedule coordination
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-brand-500" />
                    HIPAA-ready intake workflow
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-brand-500" />
                    Smart reminders & follow-ups
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-brand-500" />
                    Built to embed on your website
                  </li>
                </ul>
              </div>
              <div className="hidden h-48 w-48 flex-shrink-0 items-center justify-center overflow-hidden rounded-3xl bg-brand-100 shadow-inner lg:flex">
                <Image
                  src="https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=400&q=80"
                  alt="Dental clinic lobby"
                  width={192}
                  height={192}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <AssistantSummary state={state} />
            <ProgressSteps state={state} />
          </div>
        </section>
        <section className="flex-1 lg:max-w-[420px]">
          <ChatWindow
            messages={messages}
            onSend={send}
            suggestions={suggestions}
            isPending={isPending}
            error={error}
          />
        </section>
      </div>
    </main>
  );
}
