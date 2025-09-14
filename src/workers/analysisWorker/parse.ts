/* eslint-disable no-useless-escape */
import type { ChatEntry } from "./types";
import dayjs from "@/lib/dayjs";

// Shared variables
let currentMessage: string[] = [];
let currentSender: string | null = null;
let currentDate: Date | null = null;
let processedChat: ChatEntry[] = [];
let activeFormat: string | null = null;

let is12Hour: boolean = false;

// Handler functions
function handleDescriptionChange(match: RegExpMatchArray) {
  const parsedDate = parseDate(match);

  if (parsedDate === false) {
    return;
  }

  const user = match[3];
  const chatDescriptionChange: ChatEntry = {
    type: "descriptionChange",
    date: parsedDate,
    user,
  };

  processedChat.push(chatDescriptionChange);
}
function handleNameChange(match: RegExpMatchArray) {
  const parsedDate = parseDate(match);

  if (parsedDate === false) {
    return;
  }

  const user = match[3];
  const fromName = match[4];
  const toName = match[5];
  const chatNameChange: ChatEntry = {
    type: "nameChange",
    date: parsedDate,
    from: fromName,
    to: toName,
    user: user,
  };

  processedChat.push(chatNameChange);
}

function handleMedia(match: RegExpMatchArray) {
  const parsedDate = parseDate(match);

  if (parsedDate === false) {
    return;
  }

  const user = match[3];
  const chatMedia: ChatEntry = {
    type: "media",
    user,
    date: parsedDate,
  };

  processedChat.push(chatMedia);
}

function handleMessage(match: RegExpMatchArray) {
  const parsedDate = parseDate(match);

  if (parsedDate === false) {
    return;
  }

  if (currentMessage.length > 0) {
    handleCompleteMessage();
  }

  // Set current message state
  const sender = match[3];
  const messageContent = match[4];
  currentMessage = [messageContent];
  currentSender = sender;
  currentDate = parsedDate;
}

function handleCompleteMessage() {
  if (currentMessage.length === 0 || !currentSender || !currentDate) {
    return;
  }

  const fullMessage = currentMessage.join("\n");
  const chatMessage: ChatEntry = {
    type: "message",
    user: currentSender,
    content: fullMessage,
    date: currentDate,
  };

  processedChat.push(chatMessage);
}

function handleIcon(match: RegExpMatchArray) {
  const parsedDate = parseDate(match);
  if (parsedDate === false) return;
  const user = match[3];
  const action = match[4] as "changed" | "deleted";
  const chatIconChange: ChatEntry = {
    type: "iconChange",
    user,
    action,
    date: parsedDate,
  };
  processedChat.push(chatIconChange);
}

function handleAddedParticipant(match: RegExpMatchArray) {
  const parsedDate = parseDate(match);
  if (parsedDate === false) return;
  const user = match[3];
  const added = match[4];
  const chatParticipantAdded: ChatEntry = {
    type: "participantAdded",
    user,
    added,
    date: parsedDate,
  };
  processedChat.push(chatParticipantAdded);
}

function handleRemovedParticipant(match: RegExpMatchArray) {
  const parsedDate = parseDate(match);
  if (parsedDate === false) return;
  const user = match[3];
  const removed = match[4];
  const chatParticipantRemoved: ChatEntry = {
    type: "participantRemoved",
    user,
    removed,
    date: parsedDate,
  };
  processedChat.push(chatParticipantRemoved);
}

function handleJoinedGroup(match: RegExpMatchArray) {
  const parsedDate = parseDate(match);
  if (parsedDate === false) return;
  const user = match[3];
  const chatGroupJoin: ChatEntry = {
    type: "groupJoin",
    user,
    date: parsedDate,
  };
  processedChat.push(chatGroupJoin);
}

function handleLeftGroup(match: RegExpMatchArray) {
  const parsedDate = parseDate(match);
  if (parsedDate === false) return;
  const user = match[3];
  const chatGroupLeave: ChatEntry = {
    type: "groupLeave",
    user,
    date: parsedDate,
  };
  processedChat.push(chatGroupLeave);
}

function handlePinnedMessage(match: RegExpMatchArray) {
  const parsedDate = parseDate(match);
  if (parsedDate === false) return;
  const user = match[3];
  const pinned = match[4];
  const chatPinnedMessage: ChatEntry = {
    type: "pinnedMessage",
    user,
    pinned,
    date: parsedDate,
  };
  processedChat.push(chatPinnedMessage);
}

