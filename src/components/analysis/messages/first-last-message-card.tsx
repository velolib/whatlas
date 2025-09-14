import { Separator } from "../../ui/separator";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../ui/card";
import { ChatDisplay } from "@/components/chat-display";
import type { chatAnalysisType } from "@/workers/analysisWorker/types";
import { formatDateLong } from "@/lib/utils";

export type FirstLastMessageCardProps = {
  firstMessage: chatAnalysisType["firstMessage"];
  lastMessage: chatAnalysisType["lastMessage"];
  users: chatAnalysisType["users"];
  className?: string;
};

export function FirstLastMessageCard({
  firstMessage,
  lastMessage,
  users,
  className,
}: FirstLastMessageCardProps) {
  return (
    <Card className={`pt-0 h-full flex flex-col ${className}`}>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-6 sm:flex-row flex-shrink-0">
        <div className="flex flex-col flex-1 gap-1">
          <CardTitle>First and last messages</CardTitle>
          <CardDescription>
            Highlights of the first and last messages in the chat.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col flex-1 min-h-0 space-y-6 px-0">
        {!firstMessage && !lastMessage && (
          <div className="text-center text-sm text-muted-foreground">
            No messages to display.
          </div>
        )}
        {firstMessage && (
          <div className="flex flex-col flex-1 min-h-0 text-center px-6">
            <h3 className="text-sm font-semibold text-foreground mb-2">
              First Message - {formatDateLong(firstMessage.date)}
            </h3>
            <div className="overflow-y-auto h-full">
              <ChatDisplay
                messages={[firstMessage]}
                users={Array.from(users)}
                className="h-full text-left"
              />
            </div>
          </div>
        )}
        {firstMessage && lastMessage && <Separator />}
        {lastMessage && (
          <div className="flex flex-col flex-1 min-h-0 text-center px-6">
            <h3 className="text-sm font-semibold text-foreground mb-2">
              Last Message - {formatDateLong(lastMessage.date)}
            </h3>
            <div className="overflow-y-auto h-full">
              <ChatDisplay
                messages={[lastMessage]}
                users={Array.from(users)}
                className="h-full text-left"
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
