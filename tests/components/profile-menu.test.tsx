import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/components/i18n-provider";
import { ProfileMenu } from "@/components/profile-menu";
import { useLanguageStore } from "@/store/useLanguageStore";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("next-themes", () => ({
  useTheme: () => ({ theme: "light", setTheme: vi.fn() }),
}));

describe("ProfileMenu sign out", () => {
  it("signs out only after a full hold", async () => {
    const onSignOut = vi.fn();
    render(
      <I18nProvider>
        <ProfileMenu
          displayName="Marina"
          username="marina"
          onSignOut={onSignOut}
        />
      </I18nProvider>,
    );
    await userEvent.click(
      screen.getByRole("button", { name: /menu da conta/i }),
    );
    const signOut = await screen.findByRole("menuitem", { name: /sair/i });

    fireEvent.pointerDown(signOut);
    await new Promise((r) => setTimeout(r, 200));
    fireEvent.pointerUp(signOut);
    expect(await screen.findByText(/continue segurando/i)).toBeInTheDocument();
    expect(onSignOut).not.toHaveBeenCalled();

    fireEvent.pointerDown(signOut);
    await waitFor(() => expect(onSignOut).toHaveBeenCalledTimes(1), {
      timeout: 2500,
    });
  });
});

describe("ProfileMenu language", () => {
  it("expands the language list and switches in place", async () => {
    useLanguageStore.setState({ language: "pt-br" });
    render(
      <I18nProvider>
        <ProfileMenu displayName="Marina" onSignOut={vi.fn()} />
      </I18nProvider>,
    );
    await userEvent.click(
      screen.getByRole("button", { name: /menu da conta/i }),
    );
    const toggle = await screen.findByRole("menuitem", { name: /idioma/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(toggle);
    await userEvent.click(
      screen.getByRole("menuitemradio", { name: "Español" }),
    );
    expect(useLanguageStore.getState().language).toBe("es-419");
    expect(
      screen.getByRole("menuitemradio", { name: "Español" }),
    ).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("menu", { name: "Cuenta" })).toBeInTheDocument();
    useLanguageStore.setState({ language: "pt-br" });
  });
});

describe("ProfileMenu focus", () => {
  it("opens on the first shortcut and closes on Tab", async () => {
    render(
      <I18nProvider>
        <ProfileMenu displayName="Marina" onSignOut={vi.fn()} />
      </I18nProvider>,
    );
    const trigger = screen.getByRole("button", { name: /menu da conta/i });
    await userEvent.click(trigger);
    const dashboard = await screen.findByRole("menuitem", {
      name: /dashboard|painel/i,
    });
    await waitFor(() => expect(dashboard).toHaveFocus());

    await userEvent.tab();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
