// src/data/users.ts
export interface User {
  id: string;
  nationalId: string;
  name: string;
  dateOfBirth: string;
  nationality: string;
  address: string;
  issuedAt: string;
  expiresAt: string;
}

// Mock eID user data
const users: User[] = [
  {
    id: "user-001",
    nationalId: "1234567890",
    name: "Hong Gildong",
    dateOfBirth: "1990-01-01",
    nationality: "Virtual Nation",
    address: "123 Main St, Seoul, Korea",
    issuedAt: "2023-01-01",
    expiresAt: "2033-01-01",
  },
  {
    id: "user-002",
    nationalId: "0987654321",
    name: "John Doe",
    dateOfBirth: "1985-05-15",
    nationality: "Virtual Nation",
    address: "456 Main St, Los Angeles, USA",
    issuedAt: "2022-06-15",
    expiresAt: "2032-06-15",
  },
  {
    id: "user-003",
    nationalId: "5678901234",
    name: "Jason Lee",
    dateOfBirth: "1995-08-20",
    nationality: "Virtual Nation",
    address: "789 ABC St, New York, USA",
    issuedAt: "2024-01-10",
    expiresAt: "2034-01-10",
  },
];

export default users;
