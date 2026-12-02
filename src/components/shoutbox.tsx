"use client";

import { UserAvatar } from "@/components/user-avatar";
import { Send } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { sendShout } from "@/app/(product)/shoutbox-actions";

type Message = { id: number; body: string; authorId: string; avatarUrl: string | null; username: string | null; at: string };
const clock = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", hour12: false });

export function Shoutbox() {
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [readError, setReadError] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  const current = useRef<AbortController | null>(null);

  const refresh = useCallback(async (force = false) => {
    if (current.current && !force) return;
    current.current?.abort();
    const controller = new AbortController();
    current.current = controller;
    try {
      const response = await fetch("/api/shoutbox", { cache: "no-store", signal: controller.signal });
      if (!response.ok) {
        if ([401, 403].includes(response.status)) setMessages(null);
        throw new Error();
      }
      const rows: Message[] = await response.json();
      if (!controller.signal.aborted) { setMessages(rows); setReadError(""); }
    } catch {
      if (!controller.signal.aborted) setReadError("Chat is unavailable. Reconnecting…");
    } finally {
      if (current.current === controller) current.current = null;
    }
  }, []);

  useEffect(() => {
    const poll = () => { if (!document.hidden) void refresh(); };
    poll();
    const timer = window.setInterval(poll, 5000);
    document.addEventListener("visibilitychange", poll);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", poll);
      current.current?.abort();
      current.current = null;
    };
  }, [refresh]);

  useEffect(() => {
    if (list.current && follow.current) list.current.scrollTop = list.current.scrollHeight;
  }, [messages]);

  return <section aria-labelledby="shoutbox-heading" className="directory-panel mb-6">
    <h2 id="shoutbox-heading" className="directory-label px-4 pt-3.5">Shoutbox</h2>
    <div className="border-b border-[#191716] px-3 pt-2"><span className="inline-block border-b-2 border-[#bf392a] pb-2 text-sm font-medium text-[#f7f2ec]">Chat</span></div>
    <div ref={list} role="log" aria-label="Community chat" tabIndex={0} className="h-36 overflow-y-auto px-4 py-1 text-sm text-[#ece6e1]" onScroll={event => {
      const el = event.currentTarget;
      follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
    }}>
      {messages?.map(message => <div key={message.id} className="flex items-baseline justify-between gap-3 py-1">
        <p className="min-w-0 [overflow-wrap:anywhere]"><UserAvatar userId={message.authorId} src={message.avatarUrl} size="sm" className="mr-1.5 size-5 align-middle" /><strong>{message.username ?? "Member"}</strong><span className="text-[#776d68]"> · </span>{message.body}</p>
        <time dateTime={message.at} className="shrink-0 text-xs tabular-nums text-[#a39892]">{clock.format(new Date(message.at))}</time>
      </div>)}
      {!messages?.length && !readError && <p className="py-2 text-[#a39892]">{messages ? "No messages yet. Start the conversation." : "Loading chat…"}</p>}
    </div>
    <form className="flex gap-2 px-2 pb-3 pt-2" onSubmit={async event => {
      event.preventDefault();
      if (sending || !draft.trim()) return;
      setSending(true);
      setSendError("");
      try {
        const result = await sendShout(draft);
        if (result.error) setSendError(result.error);
        else { setDraft(""); follow.current = true; await refresh(true); }
      } catch { setSendError("Could not send your message. Try again."); }
      finally { setSending(false); }
    }}>
      <input value={draft} onChange={event => setDraft(event.target.value)} readOnly={sending} maxLength={500} aria-label="Chat message" placeholder="Say something…" className="h-9 min-w-0 flex-1 rounded border border-[#272321] bg-black px-3 text-sm" />
      <button disabled={sending || !draft.trim()} className="flex items-center gap-1.5 rounded bg-[#bc392a] px-3 text-sm text-white disabled:opacity-50"><Send size={15} />Send</button>
    </form>
    {(sendError || readError) && <p role="status" className="px-3 pb-2 text-sm text-text-muted">{sendError || readError}</p>}
  </section>;
}