function handleStartedCall(match: RegExpMatchArray) {
  const parsedDate = parseDate(match);
  if (parsedDate === false) return;
  const user = match[3];
  const chatStartedCall: ChatEntry = {
    type: "startedCall",
    user,
    date: parsedDate,
  };
  processedChat.push(chatStartedCall);
}

function handleStartedVideoCall(match: RegExpMatchArray) {
  const parsedDate = parseDate(match);
  if (parsedDate === false) return;
  const user = match[3];
  const chatStartedVideoCall: ChatEntry = {
    type: "startedVideoCall",
    user,
    date: parsedDate,
  };
  processedChat.push(chatStartedVideoCall);
}

function handleUpdatedMessageTimer(match: RegExpMatchArray) {
  const parsedDate = parseDate(match);
  if (parsedDate === false) return;
  const user = match[3];
  const duration = match[4];
  const chatUpdatedMessageTimer: ChatEntry = {
    type: "updatedMessageTimer",
    user,
    duration,
    date: parsedDate,
  };
  processedChat.push(chatUpdatedMessageTimer);
}

function handleDisabledMessageTimer(match: RegExpMatchArray) {
  const parsedDate = parseDate(match);
  if (parsedDate === false) return;
  const user = match[3];
  const chatDisabledMessageTimer: ChatEntry = {
    type: "disabledMessageTimer",
    user,
    date: parsedDate,
  };
  processedChat.push(chatDisabledMessageTimer);
}

// Patterns for matching messages
// Order is important: more specific patterns should come first
const datePattern = "(\\d{1,2}/\\d{1,2}/\\d{2,4})";
const timePattern = "(\\d{1,2}:\\d{2}(?:\\s?[AP]M|\\u202F[AP]M)?)"; // Handles 24h, 12h, and unicode narrow no-break space
const messagePatterns = {
  descriptionChange: {
    pattern: new RegExp(
      `^${datePattern}, ${timePattern} - (.*?) changed the group description$`,
    ),
    handler: handleDescriptionChange,
  },
  nameChange: {
    pattern: new RegExp(
      `^${datePattern}, ${timePattern} - (.*?) changed the group name from \\\"(.*?)\\\" to \\\"(.*?)\\\"$`,
    ),
    handler: handleNameChange,
  },
  media: {
    pattern: new RegExp(
      `^${datePattern}, ${timePattern} - (.*?): <Media omitted>$`,
    ),
    handler: handleMedia,
  },
  message: {
    pattern: new RegExp(`^${datePattern}, ${timePattern} - (.*?): (.*)`),
    handler: handleMessage,
  },
  icon: {
    pattern: new RegExp(
      `^${datePattern}, ${timePattern} - (.*?) (changed|deleted) this group's icon$`,
    ),
    handler: handleIcon,
  },
  addedParticipant: {
    pattern: new RegExp(`^${datePattern}, ${timePattern} - (.*?) added (.*?)$`),
    handler: handleAddedParticipant,
  },
  removedParticipant: {
    pattern: new RegExp(
      `^${datePattern}, ${timePattern} - (.*?) removed (.*?)$`,
    ),
    handler: handleRemovedParticipant,
  },
  joinedGroup: {
    pattern: new RegExp(
      `^${datePattern}, ${timePattern} - (.*?) joined using this group's invite link$`,
    ),
    handler: handleJoinedGroup,
  },
  leftGroup: {
    pattern: new RegExp(`^${datePattern}, ${timePattern} - (.*?) left$`),
    handler: handleLeftGroup,
  },
  pinnedMessage: {
    pattern: new RegExp(
      `^${datePattern}, ${timePattern} - (.*?) pinned (.*?)$`,
    ),
    handler: handlePinnedMessage,
  },
  startedCall: {
    pattern: new RegExp(
      `^${datePattern}, ${timePattern} - (.*?) started a call$`,
    ),
    handler: handleStartedCall,
  },
  startedVideoCall: {
    pattern: new RegExp(
      `^${datePattern}, ${timePattern} - (.*?) started a video call$`,
    ),
    handler: handleStartedVideoCall,
  },
  updatedMessageTimer: {
    pattern: new RegExp(
      `^${datePattern}, ${timePattern} - (.*?) updated the message timer. New messages will disappear from this chat (.*?) after they're sent, except when kept.`,
    ),
    handler: handleUpdatedMessageTimer,
  },
  disabledMessageTimer: {
    pattern: new RegExp(
      `^${datePattern}, ${timePattern} - (.*?) turned off disappearing messages.`,
    ),
    handler: handleDisabledMessageTimer,
  },
};

