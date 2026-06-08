export interface User {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  /** ISO-8601 timestamp */
  createdAt: string;
}

export interface UserProfileUpdate {
  fullName?: string;
  avatarUrl?: string;
}
