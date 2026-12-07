import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { InteractiveLessonDemo } from "@/features/landing/components/InteractiveLessonDemo";

describe("InteractiveLessonDemo (Hero Class 8 Science · Pressure)", () => {
  const renderDemo = () =>
    render(
      <MemoryRouter>
        <InteractiveLessonDemo />
      </MemoryRouter>
    );

  it("renders authentic TopicChat error CorrectionBubble without fabricated nudge/hint pills", () => {
    renderDemo();

    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
    expect(screen.queryByText(/Concept nudge/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Explained on their own/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/A hint, not the answer/i)).not.toBeInTheDocument();

    expect(screen.getByText(/Class 8 Science · Pressure/i)).toBeInTheDocument();
    expect(screen.getByText(/Why do you think water tanks are kept on the roof\?/i)).toBeInTheDocument();

    expect(screen.getByText(/clean and away from dust\./i).tagName.toLowerCase()).toBe("del");
    expect(screen.getByText(/pressurised enough to flow down faster\./i).tagName.toLowerCase()).toBe("ins");
    expect(screen.getByText(/^Correct Answer:$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Needs correction emoji/i)).toHaveTextContent("😢");
  });

  it("emits user CorrectionBubble + AI reply on MCQ click, then flows inline into Predicted Score, Revision Sheet, and Session Complete", () => {
    renderDemo();

    // Stage 2 -> 3: Self-corrected student bubble (😊 + Verified Answer)
    fireEvent.click(screen.getByRole("button", { name: /Next step/i }));
    expect(screen.getByLabelText(/Mastered emoji/i)).toHaveTextContent("😊");
    expect(screen.getByText(/^Verified Answer:$/i)).toBeInTheDocument();

    // Stage 3 -> 4: MCQ options inside AI bubble (no emoji inside option button)
    fireEvent.click(screen.getByRole("button", { name: /Next step/i }));
    const optionBtn = screen.getByRole("button", {
      name: /Liquid pressure increases with depth, pushing harder near the bottom\./i,
    });
    expect(optionBtn.textContent).not.toContain("😊");
    fireEvent.click(optionBtn);

    // Stage 5: Emits student CorrectionBubble + Cloop AI reasoning reply
    expect(screen.getAllByLabelText(/Mastered emoji/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/Good reasoning — liquid pressure increases with depth/i)).toBeInTheDocument();

    // Stage 5 -> 6 -> 7: Predicted Score card + Revision Sheet + Session Complete banner
    fireEvent.click(screen.getByRole("button", { name: /Next step/i }));
    expect(screen.getByText(/^Predicted Score$/i)).toBeInTheDocument();
    expect(screen.getByText(/2 \/ 3/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Next step/i }));
    expect(screen.getByText(/📚 Revision Sheet/i)).toBeInTheDocument();
    expect(screen.getByText(/🚀 Practice Next Time/i)).toBeInTheDocument();
    expect(screen.getByText(/Session Complete! All learning goals achieved\./i)).toBeInTheDocument();
  });
});
