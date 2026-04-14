export interface CreateUserRequest {
  username: string;
  password: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  gender?: string;
  age?: number;
  roles?: string[]; // Optionnel, par défaut ["CUSTOMER"]
}