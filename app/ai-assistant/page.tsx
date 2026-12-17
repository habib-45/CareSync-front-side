import type { Metadata } from "next";
import { AiAssistantClient } from "@/components/ai/ai-assistant-client";

export const metadata: Metadata = {
  title: "AI Health Assistant",
  description:
    "Describe your symptoms and get department guidance, red-flag checks and matched verified specialists at Fouad Al-Khateeb Hospital, Cox's Bazar.",
};

export default function AiAssistantPage() {
  return <AiAssistantClient />;
}
