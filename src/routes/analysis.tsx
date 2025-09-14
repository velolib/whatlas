import { createFileRoute, redirect } from "@tanstack/react-router";
import { useFileStore } from "@/fileStore";
import { useAnalysis } from "@/hooks/useAnalysis";
import { MessagesPerDayCard } from "@/components/analysis/messages/messages-per-day-card";
import { MessageInsightsCard } from "@/components/analysis/messages/message-insights-card";
import { TopActiveDaysCard } from "@/components/analysis/messages/top-active-days-card";
import { MostActiveDayHighlightCard } from "@/components/analysis/messages/most-active-day-highlight-card";
import { TopActiveUsersCard } from "@/components/analysis/messages/top-active-users-card";
import { ActivityInsightsCard } from "@/components/analysis/messages/activity-insights-card";
import { LongestConversationCard } from "@/components/analysis/conversations/longest-conversation-card";
import { ConversationInsightsCard } from "@/components/analysis/conversations/conversation-insights-card";
import { MinutelyActivityCard } from "@/components/analysis/messages/minutely-activity-card";
import { Spinner } from "@/components/ui/shadcn-io/spinner";
import { Card } from "@/components/ui/card";
import { Tabs, TabsTrigger, TabsList } from "@/components/ui/tabs";
import { useState, useTransition } from "react";
import { TopConversationStartersCard } from "@/components/analysis/conversations/top-conversation-starters";
import { TopWordsCard } from "@/components/analysis/words/top-words-card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UserInsightsCard } from "@/components/analysis/users/user-insights-card";
import { MessagesByMonthCard } from "@/components/analysis/messages/messages-by-month-card";
import { MessagesByWeekdayCard } from "@/components/analysis/messages/messages-by-weekday-card";
import { FirstLastMessageCard } from "@/components/analysis/messages/first-last-message-card";

export const Route = createFileRoute("/analysis")({
  component: RouteComponent,
  loader: async () => {
    const file = useFileStore.getState().file;
    if (!file) {
      throw redirect({ to: "/" });
    }
  },
});

