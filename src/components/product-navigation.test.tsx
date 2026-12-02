import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { ProductNavigation } from "./product-navigation";

const route = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));
beforeAll(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
});
afterEach(cleanup);

function renderNavigation() {
  render(<ProductNavigation account={null}><main>Directory</main></ProductNavigation>);
}

describe("product navigation", () => {
  it.each([
    ["/", "Home"], ["/marketplace/categories/design", "Marketplace"],
    ["/account/orders/order-id", "Orders"], ["/account/wallet/deposits/request-id", "Wallet"],
    ["/affiliate", "Referrals"], ["/threads/12/discussion", "Forum"],
    ["/messages", "Messages"], ["/escrow", "Escrow"], ["/marketplace-other", null],
  ])("highlights the matching product destination for %s", (pathname, label) => {
    route.pathname = pathname!;
    renderNavigation();
    const links = within(screen.getByRole("navigation", { name: "Product navigation" })).getAllByRole("link");
    expect(links.filter(link => link.getAttribute("aria-current") === "page").map(link => link.textContent)).toEqual(label ? [label] : []);
  });
});
