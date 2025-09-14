import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChatDisplay } from "@/components/chat-display";
import type { chatAnalysisType } from "@/workers/analysisWorker/types";

export type MostActiveDayCardHighlightCardProps = {
  mostMessageDay: chatAnalysisType["mostMessageDay"];
  users: chatAnalysisType["users"];
  className?: string;
};

export function MostActiveDayHighlightCard({
  mostMessageDay,
  users,
  className,
}: MostActiveDayCardHighlightCardProps) {
  const numberFormatter = new Intl.NumberFormat("default", {
    maximumFractionDigits: 1,
  });

  return (
    <Card className={`pt-0 flex flex-col pb-0 gap-0 ${className}`}>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-6 sm:flex-row flex-shrink-0">
        <div className="grid flex-1 gap-1">
          <CardTitle>Highlight of most active day</CardTitle>
          <CardDescription>
            {`On ${mostMessageDay.date}, there were ${numberFormatter.format(mostMessageDay.messages.length)} messages sent.`}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-1 min-h-0 pt-0 overflow-y-auto px-0">
        <ChatDisplay
          messages={mostMessageDay.messages}
          users={Array.from(users)}
          className="h-full px-4"
        />
      </CardContent>
    </Card>
  );
}
