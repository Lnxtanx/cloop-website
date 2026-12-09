export interface SignupResponse {
  token?: string;
  user: {
    id?: string;
    user_id: number;
    email: string;
    phone?: string | null;
    guest_id?: string | null;
    name: string;
    created_at?: string;
    num_chats?: number;
    num_lessons?: number;
  };
  guestId?: string;
  emailSent?: boolean;
  emailError?: string | null;
}

export interface SignupData {
  name: string;
  email: string;
  phone: string;
  guestId?: string;
  grade_level?: string;
  board?: string;
  subjects?: string[];
  preferred_language?: string;
  study_goal?: string;
}

export interface SignupOptions {
  grades: string[];
  boards: Array<{ id: number; code: string; name: string; description?: string }>;
  subjects: Array<{ id: number; code?: string; name: string; category?: string }>;
  languages: Array<{ id: number; code: string; name: string; native_name?: string; is_active?: boolean }>;
}

export interface ResendCodeResponse {
  success: boolean;
  emailSent: boolean;
  email?: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://api.cloopapp.com";

export const getSignupOptions = async (
  boardId?: string | number,
  grade?: string
): Promise<SignupOptions> => {
  const params = new URLSearchParams();
  if (boardId !== undefined && boardId !== null && String(boardId).trim() !== "") {
    params.set("board_id", String(boardId));
  }
  if (grade && grade.trim() !== "") {
    params.set("grade", grade.trim());
  }
  const query = params.toString();
  const url = query
    ? `${API_BASE_URL}/api/signup/options?${query}`
    : `${API_BASE_URL}/api/signup/options`;
  const response = await fetch(url, { method: "GET", headers: { "Content-Type": "application/json" } });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || "Failed to fetch signup options");
  }
  return response.json();
};

export const signupUser = async (userData: SignupData): Promise<SignupResponse> => {
  const response = await fetch(`${API_BASE_URL}/api/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || "Signup failed");
  }
  return response.json();
};

export const resendGuestIdCode = async (token: string): Promise<ResendCodeResponse> => {
  const response = await fetch(`${API_BASE_URL}/api/signup/resend-code`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || "Failed to resend Guest ID email");
  }
  return response.json();
};
