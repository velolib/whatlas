export type ParserOptions = {
  dateFormat: string;
  timeFormat: string;
  aliases: Record<string, string>;
};

interface ChatEntryMap {
  descriptionChange: { user: string };
  media: { user: string };
  message: { user: string; content: string };
  nameChange: { user: string; from: string; to: string };
  iconChange: { user: string; action: "changed" | "deleted" };
  participantAdded: { user: string; added: string };
  participantRemoved: { user: string; removed: string };
  groupJoin: { user: string };
  groupLeave: { user: string };
  pinnedMessage: { user: string; pinned: string };
  startedCall: { user: string };
  startedVideoCall: { user: string };
  updatedMessageTimer: { user: string; duration: string };
  disabledMessageTimer: { user: string };
}

export type ChatEntry = {
  [K in keyof ChatEntryMap]: {
    type: K;
    date: Date;
  } & ChatEntryMap[K];
}[keyof ChatEntryMap];

export type userAnalysisType = Record<
  string,
  {
    messageCount: number;
    mediaCount: number;
    deletedMessageCount: number;
    messagesPerDay: Array<{ date: string; count: number }>;

    messagesPerTime: Array<{ time: string; count: number }>;

    messagesByMonth: number[];
    messagesByWeekday: number[];
    topWords: Array<{ word: string; count: number }>;

    topUncommonWords: Array<{ word: string; count: number }>;
    firstMessage?: Extract<ChatEntry, { type: "message" }>;
    lastMessage?: Extract<ChatEntry, { type: "message" }>;
    mostMessageDay: { date: string; count: number };
    mostMessageHour: { hour: number; count: number };
    mostMessageWeekday: { weekday: number; count: number };
    averageWordsPerMessage: number;
    conversationCount: number;
    longestConversation: Conversation;
  }
>;

export type chatAnalysisType = {
  messageCount: number;
  mediaCount: number;
  deletedMessageCount: number;
  users: Set<string>;
  nameChanges: Array<{ date: string; from: string; to: string; user: string }>;

  topWords: Array<{ word: string; count: number }>;

  topUncommonWords: Array<{ word: string; count: number }>;

  topMessage: Array<{ user: string; messageCount: number }>;

  topMedia: Array<{ user: string; mediaCount: number }>;

  noMessageDates: string[];
  noMessageTimes: string[];
  messagesByMonth: number[];
  messagesPerDay: Array<{ date: string; count: number }>;

  messagesPerTime: Array<{ time: string; count: number }>;

  messagesByWeekday: number[];
  mostMessageMonth: { month: number; count: number };
  mostMessageDay: { date: string; count: number; messages: ChatEntry[] };
  mostMessageTime: { time: string; count: number };
  mostMessageWeekday: { weekday: number; count: number };
  averageWordsPerMessage: number;
  conversationCount: number;
  longestConversation: Conversation;
  averageConversationLength: number;
  averageConversationDuration: number;
  averageConversationUserCount: number;
  topConversationStarters: Array<{ user: string; count: number }>;

  topMostMessagesDay: { date: string; count: number }[];

  burstiness: number;

  giniCoefficient: number;

  firstMessage?: Extract<ChatEntry, { type: "message" }>;
  lastMessage?: Extract<ChatEntry, { type: "message" }>;

  startDate: string;
  endDate: string;
};

export type AnalysisResult = {
  chat: chatAnalysisType;
  user: userAnalysisType;
};

/**
 * A conversation represents a string of messages where the interval is not less than (or equal to) 15 minutes.
 */
export type Conversation = {
  users: Set<string>;
  messages: ChatEntry[];
  start: string; // ISO date string
  end: string; // ISO date string
};
