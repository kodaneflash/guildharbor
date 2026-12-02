"use client";

import { postAuthPath } from "@/lib/return-path";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Turnstile } from "@/components/turnstile";
import "./entry.css";

export function OutlawLogin({
  returnTo,
  isConfigured,
  isGoogleConfigured,
}: {
  returnTo: string;
  isConfigured: boolean;
  isGoogleConfigured: boolean;
}) {
  const [email, setEmail] = useState(false);
  const [challenge, setChallenge] = useState(false);
  const [token, setToken] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const handoff = postAuthPath(returnTo);
  async function google() {
    if (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !token) {
      setChallenge(true);
      return;
    }
    setPending(true);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: handoff,
        newUserCallbackURL: "/welcome?returnTo=" + encodeURIComponent(returnTo),
        fetchOptions: { headers: { "x-turnstile-token": token } },
      });
      if (result.error) throw new Error();
    } catch {
      setError("Google sign-in failed. Please try again.");
      setToken("");
      setAttempt((n) => n + 1);
    } finally {
      setPending(false);
    }
  }
  async function login(form: FormData) {
    setPending(true);
    setError("");
    const identifier = String(form.get("identifier")).trim();
    const password = String(form.get("password"));
    try {
      const result = identifier.includes("@")
        ? await authClient.signIn.email({ email: identifier, password })
        : await authClient.signIn.username({ username: identifier, password });
      if (result.error) {
        setError(result.error.message || "Sign-in failed.");
        return;
      }
      if (!(
        result.data &&
        "twoFactorRedirect" in result.data &&
        result.data.twoFactorRedirect
      ))
        window.location.assign(handoff);
    } catch {
      setError("Sign-in is temporarily unavailable.");
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="outlaw-entry">
      <section className="outlaw-box">
        <Image src="/outlaw-logo.png" alt="" width={56} height={42} />
        <h1>Log in to Outlaw</h1>
        {email ? (
          <form action={login}>
            <label>
              Email or username
              <input required name="identifier" autoComplete="username" />
            </label>
            <label>
              Password
              <input
                required
                name="password"
                type="password"
                autoComplete="current-password"
              />
            </label>
            <button disabled={pending || !isConfigured}>Sign in</button>
          </form>
        ) : (
          <div className="outlaw-methods">
            {challenge && <Turnstile attempt={attempt} onToken={setToken} />}
            <button
              className="outlaw-google"
              disabled={pending || !isConfigured || !isGoogleConfigured}
              onClick={google}
            >
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M21.8 12.2c0-.7-.1-1.4-.2-2.1H12v4h5.5a4.8 4.8 0 0 1-2.1 3.1 6.1 6.1 0 1 1 0-10.3l3-2.9A10.3 10.3 0 1 0 12 22.3c5.9 0 9.8-4.1 9.8-10.1Z" />
              </svg>
              Continue with Google
            </button>
            <button onClick={() => setEmail(true)}>Continue with email</button>
          </div>
        )}
        {error && (
          <p role="alert">
            {error} <Link href="/forgot-password">Reset password</Link>
          </p>
        )}
        <p>
          Don’t have an account?{" "}
          <Link href={"/sign-up?returnTo=" + encodeURIComponent(returnTo)}>
            Sign up
          </Link>
        </p>
      </section>
    </div>
  );
}
