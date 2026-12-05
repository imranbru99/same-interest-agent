export type AppRole = "ADMIN" | "STAFF" | "USER";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  notifyOnFile: boolean;
  role: AppRole;
  permissions: string[];
};

export type FileStatus = "pending" | "filed";
