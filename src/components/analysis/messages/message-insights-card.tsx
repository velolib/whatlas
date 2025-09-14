import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { chatAnalysisType } from "@/workers/analysisWorker/types";

export type MessageInsightsCardProps = {
  chat: chatAnalysisType;
  className?: string;
};

export function MessageInsightsCard({
  chat,
  className,
}: MessageInsightsCardProps) {
  const numberFormatter = new Intl.NumberFormat("default", {
    maximumFractionDigits: 1,
  });

  return (
    <Card className={`pt-0 h-full flex flex-col ${className}`}>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-6 sm:flex-row flex-shrink-0">
        <div className="grid flex-1 gap-1">
          <CardTitle>Message insights</CardTitle>
          <CardDescription>Insights from your chat data</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-1 min-h-0 space-y-6">
        <div className="text-center space-y-2">
          <div className="text-4xl font-bold">
            {numberFormatter.format(chat.messageCount)}
          </div>
          <p className="text-sm text-muted-foreground">Total Messages</p>
        </div>
        <Separator />
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-8">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">
                Average messages per day
              </span>
            </div>
            <div className="text-right">
              <div className="font-semibold">
                {numberFormatter.format(
                  chat.messageCount / chat.messagesPerDay.length,
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between gap-8">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Media sent</span>
            </div>
            <div className="text-right">
              <div className="font-semibold">
                {numberFormatter.format(chat.mediaCount)}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between gap-8">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Deleted messages</span>
            </div>
            <div className="text-right">
              <div className="font-semibold">
                {numberFormatter.format(chat.deletedMessageCount)}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between gap-8">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Days without messages</span>
            </div>
            <div className="text-right">
              <div className="font-semibold">
                {numberFormatter.format(chat.noMessageDates.length)}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
