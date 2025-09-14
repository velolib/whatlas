import { cva, type VariantProps } from "class-variance-authority";
import React from "react";
import type { ChatEntry } from "../workers/analysisWorker/types";

const FormattedMessage: React.FC<{ message: string }> = ({ message }) => {
  if (message === "[Media omitted]") {
    return (
      <span className="text-muted-foreground cursor-not-allowed">
        [Media omitted]
      </span>
    );
  }

  if (message === "This message was deleted") {
    return (
      <span className="text-muted-foreground cursor-not-allowed">
        [This message was deleted]
      </span>
    );
  }

  const processedMessage = message.split(" ").map((word) => {
    if (
      word.startsWith("https://") ||
      word.startsWith("http://") ||
      word.startsWith("www.") ||
      word.startsWith("ftp://")
    ) {
      return (
        <a
          href={`${word}`}
          className="text-blue-500 underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          {word}
        </a>
      );
    }
    return <>{word}</>;
  });
  return (
    <>
      {processedMessage.map((word, index) => (
        <React.Fragment key={index}>{word} </React.Fragment>
      ))}
    </>
  );
};

export interface ChatDisplayProps {
  className?: string;
  messages: ChatEntry[];
  firstPerson?: string;
  users: string[];
}

const fromTextStyles = cva("font-semibold text-xs", {
  variants: {
    color: {
      blue: "text-blue-400",
      red: "text-red-400",
      yellow: "text-yellow-400",
      green: "text-green-400",
      purple: "text-purple-400",
      orange: "text-orange-400",
      pink: "text-pink-400",
      teal: "text-teal-400",
    },
  },
});

const OtherMessage: React.FC<{
  message: string;
  time: string;
  from: string;
  users: string[];
  firstPerson?: string;
}> = ({ message, time, from, users, firstPerson }) => {
  const personIndex = users.indexOf(from);
  const colorClasses: VariantProps<typeof fromTextStyles>["color"][] = [
    "blue",
    "red",
    "yellow",
    "green",
    "purple",
    "orange",
    "pink",
    "teal",
  ];
  const colorClass = colorClasses[personIndex % colorClasses.length];

  return (
    <div
      className={`transition-all rounded-lg ${firstPerson === from ? "rounded-tr-none ml-auto" : "rounded-tl-none mr-auto"} p-2 text-sm flex flex-col relative pr-12 max-w-[80%] border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50`}
    >
      <p className={fromTextStyles({ color: colorClass })}>{from}</p>
      <p className="whitespace-pre-wrap break-words text-pretty">
        <FormattedMessage message={message} />
      </p>
      <p className="text-muted-foreground text-xxs text-right leading-none absolute right-0 bottom-0 mb-2 mr-2">
        {time}
      </p>
    </div>
  );
};

export const ChatDisplay: React.FC<ChatDisplayProps> = ({
  className,
  messages,
  firstPerson,
  users,
}) => {
  return (
    <div
      className={`w-full h-full overflow-y-auto flex flex-col gap-1 py-6 ${className}`}
    >
      {messages
        .filter((entry) => entry.type === "message" || entry.type === "media")
        .map((entry, index) => {
          let from = "";
          let message = "";
          if (entry.type === "message") {
            from = entry.user;
            message = entry.content;
          } else if (entry.type === "media") {
            from = entry.user;
            message = "[Media omitted]";
          }
          const time =
            entry.date instanceof Date
              ? entry.date.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "";
          return (
            <OtherMessage
              key={index}
              message={message}
              time={time}
              from={from}
              users={users}
              firstPerson={firstPerson}
            />
          );
        })}
      <div />
    </div>
  );
};
