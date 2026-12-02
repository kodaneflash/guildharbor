import { redirect } from "next/navigation";
import { safeReturnPath } from "@/lib/return-path";
import { getSession } from "@/lib/session";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string }>;
}) {
  const destination = safeReturnPath((await searchParams).returnTo);
  if (!(await getSession())) redirect("/sign-in?returnTo=" + encodeURIComponent(destination));
  redirect(destination);
}
