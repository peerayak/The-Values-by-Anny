export interface UserProfile {
  uid: string;
  email: string;
  phoneNumber: string;
  role: 'user' | 'admin';
  createdAt: Date;
  updatedAt: Date;
}
