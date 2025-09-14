import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../ui/card";

export type UserInsightsCardProps = {
  messageCount: number;
  mediaCount: number;
  deletedMessageCount: number;
  averageWordsPerMessage: number;
  conversationCount: number;
  className?: string;
};

export function UserInsightsCard({
  className,
  messageCount,
  mediaCount,
  deletedMessageCount,
  averageWordsPerMessage,
  conversationCount,
}: UserInsightsCardProps) {
  // Simple number formatter for display
  const numberFormatter = new Intl.NumberFormat();

  return (
    <Card className={`pt-0 h-full flex flex-col ${className ?? ""}`}>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-6 sm:flex-row flex-shrink-0">
        <div className="flex flex-col flex-1 gap-1">
          <CardTitle>User insights</CardTitle>
          <CardDescription>
            Analysis based on this user's chat activity.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-1 min-h-0 space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Total messages</span>
            <span className="font-semibold">
              {numberFormatter.format(messageCount)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Media sent</span>
            <span className="font-semibold">
              {numberFormatter.format(mediaCount)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Deleted messages</span>
            <span className="font-semibold">
              {numberFormatter.format(deletedMessageCount)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">
              Average words per message
            </span>
            <span className="font-semibold">
              {averageWordsPerMessage.toFixed(2)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">
              Conversations participated
            </span>
            <span className="font-semibold">
              {numberFormatter.format(conversationCount)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
