export interface LoginResponse {
  token: string;
  roles: string[];  // ← changer role en roles
  userId: string;
  username: string;
  email: string;
}