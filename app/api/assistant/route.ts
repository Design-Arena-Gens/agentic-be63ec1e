import { NextResponse } from "next/server";
import {
  AppointmentSlot,
  AppointmentState,
  AssistantResponse,
  Message
} from "@/lib/types";
import {
  buildAssistantMessage,
  createInitialState,
  extractDate,
  extractName,
  extractTime,
  generateAvailableSlots,
  isSlotStillValid,
  nextPrompt,
  selectContactPreference,
  slotMatchesUserSelection
} from "@/lib/assistant";
import { addDays, format, set } from "date-fns";

interface AssistantRequest {
  messages: Message[];
  state?: AppointmentState;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AssistantRequest;
    const { messages = [], state } = body;

    if (!Array.isArray(messages)) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const latestUser = [...messages].reverse().find((m) => m.role === "user");
    let currentState: AppointmentState = state
      ? { ...createInitialState(), ...state }
      : createInitialState();

    if (!messages.length || !latestUser) {
      const greeting = [
        "Hello! I'm Bright, your virtual receptionist at Lakeside Dental.",
        "I can help you schedule appointments, share availability, and answer basic questions about our services."
      ].join(" ");

      const response: AssistantResponse = {
        message: buildAssistantMessage(
          `${greeting} ${nextPrompt(currentState)}`
        ),
        state: currentState,
        suggestions: [
          "I'd like to book a cleaning",
          "I have tooth pain and need the next available time",
          "Do you have evening appointments?"
        ]
      };
      return NextResponse.json(response);
    }

    const text = latestUser.content.trim();

    if (
      currentState.status === "completed" &&
      /(new|another|change)/i.test(text)
    ) {
      currentState = createInitialState();
    }

    const replyParts: string[] = [];

    if (!currentState.patientName) {
      const name = extractName(text) ?? guessNameFromFallback(text);
      if (name) {
        currentState.patientName = name;
        replyParts.push(`Thanks, ${name}. Nice to meet you!`);
      } else {
        return respondWith(currentState, "I'd love to help. May I have the patient's full name?", [
          "My name is Jordan Smith",
          "This is for my daughter, Ava"
        ]);
      }
    }

    if (!currentState.contactValue) {
      const contact = selectContactPreference(text);
      if (contact) {
        currentState.contactPreference = contact.preference;
        currentState.contactValue = contact.value;
        replyParts.push(
          `Great, I'll reach you at ${contact.value} if we need anything.`
        );
      } else if (!latestUser.content.match(CONTACT_REGEX_SAFE)) {
        return respondWith(
          currentState,
          "What is the best phone number or email address for appointment reminders?",
          [
            "Here's my phone: 312-555-1122",
            "Email me at patient@example.com"
          ]
        );
      }
    }

    if (!currentState.reason) {
      const reason = extractReason(text);
      if (reason) {
        currentState.reason = reason;
        replyParts.push(`Got it — I'll note that this is for ${reason}.`);
      } else {
        return respondWith(
          currentState,
          "What brings you in? We offer cleanings, fillings, whitening consults, and more.",
          [
            "It's for a routine cleaning",
            "I chipped a tooth and need to be seen"
          ]
        );
      }
    }

    if (!currentState.preferredDate || !currentState.preferredTime) {
      const extractedDate = extractDate(text);
      const extractedTime = extractTime(text);

      if (extractedDate) {
        currentState.preferredDate = extractedDate.toISOString();
      }

      if (extractedTime) {
        currentState.preferredTime = formatTime(extractedTime.hour, extractedTime.minute);
      }

      if (!currentState.preferredDate || !currentState.preferredTime) {
        return respondWith(
          currentState,
          "When works best for you? Please share a preferred day and time.",
          [
            "This Friday around 10am",
            "Next Tuesday afternoon"
          ]
        );
      }
    }

    if (!currentState.proposedSlots?.length) {
      const preferredDate = new Date(currentState.preferredDate!);
      const [hour, minute] = currentState.preferredTime!
        .split(":")
        .map((val) => parseInt(val, 10));
      const base = set(preferredDate, { hours: hour, minutes: minute });
      const slots = generateAvailableSlots(base, 3);
      currentState.proposedSlots = slots;

      const formattedSlots = slots
        .map((slot) => {
          const slotDate = new Date(slot.dateISO);
          return `${format(slotDate, "EEEE MMM d")} at ${slot.time}`;
        })
        .join(", ");

      replyParts.push(
        `Here are the closest openings: ${formattedSlots}. Let me know which one works best or ask for more options.`
      );
      return respondWith(currentState, replyParts.join(" "), buildSlotSuggestions(slots));
    }

