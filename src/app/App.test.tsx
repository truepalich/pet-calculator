import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App.tsx";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("App", () => {
  it("renders the app heading", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { level: 1, name: /pet food calculator/i }),
    ).toBeInTheDocument();
  });

  it("renders the food calculator with exactly one disclaimer (AC-13)", () => {
    render(<App />);
    expect(
      screen.getByRole("button", { name: "Calculate" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/not veterinary advice/i)).toHaveLength(1);
  });

  it("stores and sends nothing and starts empty after a reload (AC-12)", async () => {
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const u = userEvent.setup();

    const { unmount } = render(<App />);
    await u.selectOptions(
      screen.getByRole("combobox", { name: "Species" }),
      "Dog",
    );
    await u.selectOptions(
      screen.getByRole("combobox", { name: "Life stage" }),
      "under 4 months",
    );
    await u.type(
      screen.getByRole("textbox", { name: "Ideal weight (kg)" }),
      "5",
    );
    await u.selectOptions(
      screen.getByRole("combobox", { name: "Food type" }),
      "dry",
    );
    await u.click(screen.getByRole("button", { name: "Calculate" }));
    expect(screen.getByRole("status")).toHaveTextContent("185 g");

    expect(setItem).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(document.cookie).toBe("");
    expect(
      screen.queryByLabelText(/name|e-?mail|password|sign in/i),
    ).not.toBeInTheDocument();

    unmount();
    render(<App />);
    expect(screen.getByRole("combobox", { name: "Species" })).toHaveValue("");
    expect(
      screen.getByRole("textbox", { name: "Ideal weight (kg)" }),
    ).toHaveValue("");
    expect(screen.getByRole("combobox", { name: "Food type" })).toHaveValue("");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });
});
