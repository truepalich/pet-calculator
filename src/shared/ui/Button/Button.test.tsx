import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button.tsx";

describe("Button", () => {
  it("is a submit button by default", () => {
    render(<Button>Calculate</Button>);
    expect(screen.getByRole("button", { name: "Calculate" })).toHaveAttribute(
      "type",
      "submit",
    );
  });

  it("accepts an explicit type and handles clicks", async () => {
    const onClick = vi.fn();
    render(
      <Button type="button" onClick={onClick}>
        Reset
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Reset" });
    expect(button).toHaveAttribute("type", "button");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });
});