    if (!currentState.confirmedSlot && currentState.proposedSlots?.length) {
      const picked = currentState.proposedSlots.find((slot) =>
        slotMatchesUserSelection(slot, text)
      );

      if (picked && isSlotStillValid(picked, new Date(currentState.preferredDate!))) {
        currentState.confirmedSlot = picked;
        currentState.status = "completed";
        const confirmedDate = new Date(picked.dateISO);
        replyParts.push(
          `Perfect! I've reserved ${format(confirmedDate, "EEEE, MMMM d 'at' h:mm a")} for ${currentState.patientName}.`
        );
        replyParts.push(
          `We'll send a reminder to ${currentState.contactValue}. Please arrive 10 minutes early to complete any paperwork.`
        );
        return respondWith(currentState, replyParts.join(" "), [
          "Add this to my calendar",
          "Can I reschedule?",
          "What should I bring?"
        ]);
      }

      if (/later|different|another/i.test(text)) {
        const lastSlotDate = new Date(
          currentState.proposedSlots[currentState.proposedSlots.length - 1].dateISO
        );
        const nextBase = addDays(lastSlotDate, 1);
        const moreSlots = generateAvailableSlots(nextBase, 3);
        currentState.proposedSlots = moreSlots;
        replyParts.push(
          `No problem. Here are a few more times: ${moreSlots
            .map((slot) => {
              const slotDate = new Date(slot.dateISO);
              return `${format(slotDate, "EEEE MMM d")} at ${slot.time}`;
            })
            .join(", ")}.`
        );
        return respondWith(currentState, replyParts.join(" "), buildSlotSuggestions(moreSlots));
      }

      return respondWith(
        currentState,
        "I didn't catch which time you'd like. Could you pick one of the options or ask for different availability?",
        buildSlotSuggestions(currentState.proposedSlots)
      );
    }

    if (currentState.status === "completed") {
      replyParts.push(
        "You're all set! If you need to make changes or schedule for another patient, let me know."
      );
      return respondWith(currentState, replyParts.join(" "), [
        "Schedule another appointment",
        "Reschedule my visit",
        "What are your office hours?"
      ]);
    }

    return respondWith(currentState, nextPrompt(currentState));
  } catch (error) {
    console.error("Assistant error", error);
    return NextResponse.json(
      {
        error: "Something went wrong. Please try again in a moment."
      },
      { status: 500 }
    );
  }
}

const CONTACT_REGEX_SAFE =
  /\b(?:\+?\d{1,3}[-\s.]?)?(?:\(?\d{3}\)?[-\s.]?)?\d{3}[-\s.]?\d{4}\b|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/;

function respondWith(
  state: AppointmentState,
  content: string,
  suggestions?: string[]
) {
  const response: AssistantResponse = {
    message: buildAssistantMessage(content),
    state,
    suggestions
  };
  return NextResponse.json(response);
}

function extractReason(text: string): string | undefined {
  const normalized = text.toLowerCase();
  if (
    /(clean|checkup|maintenance|hygiene|prophy|exam)/.test(normalized)
  ) {
    return "a routine cleaning";
  }
  if (/(whiten|cosmetic|smile)/.test(normalized)) {
    return "a whitening consultation";
  }
  if (/(pain|ache|hurt|sensitive|toothache|emergency)/.test(normalized)) {
    return "to address tooth pain";
  }
  if (/(filling|cavity|broken|chip)/.test(normalized)) {
    return "a restorative visit";
  }
  if (/(invisalign|aligner|braces|orthodontic)/.test(normalized)) {
    return "an orthodontic consultation";
  }
  if (normalized.length > 15) {
    return text.trim();
  }
  return undefined;
}

function formatTime(hour: number, minute: number): string {
  return `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
}

function guessNameFromFallback(text: string): string | undefined {
  const words = text
    .replace(/[^a-zA-Z\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 1 && /^[A-Z][a-z]+$/.test(capitalize(words[0]))) {
    return capitalize(words[0]);
  }
  if (words.length === 2) {
    const [first, second] = words;
    if (/^[A-Z][a-z]+$/i.test(first) && /^[A-Z][a-z]+$/i.test(second)) {
      return `${capitalize(first)} ${capitalize(second)}`;
    }
  }
  return undefined;
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function buildSlotSuggestions(slots: AppointmentSlot[]): string[] {
  return slots.map((slot) => {
    const slotDate = new Date(slot.dateISO);
    return `Let's do ${format(slotDate, "EEEE MMM d")} at ${slot.time}`;
  });
}
