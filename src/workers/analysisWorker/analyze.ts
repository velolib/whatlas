import type {
  ChatEntry,
  Conversation,
  userAnalysisType,
  chatAnalysisType,
} from "./types";
import { ENGLISH_WORDS } from "./data";

function giniCoefficient(array: number[]) {
  if (array.length === 0) return 0;

  const sorted = array.slice().sort((a, b) => a - b);
  const n = sorted.length;
  const sum = sorted.reduce((a, b) => a + b, 0);
  if (sum === 0) return 0; // All zero values = perfect equality

  let cumulative = 0;
  for (let i = 0; i < n; i++) {
    cumulative += (2 * (i + 1) - n - 1) * sorted[i];
  }

  return cumulative / (n * sum);
}

// Helper Functions
function initializeUserAnalysis() {
  return {
    messageCount: 0,
    mediaCount: 0,
    deletedMessageCount: 0,
    messagesPerDay: [] as { date: string; count: number }[],
    messagesPerTime: [] as { time: string; count: number }[],
    messagesByMonth: Array(12).fill(0),
    messagesByWeekday: Array(7).fill(0),
    topWords: [] as { word: string; count: number }[],
    topUncommonWords: [] as { word: string; count: number }[],
    lastMessage: undefined,
    firstMessage: undefined,
    mostMessageDay: { date: "", count: 0 },
    mostMessageHour: { hour: 0, count: 0 },
    mostMessageWeekday: { weekday: 0, count: 0 },
    averageWordsPerMessage: 0,
    conversationCount: 0,
    longestConversation: {
      users: new Set<string>(),
      messages: [] as ChatEntry[],
      start: "", // ISO string
      end: "", // ISO string
    },
  };
}

