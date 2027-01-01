import { useEffect, useId, useRef, useState } from "react";
import { errorMessage } from "../../api/client";
import { Button } from "../../components/Button";
import { ErrorMessage } from "../../components/ErrorMessage";
import type { DecisionReply } from "../../types/decision";

interface Props {
  label: string;
  /** Button that sends the text. */
  sendLabel: string;
  sendAction: "answer" | "revise";
  /** With an approve button, the text box stays hidden until the user asks for changes. */
  approveLabel?: string;
  onReply: (reply: DecisionReply) => Promise<void>;
}

/** Sits in the navy page header, next to what is being approved. */
export function ReviewForm({ label, sendLabel, sendAction, approveLabel, onReply }: Props) {
  const [editing, setEditing] = useState(!approveLabel);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const changesButton = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(editing);
  const fieldId = useId();
  const text = message.trim();

  // Move focus with the form as it opens and closes, but not on first load.
  useEffect(() => {
    if (wasEditing.current === editing) return;
    wasEditing.current = editing;
    (editing ? textarea : changesButton).current?.focus();
  }, [editing]);

  const send = async (reply: DecisionReply) => {
    setSending(true);
    setError(null);
    try {
      await onReply(reply);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSending(false);
    }
  };

  return (
    <form
      className="mt-6 max-w-2xl"
      onSubmit={(event) => {
        event.preventDefault();
        if (text && !sending) void send({ action: sendAction, message: text });
      }}
    >
      {editing && (
        <>
          <label htmlFor={fieldId} className="font-semibold">
            {label}
          </label>
          <textarea
            ref={textarea}
            id={fieldId}
            rows={3}
            maxLength={2000}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            className="mt-2 mb-4 block w-full resize-y rounded-md bg-cream p-3 text-navy"
          />
        </>
      )}
      {error && (
        <div className="mb-4">
          <ErrorMessage>{error}</ErrorMessage>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        {editing ? (
          <>
            <Button key="send" type="submit" disabled={sending || !text}>
              {sendLabel}
            </Button>
            {approveLabel && (
              <Button key="cancel" variant="secondary" disabled={sending} onClick={() => setEditing(false)}>
                Cancel
              </Button>
            )}
          </>
        ) : (
          <>
            <Button key="approve" disabled={sending} onClick={() => void send({ action: "approve" })}>
              {approveLabel}
            </Button>
            <Button
              key="changes"
              ref={changesButton}
              variant="secondary"
              disabled={sending}
              onClick={() => setEditing(true)}
            >
              Ask for changes
            </Button>
          </>
        )}
      </div>
    </form>
  );
}
