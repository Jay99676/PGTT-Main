import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { site } from "@/config/site";
import { Suspense } from "react";
import { AssistantChat } from "@/components/portal/assistant-chat";
import { PageTitle, Skeleton } from "@/components/portal/portal-ui";
import { getMyChatTranscript } from "@/lib/data";

export const metadata: Metadata = { title: "AI assistant" };

export default function AssistantPage() {
  if (!site.features.aiTools) notFound(); // AI tools are "coming soon": see src/config/site.ts
  return (
    <>
      <PageTitle
        title="AI manufacturing assistant"
        subtitle="Ask about processes, materials, tolerances, finishes or how to prepare a quote."
      />
      <Suspense fallback={<Skeleton lines={2} />}>
        <ChatWithHistory />
      </Suspense>
    </>
  );
}

async function ChatWithHistory() {
  const transcript = await getMyChatTranscript();
  return <AssistantChat initialMessages={transcript} />;
}
