import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { AccountMenu } from "./account-menu";
import { ProfilePage } from "./profile-page";
import { Shoutbox } from "./shoutbox";
import { blobatarUri } from "blobatar/uri";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("@/app/(product)/shoutbox-actions", () => ({ sendShout: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const members = [
  { uid: "member-17", username: "alice" },
  { uid: "member-23", username: "bob" },
];
it.each(["missing", "uploaded", "broken"])("shows each member’s %s avatar across profile, menu and chat", async state => {
  const avatar = (id: string) => state === "missing" ? undefined : `/api/files/${id}`;
  const messages = members.map(({ uid, username }, id) => ({
    id, authorId: uid, username, avatarUrl: avatar(uid), body: "hello", at: "2026-01-01T12:00:00Z",
  }));
  vi.stubGlobal("fetch", vi.fn(async () => Response.json(messages)));
  for (const [index, viewer] of members.entries()) {
    const member = members[1 - index];
    const profile = {
      ...member, emailVerified: true, displayName: member.username, avatarUrl: avatar(member.uid), tagline: "", joined: "", lastSeen: "",
      reputation: 0, vouches: { positive: 0, neutral: 0, negative: 0 }, threads: 0, posts: 0,
      years: 0, badges: [], groups: [], activity: [], about: "", signature: { type: "doc", content: [{ type: "paragraph" }] },
    };
    const menu = render(<AccountMenu userId={viewer.uid} username={viewer.username} avatarUrl={avatar(viewer.uid)} />);
    const page = render(<ProfilePage profile={profile} viewerId={viewer.uid} />);
    render(<Shoutbox />);
    const log = screen.getByRole("log");
    await waitFor(() => expect(log.querySelectorAll("img")).toHaveLength(2));
    const surfaces = [
      [menu.container, viewer.uid], [page.container, member.uid],
      ...members.map(({ uid }, i) => [log.children[i], uid] as const),
    ] as const;
    for (const [surface, id] of surfaces) {
      const img = surface.querySelector("img")!;
      if (state !== "missing") expect(img.src).toBe(new URL(avatar(id)!, window.location.href).href);
      if (state === "broken") fireEvent.error(img);
      if (state !== "uploaded") expect(surface.querySelector("img")?.getAttribute("src")).toBe(blobatarUri(id));
    }
    cleanup();
  }
});
