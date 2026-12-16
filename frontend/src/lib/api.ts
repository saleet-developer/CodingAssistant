// export type Message = { role: 'user' | 'assistant'; content: string }

// const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

// export async function sendMessage(messages: Message[]): Promise<string> {
//   const response = await fetch(`${API_BASE}/api/chat`, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({ messages, temperature: 0.4, max_tokens: 1400 }),
//   })
//   const data = await response.json()
//   if (!response.ok) throw new Error(data.detail || 'Could not reach the model.')
//   return data.reply
// }



export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export async function sendMessageStream(
  messages: ChatMessage[],
  onDelta: (delta: string) => void
): Promise<void> {
  const response = await fetch(`${API_URL}/api/chat/stream`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify({
      messages,
      temperature: 0.4,
      max_tokens: 1500,
    }),
  });

  if (!response.ok) {
    let detail = `Request failed (${response.status})`;

    try {
      const error = await response.json();
      detail = error.detail || detail;
    } catch {
      // Keep the default error.
    }

    throw new Error(detail);
  }

  if (!response.body) {
    throw new Error("Your browser does not support response streaming.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";

  try {
    while (true) {
      const { value, done } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split("\n\n");
      buffer = events.pop() || "";

      for (const event of events) {
        const dataLine = event
          .split("\n")
          .find((line) => line.startsWith("data:"));

        if (!dataLine) continue;

        const rawData = dataLine.slice(5).trim();

        if (!rawData) continue;

        const data = JSON.parse(rawData);

        if (data.error) {
          throw new Error(data.error);
        }

        if (data.delta) {
          onDelta(data.delta);
        }
      }
    }

    buffer += decoder.decode();

    if (buffer.trim()) {
      const dataLine = buffer
        .split("\n")
        .find((line) => line.startsWith("data:"));

      if (dataLine) {
        const data = JSON.parse(dataLine.slice(5).trim());

        if (data.error) throw new Error(data.error);
        if (data.delta) onDelta(data.delta);
      }
    }
  } finally {
    reader.releaseLock();
  }
}
