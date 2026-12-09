import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Signup from "@/features/auth/Signup";
import * as signupApi from "@/lib/api/signup";

vi.mock("@/lib/api/signup", () => ({
  getSignupOptions: vi.fn(),
  signupUser: vi.fn(),
  resendGuestIdCode: vi.fn(),
}));

describe("Cloop Signup chat flow with email, phone & Resend", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Element.prototype.scrollIntoView = vi.fn();

    vi.mocked(signupApi.getSignupOptions).mockResolvedValue({
      grades: ["Grade 8"],
      boards: [{ id: 1, code: "CBSE", name: "CBSE" }],
      subjects: [{ id: 10, code: "SCI", name: "Science" }],
      languages: [{ id: 2, code: "EN", name: "English" }],
    });

    vi.mocked(signupApi.signupUser).mockResolvedValue({
      token: "jwt-token-123",
      guestId: "GUEST-84920",
      emailSent: true,
      emailError: null,
      user: {
        user_id: 42,
        name: "Aarav",
        email: "aarav@example.com",
        phone: "+919876543210",
        guest_id: "GUEST-84920",
      },
    });

    vi.mocked(signupApi.resendGuestIdCode).mockResolvedValue({
      success: true,
      emailSent: true,
      email: "aarav@example.com",
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("collects name, validates email & phone, submits payload, displays Guest ID & email status, and supports resend", async () => {
    render(
      <MemoryRouter initialEntries={["/signup"]}>
        <Signup />
      </MemoryRouter>
    );

    await screen.findByText(/What's your name\?/i);

    const submitText = (value: string) => {
      const input = screen.getByLabelText("Your answer");
      fireEvent.change(input, { target: { value } });
      fireEvent.submit(input.closest("form")!);
    };

    // Step 1: Name
    submitText("Aarav");
    await screen.findByText(/What's your email address\?/i, {}, { timeout: 2000 });

    // Step 2: Invalid email blocked, valid email accepted
    submitText("bad-email");
    expect(screen.getByText(/Please enter a valid email address/i)).toBeInTheDocument();
    submitText("Aarav@Example.com");
    await screen.findByText(/What's your phone number\?/i, {}, { timeout: 2000 });

    // Step 3: Invalid phone blocked, valid phone accepted
    submitText("1234");
    expect(screen.getByText(/Please enter a valid phone number/i)).toBeInTheDocument();
    submitText("+91 98765 43210");
    await screen.findByText(/Which board do you follow\?/i, {}, { timeout: 2000 });

    // Step 4: Board
    fireEvent.click(screen.getByRole("button", { name: "CBSE" }));
    await screen.findByText(/Which class\/grade are you in for CBSE\?/i, {}, { timeout: 2000 });

    // Step 5: Grade
    fireEvent.click(screen.getByRole("button", { name: "Grade 8" }));
    await screen.findByText(/Pick the subjects you want to learn/i, {}, { timeout: 2000 });

    // Step 6: Subjects
    fireEvent.click(screen.getByRole("button", { name: "Science" }));
    fireEvent.click(screen.getByRole("button", { name: /Continue with 1 selected/i }));
    await screen.findByText(/What's your preferred language for learning\?/i, {}, { timeout: 2000 });

    // Step 7: Language triggers signup
    fireEvent.click(screen.getByRole("button", { name: "English" }));

    await waitFor(() => {
      expect(signupApi.signupUser).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Aarav",
          email: "aarav@example.com",
          phone: "+919876543210",
          board: "1",
          grade_level: "Grade 8",
          subjects: ["10"],
          preferred_language: "2",
        })
      );
    });

    // Completion card displays Guest ID + email delivery confirmation + resend
    expect((await screen.findAllByText("GUEST-84920")).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/We've also sent your Guest ID to aarav@example\.com/i)).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Resend Guest ID email/i }));
    });
    expect(signupApi.resendGuestIdCode).toHaveBeenCalledWith("jwt-token-123");
  });
});
