import type { AnalysisResult } from "@/workers/analysisWorker/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../ui/card";
import { Separator } from "../../ui/separator";

export type ConversationInsightsCardProps = {
  className?: string;
} & Pick<
  AnalysisResult["chat"],
  | "averageConversationDuration"
  | "averageConversationLength"
  | "averageConversationUserCount"
  | "conversationCount"
>;

export function ConversationInsightsCard({
  averageConversationDuration,
  averageConversationLength,
  averageConversationUserCount,
  conversationCount,
  className,
}: ConversationInsightsCardProps) {
  const numberFormatter = new Intl.NumberFormat("default", {
    maximumFractionDigits: 1,
  });

  return (
    <Card className={`pt-0 h-full flex flex-col ${className}`}>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-6 sm:flex-row flex-shrink-0">
        <div className="grid flex-1 gap-1">
          <CardTitle>Conversation insights</CardTitle>
          <CardDescription>
            Conversations are sequences of messages where each message is sent
            within 15 minutes of the previous one.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-1 min-h-0 space-y-6">
        <div className="text-center space-y-2">
          <div className="text-4xl font-bold">
            {numberFormatter.format(conversationCount)}
          </div>
          <p className="text-sm text-muted-foreground">Total Conversations</p>
        </div>
        <Separator />
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-8">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">
                Average conversation duration (minutes)
              </span>
            </div>
            <div className="text-right">
              <div className="font-semibold">
                {numberFormatter.format(averageConversationDuration)}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between gap-8">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">
                Average conversation length
              </span>
            </div>
            <div className="text-right">
              <div className="font-semibold">
                {numberFormatter.format(averageConversationLength)}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between gap-8">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">
                Average users per conversation
              </span>
            </div>
            <div className="text-right">
              <div className="font-semibold">
                {numberFormatter.format(averageConversationUserCount)}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
