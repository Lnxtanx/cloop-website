import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { InteractiveLessonDemo } from "@/features/landing/components/InteractiveLessonDemo";

describe("InteractiveLessonDemo (Hero Science · Maths · Geography Board Demos)", () => {
  const renderDemo = () =>
    render(
      <MemoryRouter>
        <InteractiveLessonDemo />
      </MemoryRouter>
    );

  it("renders Science by default with authentic diff correction, animated SVG visual, and zero fabricated pills", () => {
    renderDemo();

    expect(screen.queryByText(/Concept nudge/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Explained on their own/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/^DEMO$/i)).not.toBeInTheDocument();

    expect(screen.getByText(/Class 8 Science · Force & Motion/i)).toBeInTheDocument();
    expect(screen.getByText(/Two teams pull the same heavy crate in tug-of-war/i)).toBeInTheDocument();

    expect(screen.getByText(/so forces add up to 130 N\./i).tagName.toLowerCase()).toBe("del");
    expect(screen.getByText(/in opposite ways, so net force = 80 - 50 = 30 N left\./i).tagName.toLowerCase()).toBe("ins");
    expect(screen.getByText(/^Correct Answer:$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Needs correction emoji/i)).toHaveTextContent("😢");
    expect(screen.getByText(/Force Vector Cancellation/i)).toBeInTheDocument();
  });

  it("switches smoothly between Science, Maths, and Geography tabs at the top", () => {
    renderDemo();

    fireEvent.click(screen.getByRole("tab", { name: /^Maths$/i }));
    expect(screen.getByText(/Class 9 Maths · Linear Graphs/i)).toBeInTheDocument();
    expect(screen.getByText(/Look at the line y = 2x - 4/i)).toBeInTheDocument();
    expect(screen.getByText(/Animated Plot: y = 2x - 4/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /^Geography$/i }));
    expect(screen.getByText(/Class 9 Geography · Monsoon Rain/i)).toBeInTheDocument();
    expect(screen.getByText(/Mumbai gets heavy monsoon rain while Pune/i)).toBeInTheDocument();
    expect(screen.getByText(/Monsoon Map: Mumbai -> Pune Rain Shadow/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /^Science$/i }));
    expect(screen.getByText(/Class 8 Science · Force & Motion/i)).toBeInTheDocument();
  });

  it("flows through student mastery, interactive MCQ, Predicted Score, and Revision Sheet", () => {
    renderDemo();

    // Beat 4 -> Beat 6: Self-corrected student bubble (😊 + Verified Answer)
    fireEvent.click(screen.getByRole("button", { name: /Next step/i }));
    expect(screen.getByLabelText(/Mastered emoji/i)).toHaveTextContent("😊");
    expect(screen.getByText(/^Verified Answer:$/i)).toBeInTheDocument();

    // Beat 6 -> Beat 7 -> Beat 8: MCQ card
    fireEvent.click(screen.getByRole("button", { name: /Next step/i }));
    fireEvent.click(screen.getByRole("button", { name: /Next step/i }));
    const optionBtn = screen.getByRole("button", {
      name: /Net force is 8 N right, so the book accelerates to the right\./i,
    });
    fireEvent.click(optionBtn);

    expect(screen.getAllByLabelText(/Mastered emoji/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/subtracting opposing friction leaves an 8 N unbalanced force/i)).toBeInTheDocument();

    // Beat 11 -> Beat 12 -> Beat 13: Predicted Score + Revision Sheet + Session Complete
    fireEvent.click(screen.getByRole("button", { name: /Next step/i }));
    expect(screen.getByText(/^Predicted Score$/i)).toBeInTheDocument();
    expect(screen.getByText(/2 \/ 3/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Next step/i }));
    expect(screen.getByText(/📚 Revision Sheet/i)).toBeInTheDocument();
    expect(screen.getByText(/🚀 Practice Next Time/i)).toBeInTheDocument();
    expect(screen.getByText(/Session Complete! All learning goals achieved\./i)).toBeInTheDocument();
  });
});
