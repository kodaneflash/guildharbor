"use client";
import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { createTelegramLinkAction } from "@/app/(product)/account/telegram-actions";
import { saveZone, saveUpdates } from "@/app/(auth)/welcome/actions";
import { OnboardingLogo } from "./onboarding-logo";
import styles from "./onboarding.module.css";
import "./entry.css";

const titles = [
  "Set your account username",
  "Connect Telegram",
  "Subscribe to updates",
];
const descriptions = [
  "Choose how you appear in the Outlaw forum.",
  "Connect your Telegram account to receive forum alerts.",
  "Choose which forum emails you’d like to receive.",
];
export function Welcome(props: {
  loginOnly: boolean;
  username: string;
  timezone: string;
  telegram: boolean;
  destination: string;
  messages: boolean;
  replies: boolean;
}) {
  const [intro, setIntro] = useState(true);
  const [step, setStep] = useState(0);
  const [username, setUsername] = useState(props.username);
  const [zone, setZone] = useState(props.timezone);
  const [link, setLink] = useState("");
  const [messages, setMessages] = useState(props.messages);
  const [replies, setReplies] = useState(props.replies);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!intro) return;
    // Also complete if the CSS animation finished before React hydrated.
    const delay = matchMedia("(prefers-reduced-motion: reduce)").matches ? 650 : 4300;
    const timer = window.setTimeout(() => {
      if (props.loginOnly) window.location.replace(props.destination);
      else setIntro(false);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [intro, props.loginOnly, props.destination]);
  function finishIntro() {
    if (props.loginOnly) window.location.replace(props.destination);
    else setIntro(false);
  }
  async function proceed() {
    setBusy(true);
    setError("");
    try {
      if (step === 0) {
        if (username !== props.username) {
          const result = await authClient.updateUser({
            username,
            displayUsername: username,
          });
          if (result.error)
            throw new Error(result.error.message || "Choose another username.");
        }
        const allowed = await saveZone(zone);
        if (!allowed) {
          window.location.assign(props.destination);
          return;
        }
      }
      if (step === 2) {
        await saveUpdates(messages, replies);
        window.location.assign(props.destination);
        return;
      }
      setStep(step + 1);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Unable to save. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div
      className={`entry-page outlaw-welcome ${styles.shell}`}
      data-intro={intro}
      data-first-profile={step === 0}
    >
      <div className="entry-surface" inert={intro}>
        <section
          className={styles.step}
          key={step}
          data-motion-layer="entering"
        >
          <header className="entry-heading">
            <h1>{titles[step]}</h1>
            <p>{descriptions[step]}</p>
          </header>
          <form
            className="entry-form"
            onSubmit={(e) => {
              e.preventDefault();
              void proceed();
            }}
          >
            <fieldset disabled={busy} className={styles.controls}>
              {step === 0 && (
                <>
                  <label>
                    Account username
                    <div className="outlaw-prefix">
                      <span>outlaw.app/</span>
                      <input
                        autoComplete="username"
                        required
                        minLength={3}
                        maxLength={30}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                      />
                    </div>
                  </label>
                  <label>
                    Timezone
                    <select
                      value={zone}
                      onChange={(e) => setZone(e.target.value)}
                    >
                      {Array.from(
                        new Set([
                          zone,
                          "UTC",
                          ...Intl.supportedValuesOf("timeZone"),
                        ]),
                      ).map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                </>
              )}
              {step === 1 && (
                <>
                  {link ? (
                    <a href={link} target="_blank" rel="noreferrer">
                      Open Telegram and press Start
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled={!props.telegram}
                      onClick={async () => {
                        setBusy(true);
                        try {
                          const result = await createTelegramLinkAction();
                          if (result.link) setLink(result.link);
                          else setError(result.error || "Link unavailable.");
                        } catch {
                          setError("Telegram linking is unavailable.");
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      <Send size={15} style={{ display: "inline" }} /> Telegram
                      bot setup
                    </button>
                  )}
                  {!props.telegram && (
                    <p>Telegram linking is currently unavailable.</p>
                  )}
                </>
              )}
              {step === 2 && (
                <div className={styles.preferences}>
                  {(
                    [
                      [
                        messages,
                        setMessages,
                        "Private messages",
                        "Email me when a member sends a message.",
                      ],
                      [
                        replies,
                        setReplies,
                        "Thread replies",
                        "Email me about replies to subscribed threads.",
                      ],
                    ] as const
                  ).map(([checked, set, label, detail]) => (
                    <div className={styles.preference} key={label}>
                      <div>
                        <strong>{label}</strong>
                        <p>{detail}</p>
                      </div>
                      <button
                        className={styles.switch}
                        type="button"
                        role="switch"
                        aria-label={label}
                        aria-checked={checked}
                        data-state={checked ? "checked" : "unchecked"}
                        onClick={() => set(!checked)}
                      >
                        <span className={styles.thumb} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </fieldset>
            {error && <p role="status">{error}</p>}
            <div className={styles.actions}>
              {step > 0 && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setError("");
                    setStep(step - 1);
                  }}
                >
                  Back
                </button>
              )}
              <button disabled={busy}>
                {step === 2
                  ? "Finish"
                  : step === 1 && !link
                    ? "Skip"
                    : "Continue"}
              </button>
            </div>
          </form>
        </section>
      </div>
      <div className={styles.progress}>
        {titles.map((t, i) => (
          <span key={t} data-current={i === step} data-done={i < step} />
        ))}
      </div>
      {intro && <OnboardingLogo onComplete={finishIntro} />}
    </div>
  );
}
