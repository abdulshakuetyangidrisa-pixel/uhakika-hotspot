import { Admin } from "@prisma/client";

declare global {
  namespace Express {
    interface Request {
      admin?: Pick<Admin, "id" | "email" | "name" | "active">;
    }
  }
}

export {};
