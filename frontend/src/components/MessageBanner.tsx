import type { Message } from "../types";

export function MessageBanner({ message }: { message: Message | null }) {
  if (!message) return null;
  return (
    <div className={`msg ${message.kind}`} role="status" aria-live="polite">
      {message.text}
    </div>
  );
}
