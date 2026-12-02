"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export function VerificationBanner({ email }: { email: string }) {
  const router = useRouter();
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();

  function submit(code?: string) {
    start(async () => {
      try {
        const path = code ? "verify-email" : "send-verification-otp";
        const response = await fetch("/api/auth/email-otp/" + path, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(code ? { email, otp: code } : { email, type: "email-verification" }),
        });
        if (!response.ok) throw new Error();
        if (code) router.refresh();
        else { setSent(true); setMessage("Code sent to " + email); }
      } catch {
        setMessage(code ? "Check your code or request a new one." : "Could not send a code. Try again shortly.");
      }
    });
  }
  return <aside aria-label="Email verification" className="site-container py-2 text-body-sm text-text-muted">
    Verify your email to post in the forums.{" "}
    <button disabled={pending} className="underline" onClick={() => submit()}>{sent ? "Resend code" : "Verify email"}</button>
    {sent && <form className="mt-2 flex items-center gap-3" action={data => submit(String(data.get("code")))}>
      <label>Verification code <input className="field w-24" name="code" required autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6}/></label>
      <button disabled={pending} className="underline">Confirm</button>
    </form>}
    <span role="status" className="ml-2">{message}</span>
  </aside>;
}
