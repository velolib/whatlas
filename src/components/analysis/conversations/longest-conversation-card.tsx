import type { chatAnalysisType } from "@/workers/analysisWorker/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../ui/card";
import { ChatDisplay } from "../../chat-display";
import { formatDateLong } from "@/lib/utils";

export type LongestConversationCardProps = {
  longestConversation: chatAnalysisType["longestConversation"];
  firstPerson?: string;
  className?: string;
};

export function LongestConversationCard({
  longestConversation,
  firstPerson,
  className,
}: LongestConversationCardProps) {
  const numberFormatter = new Intl.NumberFormat("default", {
    maximumFractionDigits: 1,
  });

  return (
    <Card className={`pt-0 flex flex-col pb-0 gap-0 ${className}`}>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-6 sm:flex-row flex-shrink-0">
        <div className="grid flex-1 gap-1">
          <CardTitle>Highlight of longest conversation</CardTitle>
          <CardDescription>
            {`Between ${formatDateLong(new Date(longestConversation.start))} and ${formatDateLong(new Date(longestConversation.end))}, there were ${numberFormatter.format(longestConversation.messages.length)} messages sent.`}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-1 min-h-0 pt-0 overflow-y-auto px-0">
        <ChatDisplay
          messages={longestConversation.messages}
          users={Array.from(longestConversation.users)}
          firstPerson={firstPerson}
          className="h-full px-4"
        />
      </CardContent>
    </Card>
  );
}