// Main Analysis Function
export function analyze(parsedChat: ChatEntry[]) {
  // Apparently we HAVE to sort the chat entries by date because whatsapp has some unordered cases
  parsedChat.sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );

  // Compute startDate and endDate (full ISO with time, all entries)
  let startDateISO = "";
  let endDateISO = "";
  if (parsedChat.length > 0) {
    const firstEntry = parsedChat[0];
    const lastEntry = parsedChat[parsedChat.length - 1];
    startDateISO =
      firstEntry.date instanceof Date
        ? firstEntry.date.toISOString()
        : new Date(firstEntry.date).toISOString();
    endDateISO =
      lastEntry.date instanceof Date
        ? lastEntry.date.toISOString()
        : new Date(lastEntry.date).toISOString();
  }

  // Initialization
  const englishWordsSet = new Set(
    ENGLISH_WORDS.map((word) => word.toLowerCase()),
  );

  // Chat-level analysis structure
  // Type the chatAnalysis object so that type mismatches are caught
  const chatAnalysis: chatAnalysisType = {
    messageCount: 0,
    mediaCount: 0,
    deletedMessageCount: 0,
    users: new Set<string>(),
    nameChanges: [] as {
      date: string;
      from: string;
      to: string;
      user: string;
    }[],
    topWords: [] as { word: string; count: number }[],
    topUncommonWords: [] as { word: string; count: number }[],
    topMessage: [] as { user: string; messageCount: number }[],
    topMedia: [] as { user: string; mediaCount: number }[],
    noMessageDates: [] as string[],
    noMessageTimes: [] as string[],
    messagesByMonth: Array(12).fill(0),
    messagesPerDay: [] as { date: string; count: number }[],
    messagesPerTime: [] as { time: string; count: number }[],
    messagesByWeekday: Array(7).fill(0),
    mostMessageMonth: { month: 0, count: 0 },
    mostMessageDay: { date: "", count: 0, messages: [] as ChatEntry[] },
    mostMessageTime: { time: "", count: 0 },
    mostMessageWeekday: { weekday: 0, count: 0 },
    averageWordsPerMessage: 0,
    conversationCount: 0,
    longestConversation: {
      users: new Set<string>(),
      messages: [] as ChatEntry[],
      start: "", // ISO string
      end: "", // ISO string
    },
    averageConversationLength: 0,
    averageConversationDuration: 0,
    averageConversationUserCount: 0,
    topConversationStarters: [] as { user: string; count: number }[],
    topMostMessagesDay: [] as { date: string; count: number }[],
    burstiness: 0,
    giniCoefficient: 0,
    firstMessage: undefined,
    lastMessage: undefined,
    startDate: startDateISO,
    endDate: endDateISO,
  };

  const userAnalysis = {} as userAnalysisType;

  // Temporary Data Grouping
  const userTemp = {
    words: new Map<string, Map<string, number>>(),
    messagesPerDay: new Map<string, Map<string, number>>(),
    messagesPerTime: new Map<string, Map<string, number>>(),
  };

  const tempWords = new Map<string, number>();

  const tempConversations = [] as Conversation[];

  const tempGaps = [] as number[];

  // Helper for user initialization
  function ensureUserInitialized(user: string) {
    if (!userAnalysis[user]) userAnalysis[user] = initializeUserAnalysis();
    if (!userTemp.words.has(user))
      userTemp.words.set(user, new Map<string, number>());
    if (!userTemp.messagesPerDay.has(user))
      userTemp.messagesPerDay.set(user, new Map<string, number>());
    if (!userTemp.messagesPerTime.has(user))
      userTemp.messagesPerTime.set(user, new Map<string, number>());
  }

  // Main Loop
  let currentConversation: Conversation | null = null;
  let previousEntry = null as ChatEntry | null;
  for (const entry of parsedChat) {
    // Conversation grouping logic for both messages and media
    if (entry.type === "message" || entry.type === "media") {
      if (!currentConversation) {
        currentConversation = {
          users: new Set([entry.user]),
          messages: [entry],
          start: entry.date.toISOString(),
          end: entry.date.toISOString(),
        };
      } else {
        const diff =
          (entry.date.getTime() - new Date(currentConversation.end).getTime()) /
          (1000 * 60);
        if (diff > 15) {
          tempConversations.push({
            users: new Set(currentConversation.users),
            messages: [...currentConversation.messages],
            start: currentConversation.start,
            end: currentConversation.end,
          });
          currentConversation = {
            users: new Set([entry.user]),
            messages: [entry],
            start: entry.date.toISOString(),
            end: entry.date.toISOString(),
          };
        } else {
          currentConversation.messages.push(entry);
          currentConversation.users.add(entry.user);
          currentConversation.end = entry.date.toISOString();
        }
      }

      if (!previousEntry) {
        previousEntry = entry;
      } else {
        const diff =
          (entry.date.getTime() - previousEntry.date.getTime()) / 1000; // in seconds
        tempGaps.push(diff);
      }
      previousEntry = entry;
    }

    if (entry.type === "message") {
      ensureUserInitialized(entry.user);
      chatAnalysis.messageCount++;
      userAnalysis[entry.user].messageCount++;
      chatAnalysis.users.add(entry.user);

      if (
        entry.content.toLocaleLowerCase().trim() === "this message was deleted"
      ) {
        chatAnalysis.deletedMessageCount++;
        userAnalysis[entry.user].deletedMessageCount++;
      }

      entry.content.split(/\s+/).forEach((word) => {
        const cleanWord = word.toLowerCase().replace(/[^a-z0-9]/g, "");
        if (cleanWord) {
          tempWords.set(cleanWord, (tempWords.get(cleanWord) || 0) + 1);
          const userWordMap = userTemp.words.get(entry.user)!;
          userWordMap.set(cleanWord, (userWordMap.get(cleanWord) || 0) + 1);
        }
      });

      const month = entry.date.getMonth();
      chatAnalysis.messagesByMonth[month]++;
      userAnalysis[entry.user].messagesByMonth[month]++;

      const dateKey = entry.date.toISOString().slice(0, 10);
      const existingDay = chatAnalysis.messagesPerDay.findIndex(
        (e) => e.date === dateKey,
      );
      if (existingDay !== -1) {
        chatAnalysis.messagesPerDay[existingDay].count++;
      } else {
        chatAnalysis.messagesPerDay.push({ date: dateKey, count: 1 });
      }

      const userDayMap = userTemp.messagesPerDay.get(entry.user)!;
      userDayMap.set(dateKey, (userDayMap.get(dateKey) || 0) + 1);

      const pad = (n: number) => n.toString().padStart(2, "0");
      const timeKey = `${pad(entry.date.getHours())}:${pad(entry.date.getMinutes())}`;
      const existing = chatAnalysis.messagesPerTime.findIndex(
        (e) => e.time === timeKey,
      );
      if (existing != -1) {
        chatAnalysis.messagesPerTime[existing].count++;
      } else {
        chatAnalysis.messagesPerTime.push({ time: timeKey, count: 1 });
      }

      const userTimeMap = userTemp.messagesPerTime.get(entry.user)!;
      userTimeMap.set(timeKey, (userTimeMap.get(timeKey) || 0) + 1);

      const weekday = entry.date.getDay();
      chatAnalysis.messagesByWeekday[(weekday + 6) % 7]++;
      userAnalysis[entry.user].messagesByWeekday[(weekday + 6) % 7]++;

      const firstMsg = userAnalysis[entry.user].firstMessage;
      const lastMsg = userAnalysis[entry.user].lastMessage;
      if (
        !firstMsg ||
        entry.date.getTime() <
          (firstMsg.date instanceof Date ? firstMsg.date.getTime() : 0)
      ) {
        userAnalysis[entry.user].firstMessage = entry;
      }

      if (
        !lastMsg ||
        entry.date.getTime() >
          (lastMsg.date instanceof Date ? lastMsg.date.getTime() : 0)
      ) {
        userAnalysis[entry.user].lastMessage = entry;
      }
    }
    if (entry.type === "media") {
      ensureUserInitialized(entry.user);
      chatAnalysis.mediaCount++;
      userAnalysis[entry.user].mediaCount++;
      chatAnalysis.users.add(entry.user);
    }
    if (entry.type === "nameChange") {
      chatAnalysis.nameChanges.push({
        date: entry.date.toISOString().slice(0, 10),
        from: entry.from,
        to: entry.to,
        user: entry.user,
      });
    }
  }

  // Push the last conversation if it exists
  if (currentConversation && currentConversation.messages.length > 0) {
    tempConversations.push({
      users: new Set(currentConversation.users),
      messages: [...currentConversation.messages],
      start: currentConversation.start,
      end: currentConversation.end,
    });
  }

  // Analyze conversations
  let totalConversationLength = 0;
  let totalConversationDuration = 0;
  let totalConversationUserCount = 0;
  let longestConversation: Conversation | null = null;
  const conversationStarterCounts = new Map<string, number>();

  for (const conversation of tempConversations) {
    const startTime = new Date(conversation.start).getTime();
    const endTime = new Date(conversation.end).getTime();
    if (isNaN(startTime) || isNaN(endTime) || endTime < startTime) {
      // Skip conversations with invalid or negative duration
      console.error("Invalid conversation time range:", conversation);
      for (const message of conversation.messages) {
        console.error("Message in invalid conversation:", message);
      }
      continue;
    }
    const length = conversation.messages.length;
    const duration = (endTime - startTime) / (1000 * 60); // in minutes
    const userCount = conversation.users.size;
    totalConversationLength += length;
    totalConversationDuration += duration;
    totalConversationUserCount += userCount;
    if (!longestConversation || length > longestConversation.messages.length) {
      longestConversation = conversation;
    }
    // Count conversation starters
    const starter = conversation.messages[0]?.user;
    if (starter) {
      conversationStarterCounts.set(
        starter,
        (conversationStarterCounts.get(starter) || 0) + 1,
      );
    }
  }

  chatAnalysis.conversationCount = tempConversations.length;
  chatAnalysis.longestConversation = longestConversation || {
    users: new Set<string>(),
    messages: [],
    start: "",
    end: "",
  };
  chatAnalysis.averageConversationLength = tempConversations.length
    ? totalConversationLength / tempConversations.length
    : 0;
  chatAnalysis.averageConversationDuration = tempConversations.length
    ? totalConversationDuration / tempConversations.length
    : 0;
  chatAnalysis.averageConversationUserCount = tempConversations.length
    ? totalConversationUserCount / tempConversations.length
    : 0;
  chatAnalysis.topConversationStarters = Array.from(
    conversationStarterCounts.entries(),
  )
    .map(([user, count]) => ({ user, count }))
    .sort((a, b) => b.count - a.count);

  // Post-Processing

  // Set firstMessage and lastMessage for chatAnalysis (only type 'message')
  const firstMsgEntry = parsedChat.find((e) => e.type === "message");
  const lastMsgEntry = (() => {
    for (let i = parsedChat.length - 1; i >= 0; i--) {
      const e = parsedChat[i];
      if (e.type === "message") return e;
    }
    return undefined;
  })();
  if (firstMsgEntry) {
    chatAnalysis.firstMessage = firstMsgEntry;
  } else {
    chatAnalysis.firstMessage = undefined;
  }
  if (lastMsgEntry) {
    chatAnalysis.lastMessage = lastMsgEntry;
  } else {
    chatAnalysis.lastMessage = undefined;
  }

  // Calculate average words per message
  chatAnalysis.averageWordsPerMessage =
    chatAnalysis.messageCount > 0
      ? Array.from(tempWords.values()).reduce((a, b) => a + b, 0) /
        chatAnalysis.messageCount
      : 0;

  // Fill empty dates
  const startDate = new Date(chatAnalysis.messagesPerDay[0]?.date);
  const endDate = new Date(
    chatAnalysis.messagesPerDay[chatAnalysis.messagesPerDay.length - 1]?.date,
  );
  const currentDate = new Date(startDate);
  while (currentDate <= endDate) {
    const dateKey = currentDate.toISOString().slice(0, 10);
    if (!chatAnalysis.messagesPerDay.some((e) => e.date === dateKey)) {
      chatAnalysis.messagesPerDay.push({ date: dateKey, count: 0 });
      chatAnalysis.noMessageDates.push(dateKey);
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }

  // Fill empty times
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute++) {
      const pad = (n: number) => n.toString().padStart(2, "0");
      const timeKey = `${pad(hour)}:${pad(minute)}`;
      if (!chatAnalysis.messagesPerTime.some((e) => e.time === timeKey)) {
        chatAnalysis.messagesPerTime.push({ time: timeKey, count: 0 });
        chatAnalysis.noMessageTimes.push(timeKey);
      }
    }
  }

  chatAnalysis.messagesPerDay.sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );
  chatAnalysis.messagesPerTime.sort((a, b) => a.time.localeCompare(b.time));

  // Find most message time
  let maxTimeCount = 0;
  let maxTime = "";
  for (let i = 0; i < chatAnalysis.messagesPerTime.length; i++) {
    if (chatAnalysis.messagesPerTime[i].count > maxTimeCount) {
      maxTimeCount = chatAnalysis.messagesPerTime[i].count;
      maxTime = chatAnalysis.messagesPerTime[i].time;
    }
  }
  chatAnalysis.mostMessageTime = { time: maxTime, count: maxTimeCount };

  // Find most message month
  let maxMonthCount = 0;
  let maxMonth = 0;
  for (let i = 0; i < chatAnalysis.messagesByMonth.length; i++) {
    if (chatAnalysis.messagesByMonth[i] > maxMonthCount) {
      maxMonthCount = chatAnalysis.messagesByMonth[i];
      maxMonth = i;
    }
  }
  chatAnalysis.mostMessageMonth = { month: maxMonth, count: maxMonthCount };

  // Find most message weekday
  let maxWeekdayCount = 0;
  let maxWeekday = 0;
  for (let i = 0; i < chatAnalysis.messagesByWeekday.length; i++) {
    if (chatAnalysis.messagesByWeekday[i] > maxWeekdayCount) {
      maxWeekdayCount = chatAnalysis.messagesByWeekday[i];
      maxWeekday = i;
    }
  }
  chatAnalysis.mostMessageWeekday = {
    weekday: maxWeekday,
    count: maxWeekdayCount,
  };

  // Find most message day
  let maxDayCount = 0;
  let maxDay = "";
  for (const day of chatAnalysis.messagesPerDay) {
    if (day.count > maxDayCount) {
      maxDayCount = day.count;
      maxDay = day.date;
    }
  }
  chatAnalysis.mostMessageDay = {
    date: maxDay,
    count: maxDayCount,
    messages: [],
  };
  if (maxDay) {
    chatAnalysis.mostMessageDay.messages = parsedChat.filter(
      (e) =>
        (e.type === "message" || e.type === "media") &&
        e.date.toISOString().slice(0, 10) === maxDay,
    );
  }

  // Top 10 most message days
  chatAnalysis.topMostMessagesDay = chatAnalysis.messagesPerDay
    .slice()
    .sort((a, b) => b.count - a.count)
    .slice(0, 25);

  // User Post-Processing
  for (const user in userAnalysis) {
    // Convert user messages per day map to array
    if (userTemp.messagesPerDay.has(user)) {
      const userDayMap = userTemp.messagesPerDay.get(user)!;
      userAnalysis[user].messagesPerDay = Array.from(userDayMap.entries())
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => a.date.localeCompare(b.date));
    }

    // Add empty dates for user
    if (chatAnalysis.messagesPerDay.length > 0) {
      const startDate = new Date(chatAnalysis.messagesPerDay[0].date);
      const endDate = new Date(
        chatAnalysis.messagesPerDay[
          chatAnalysis.messagesPerDay.length - 1
        ].date,
      );
      const currentDate = new Date(startDate);
      while (currentDate <= endDate) {
        const dateKey = currentDate.toISOString().slice(0, 10);
        if (
          !userAnalysis[user].messagesPerDay.some((e) => e.date === dateKey)
        ) {
          userAnalysis[user].messagesPerDay.push({ date: dateKey, count: 0 });
        }
        currentDate.setDate(currentDate.getDate() + 1);
      }
      userAnalysis[user].messagesPerDay.sort((a, b) =>
        a.date.localeCompare(b.date),
      );
    }

    // Convert user messages per time map to array
    if (userTemp.messagesPerTime.has(user)) {
      const userTimeMap = userTemp.messagesPerTime.get(user)!;
      userAnalysis[user].messagesPerTime = Array.from(userTimeMap.entries())
        .map(([time, count]) => ({ time, count }))
        .sort((a, b) => a.time.localeCompare(b.time));
    }

    // Add empty times for user
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute++) {
        const pad = (n: number) => n.toString().padStart(2, "0");
        const timeKey = `${pad(hour)}:${pad(minute)}`;
        if (
          !userAnalysis[user].messagesPerTime.some((e) => e.time === timeKey)
        ) {
          userAnalysis[user].messagesPerTime.push({ time: timeKey, count: 0 });
        }
      }
    }
    userAnalysis[user].messagesPerTime.sort((a, b) =>
      a.time.localeCompare(b.time),
    );

    // Convert user word counts to sorted arrays
    if (userTemp.words.has(user)) {
      const userWordMap = userTemp.words.get(user)!;
      userAnalysis[user].topWords = Array.from(userWordMap.entries())
        .map(([word, count]) => ({ word, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 25);
      userAnalysis[user].topUncommonWords = Array.from(userWordMap.entries())
        .filter(([word]) => !englishWordsSet.has(word.toLowerCase()))
        .map(([word, count]) => ({ word, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 25);
    }

    // Find most message day for user
    let userMaxDayCount = 0;
    let userMaxDay = "";
    for (const day of userAnalysis[user].messagesPerDay) {
      if (day.count > userMaxDayCount) {
        userMaxDayCount = day.count;
        userMaxDay = day.date;
      }
    }
    userAnalysis[user].mostMessageDay = {
      date: userMaxDay,
      count: userMaxDayCount,
    };

    // Find most message hour for user
    const hourCounts = Array(24).fill(0);
    for (const timeEntry of userAnalysis[user].messagesPerTime) {
      const hour = parseInt(timeEntry.time.split(":")[0], 10);
      hourCounts[hour] += timeEntry.count;
    }
    let userMaxHourCount = 0;
    let userMaxHour = 0;
    for (let hour = 0; hour < 24; hour++) {
      if (hourCounts[hour] > userMaxHourCount) {
        userMaxHourCount = hourCounts[hour];
        userMaxHour = hour;
      }
    }
    userAnalysis[user].mostMessageHour = {
      hour: userMaxHour,
      count: userMaxHourCount,
    };

    // Find most message weekday for user
    let userMaxWeekdayCount = 0;
    let userMaxWeekday = 0;
    for (let weekday = 0; weekday < 7; weekday++) {
      if (userAnalysis[user].messagesByWeekday[weekday] > userMaxWeekdayCount) {
        userMaxWeekdayCount = userAnalysis[user].messagesByWeekday[weekday];
        userMaxWeekday = weekday;
      }
    }
    userAnalysis[user].mostMessageWeekday = {
      weekday: userMaxWeekday,
      count: userMaxWeekdayCount,
    };

    // Average words per message
    let totalWords = 0;
    if (userTemp.words.has(user)) {
      totalWords = Array.from(userTemp.words.get(user)!.values()).reduce(
        (a, b) => a + b,
        0,
      );
    }
    userAnalysis[user].averageWordsPerMessage =
      userAnalysis[user].messageCount > 0
        ? totalWords / userAnalysis[user].messageCount
        : 0;

    // Conversation count (number of conversations user is part of)
    let userConversationCount = 0;
    let userLongestConversation: Conversation | null = null;
    for (const conversation of tempConversations) {
      if (conversation.users.has(user)) {
        userConversationCount++;
        if (
          !userLongestConversation ||
          conversation.messages.length > userLongestConversation.messages.length
        ) {
          userLongestConversation = conversation;
        }
      }
    }
    userAnalysis[user].conversationCount = userConversationCount;
    userAnalysis[user].longestConversation = userLongestConversation || {
      users: new Set<string>(),
      messages: [],
      start: "",
      end: "",
    };
  }

  // Calculate burstiness
  if (tempGaps.length > 0) {
    const mean = tempGaps.reduce((a, b) => a + b, 0) / tempGaps.length;
    const std = Math.sqrt(
      tempGaps.reduce((sum, x) => sum + (x - mean) ** 2, 0) / tempGaps.length,
    );
    chatAnalysis.burstiness = (std - mean) / (std + mean);
  }

  // Chat-level Top Words/Users
  chatAnalysis.topWords = Array.from(tempWords.entries())
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 25);

  chatAnalysis.topUncommonWords = Array.from(tempWords.entries())
    .filter(([word]) => !englishWordsSet.has(word.toLowerCase()))
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 25);

  chatAnalysis.topMessage = Object.entries(userAnalysis)
    .map(([user, analysis]) => ({ user, messageCount: analysis.messageCount }))
    .sort((a, b) => b.messageCount - a.messageCount);

  chatAnalysis.topMedia = Object.entries(userAnalysis)
    .map(([user, analysis]) => ({ user, mediaCount: analysis.mediaCount }))
    .sort((a, b) => b.mediaCount - a.mediaCount);

  // Calculate Gini Coefficient for chat
  const userMessageCounts = Object.values(userAnalysis).map(
    (analysis) => analysis.messageCount,
  );
  userMessageCounts.sort((a, b) => a - b);
  // console.log('User message counts:', userMessageCounts);
  chatAnalysis.giniCoefficient = giniCoefficient(userMessageCounts);

  return {
    chat: chatAnalysis,
    user: userAnalysis,
  };
}