function parseDate(match: RegExpMatchArray): Date | false {
  const dateStr = match[1];
  const timeStr = match[2];
  const dateTimeStr = `${dateStr} ${timeStr}`;
  let date: Date | null = null;
  if (activeFormat) {
    const formatStr = is12Hour
      ? `${activeFormat} h:mm A`
      : `${activeFormat} HH:mm`;
    // console.log("Parsing date:", dateTimeStr);
    // console.log("Using format:", formatStr);
    const d = dayjs(dateTimeStr.replace("\u202F", " "), formatStr);
    if (d.isValid()) {
      date = d.toDate();
    }
  }
  return date || false;
}

function resetParserState() {
  processedChat = [];
  currentMessage = [];
  currentSender = null;
  currentDate = null;
  activeFormat = null;
}

function detectDateAndTimeFormat(rawChat: string[]): {
  is12Hour: boolean;
  activeFormat: string;
} {
  let is12Hour = false;
  let foundDMY = false;
  let foundMDY = false;
  let formatStr = "";
  // Flags for padded day and month
  let hasPaddedDay = false;
  let hasPaddedMonth = false;
  const strictDateTimeRegex = new RegExp(`^${datePattern}, ${timePattern}`);
  for (let i = 0; i < rawChat.length; i++) {
    const line = rawChat[i];
    if (!line.trim()) continue;
    const match = line.match(strictDateTimeRegex);
    if (match) {
      const dateStr = match[1].replace("\u202F", " ");
      const timeStr = match[2];
      // Detect 12-hour format by AM/PM in the time group
      if (!is12Hour) {
        is12Hour = /[AP]M/i.test(timeStr);
      }
      // Split date into parts
      const parts = dateStr.split("/");
      if (parts.length === 3) {
        const first = parseInt(parts[0], 10);
        const second = parseInt(parts[1], 10);
        const year = parts[2];
        const yearFmt = year.length === 2 ? "YY" : "YYYY";
        // If any padded day/month is found, set flag to true
        if (parts[0].length === 2 && parts[0].startsWith("0"))
          hasPaddedDay = true;
        if (parts[1].length === 2 && parts[1].startsWith("0"))
          hasPaddedMonth = true;
        const dayFmt = hasPaddedDay ? "DD" : "D";
        const monthFmt = hasPaddedMonth ? "MM" : "M";
        const dmyCandidate = `${dayFmt}/${monthFmt}/${yearFmt}`;
        const mdyCandidate = `${monthFmt}/${dayFmt}/${yearFmt}`;
        if (first > 12) {
          foundDMY = true;
          formatStr = dmyCandidate;
        } else if (second > 12) {
          foundMDY = true;
          formatStr = mdyCandidate;
        } else if (!formatStr) {
          // ambiguous, pick DMY by default for now
          formatStr = dmyCandidate;
        }
      }
    }
  }
  if (foundDMY && !foundMDY) {
    console.log("Detected DMY date format");
  } else if (foundMDY && !foundDMY) {
    console.log("Detected MDY date format");
  } else if (foundDMY && foundMDY) {
    console.log(
      "Ambiguous date format: both DMY and MDY detected. Defaulting to DMY.",
    );
  } else {
    console.log("Could not confidently detect date format. Defaulting to DMY.");
  }
  if (!formatStr) {
    // fallback, use padded if any found
    const dayFmt = hasPaddedDay ? "DD" : "D";
    const monthFmt = hasPaddedMonth ? "MM" : "M";
    formatStr = `${dayFmt}/${monthFmt}/YY`;
  }
  console.log("Detected 12-hour format:", is12Hour);
  console.log(`Detected date format: ${formatStr}`);
  return { is12Hour, activeFormat: formatStr };
}

export function parse(rawChat: string[]) {
  resetParserState();
  const { is12Hour: detected12Hour, activeFormat: detectedFormat } =
    detectDateAndTimeFormat(rawChat);
  is12Hour = detected12Hour;
  activeFormat = detectedFormat;

  for (let i = 0; i < rawChat.length; i++) {
    const line = rawChat[i];

    if (!line.trim()) {
      continue; // Skip empty lines
    }

    let matched = false;
    for (const value of Object.values(messagePatterns)) {
      const match = line.match(value.pattern);
      if (match) {
        // If there is a currently processing message, process it before storing the new one
        if (currentMessage.length > 0) {
          handleCompleteMessage();
          currentMessage = [];
        }
        value.handler(match);
        matched = true;
        break; // Stop checking other patterns once a match is found
      }
    }

    // If no pattern matched and we are in the middle of a message, treat this line as a multi-line continuation
    if (!matched && currentMessage.length > 0) {
      currentMessage.push(line);
    }
  }

  if (currentMessage.length > 0) {
    handleCompleteMessage();
  }

  return processedChat;
}
