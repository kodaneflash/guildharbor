"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function ForumSearch() {
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey) ||
          event.altKey || event.shiftKey || event.defaultPrevented || event.isComposing) return;
      if (document.querySelector('[aria-modal="true"], [role="dialog"][data-open]') && !input.current) return;
      event.preventDefault();
      if (!event.repeat) setOpen(true);
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  return <Dialog.Root open={open} onOpenChange={setOpen}>
    <Dialog.Trigger ref={trigger} aria-keyshortcuts="Meta+K Control+K" aria-label="Search threads and posts"
      className="flex h-9 min-w-0 max-w-sm flex-1 items-center gap-2 rounded-md border border-border bg-transparent px-3 text-left text-sm text-text-muted hover:border-border-strong">
      <Search className="size-4 shrink-0" aria-hidden="true" />
      <span className="flex-1 truncate">Search threads and posts</span>
      <kbd aria-hidden="true" className="hidden rounded bg-panel-strong px-1.5 py-0.5 text-xs sm:inline">⌘ K</kbd>
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop className="fixed inset-0 z-[80] bg-black/55 transition-opacity duration-200 ease-out data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none" />
      <Dialog.Popup initialFocus={input} finalFocus={trigger}
        className="forum-search-popup fixed inset-x-4 top-16 z-[81] mx-auto max-w-2xl rounded-2xl border border-border bg-panel shadow-2xl transition-[opacity,translate] duration-200 ease-out data-starting-style:-translate-y-1 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none md:top-24">
        <Dialog.Title className="sr-only">Search threads and posts</Dialog.Title>
        <form action="/search" role="search" className="flex items-center gap-3 px-4 py-3">
          <button type="submit" aria-label="Submit search" className="p-1 text-text-muted"><Search className="size-5" /></button>
          <input ref={input} type="search" name="q" maxLength={200} required aria-label="Search threads and posts" placeholder="Search threads and posts" className="h-9 min-w-0 flex-1 bg-transparent text-base outline-none" />
          <Dialog.Close aria-label="Close search" className="rounded border border-border px-2 py-1 text-xs text-text-muted">Esc</Dialog.Close>
        </form>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>;
}