function RouteComponent() {
  const { file } = useFileStore();
  const analysis = useAnalysis(file);
  const categories = ["Messages", "Conversations", "Words", "Users"];
  // highlightedCategory: for immediate tab highlight
  // activeCategory: for conditional chart rendering (non-urgent)
  const [highlightedCategory, setHighlightedCategory] = useState(categories[0]);
  const [activeCategory, setActiveCategory] = useState(categories[0]);
  const [isPending, startTransition] = useTransition();
  function handleTabChange(category: string) {
    setHighlightedCategory(category); // urgent: highlight immediately
    startTransition(() => {
      setActiveCategory(category); // non-urgent: render heavy chart
    });
  }
  const [selectedUser, setSelectedUser] = useState<string>("");
  const [isUserPending, startUserTransition] = useTransition();

  if (!file) {
    return <div>Impossible</div>;
  }

  if (analysis.isLoading) {
    return (
      <div className="flex items-center h-full min-h-0 justify-center flex-col">
        <Spinner variant="infinite" size={128} />
        <div className="text-md text-muted-foreground ml-4">
          Analyzing your chat data...
        </div>
      </div>
    );
  }

  if (!analysis.isSuccess || !analysis.data) {
    return <div>Error loading analysis data</div>;
  }

  // console.log("Analysis data:", analysis.data);

  return (
    <div className="flex flex-1 gap-6 flex-col">
      <Card className="flex flex-col items-center p-4">
        <div className="text-center text-sm text-muted-foreground">
          From {new Date(analysis.data.chat.startDate).toLocaleDateString()} to{" "}
          {new Date(analysis.data.chat.endDate).toLocaleDateString()}
        </div>
        <Tabs
          className="w-full hidden sm:flex"
          value={highlightedCategory}
          onValueChange={handleTabChange}
        >
          <TabsList className="w-full flex-wrap justify-start">
            {categories.map((category) => (
              <TabsTrigger key={category} value={category} className="flex-1">
                {category}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <Select>
          <SelectTrigger
            className="w-full sm:hidden"
            value={highlightedCategory}
          >
            <SelectValue placeholder={highlightedCategory} />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem
                key={category}
                value={category}
                onClick={() => handleTabChange(category)}
              >
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Card>

      {/* Show loading spinner below tabs when pending */}
      {isPending && (
        <div className="flex justify-center py-8">
          <Spinner variant="infinite" size={128} />
        </div>
      )}

      {/* Only render the highlighted category section if not pending */}
      {!isPending && (
        <>
          {highlightedCategory === "Users" && (
            <>
              <Card className="p-4">
                <Select
                  value={selectedUser}
                  onValueChange={(value) => {
                    startUserTransition(() => setSelectedUser(value));
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a user" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from(analysis.data.chat.users)
                      .sort((a, b) => {
                        // Sort users alphabetically, prioritize letters first
                        if (/^[a-zA-Z]/.test(a) && !/^[a-zA-Z]/.test(b))
                          return -1;
                        if (!/^[a-zA-Z]/.test(a) && /^[a-zA-Z]/.test(b))
                          return 1;
                        return a.localeCompare(b);
                      })
                      .map((user) => (
                        <SelectItem
                          key={user}
                          value={user}
                          onClick={() => setSelectedUser(user)}
                        >
                          {user}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </Card>
              {/* Show loading spinner below user select when user is pending */}
              {isUserPending && (
                <div className="flex justify-center py-8">
                  <Spinner variant="infinite" size={128} />
                </div>
              )}
            </>
          )}

          <div className="grid grid-cols-6 h-full gap-6 auto-rows-[32rem]">
            {activeCategory === "Messages" && (
              <>
                <MessagesPerDayCard
                  messagesPerDay={analysis.data.chat.messagesPerDay}
                  className="col-span-6 lg:col-span-4"
                />
                <MessageInsightsCard
                  chat={analysis.data.chat}
                  className="col-span-6 lg:col-span-2"
                />

                <TopActiveDaysCard
                  topMostMessagesDay={analysis.data.chat.topMostMessagesDay}
                  className="col-span-6 lg:col-span-2"
                />
                <MostActiveDayHighlightCard
                  mostMessageDay={analysis.data.chat.mostMessageDay}
                  users={analysis.data.chat.users}
                  className="col-span-6 lg:col-span-4"
                />

                <TopActiveUsersCard
                  topMessage={analysis.data.chat.topMessage}
                  topMedia={analysis.data.chat.topMedia}
                  className="col-span-6 lg:col-span-4"
                />
                <ActivityInsightsCard
                  giniCoefficient={analysis.data.chat.giniCoefficient}
                  burstiness={analysis.data.chat.burstiness}
                  className="col-span-6 lg:col-span-2"
                />

                <MinutelyActivityCard
                  messagesPerTime={analysis.data.chat.messagesPerTime}
                  className="col-span-6"
                />

                <MessagesByMonthCard
                  messagesByMonth={analysis.data.chat.messagesByMonth}
                  className="col-span-6 md:col-span-3 lg:col-span-2"
                />
                <MessagesByWeekdayCard
                  messagesByWeekday={analysis.data.chat.messagesByWeekday}
                  className="col-span-6 md:col-span-3 lg:col-span-2"
                />
                <FirstLastMessageCard
                  firstMessage={analysis.data.chat.firstMessage}
                  lastMessage={analysis.data.chat.lastMessage}
                  users={analysis.data.chat.users}
                  className="col-span-6 lg:col-span-2"
                />
              </>
            )}
            {activeCategory === "Conversations" && (
              <>
                <ConversationInsightsCard
                  averageConversationDuration={
                    analysis.data.chat.averageConversationDuration
                  }
                  averageConversationLength={
                    analysis.data.chat.averageConversationLength
                  }
                  averageConversationUserCount={
                    analysis.data.chat.averageConversationUserCount
                  }
                  conversationCount={analysis.data.chat.conversationCount}
                  className="col-span-6 lg:col-span-2"
                />
                <LongestConversationCard
                  longestConversation={analysis.data.chat.longestConversation}
                  className="col-span-6 lg:col-span-4"
                />
                <TopConversationStartersCard
                  topConversationStarters={
                    analysis.data.chat.topConversationStarters
                  }
                  className="col-span-6"
                />
              </>
            )}
            {activeCategory === "Words" && (
              <>
                <TopWordsCard
                  topWords={analysis.data.chat.topWords}
                  className="col-span-6"
                />
              </>
            )}
            {activeCategory === "Users" && (
              <>
                {!isUserPending && !selectedUser ? (
                  <div className="col-span-6 flex text-center items-center justify-center text-muted-foreground h-32">
                    Please select a user to see their insights.
                  </div>
                ) : (
                  !isUserPending && (
                    <>
                      <MessagesPerDayCard
                        messagesPerDay={
                          analysis.data.user[selectedUser].messagesPerDay
                        }
                        className="col-span-6 lg:col-span-4"
                      />
                      <UserInsightsCard
                        averageWordsPerMessage={
                          analysis.data.user[selectedUser]
                            .averageWordsPerMessage
                        }
                        conversationCount={
                          analysis.data.user[selectedUser].conversationCount
                        }
                        deletedMessageCount={
                          analysis.data.user[selectedUser].deletedMessageCount
                        }
                        mediaCount={analysis.data.user[selectedUser].mediaCount}
                        messageCount={
                          analysis.data.user[selectedUser].messageCount
                        }
                        className="col-span-6 lg:col-span-2"
                      />
                      <MinutelyActivityCard
                        messagesPerTime={
                          analysis.data.user[selectedUser].messagesPerTime
                        }
                        className="col-span-6"
                      />
                      <LongestConversationCard
                        longestConversation={
                          analysis.data.user[selectedUser].longestConversation
                        }
                        firstPerson={selectedUser}
                        className="col-span-6"
                      />
                      <TopWordsCard
                        topWords={analysis.data.user[selectedUser].topWords}
                        className="col-span-6"
                      />
                      <MessagesByMonthCard
                        messagesByMonth={
                          analysis.data.user[selectedUser].messagesByMonth
                        }
                        className="col-span-6 md:col-span-3 lg:col-span-2"
                      />
                      <MessagesByWeekdayCard
                        messagesByWeekday={
                          analysis.data.user[selectedUser].messagesByWeekday
                        }
                        className="col-span-6 md:col-span-3 lg:col-span-2"
                      />
                      <FirstLastMessageCard
                        firstMessage={
                          analysis.data.user[selectedUser].firstMessage
                        }
                        lastMessage={
                          analysis.data.user[selectedUser].lastMessage
                        }
                        users={analysis.data.chat.users}
                        className="col-span-6 lg:col-span-2"
                      />
                    </>
                  )
                )}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
