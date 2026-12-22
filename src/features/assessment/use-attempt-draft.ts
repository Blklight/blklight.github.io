import { useState } from "react";

type Answers = Record<string, string>;

function read(key: string): Answers {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

/** Answers not handed in yet, kept on this device so a reload does not lose them. */
export function useAttemptDraft(documentId: string, username: string) {
  const key = `assessment:${username}:${documentId}`;
  const [answers, setAnswers] = useState(() => read(key));
  const save = (next: Answers) => {
    setAnswers(next);
    try {
      if (Object.keys(next).length > 0)
        localStorage.setItem(key, JSON.stringify(next));
      else localStorage.removeItem(key);
    } catch {
      // Storage is full or blocked: they last while the page is open.
    }
  };
  return {
    answers,
    answer: (id: string, option: string) => save({ ...answers, [id]: option }),
    clear: () => save({}),
  };
}
