export interface User {
  memberName: string;
  groupID: string;
  secretPassphrase: string;
  [key: string]: unknown;
}

export interface UserValidationResult {
  memberName?: string;
  groupID?: string;
  secretPassphrase?: string;
  error?: string;
  [key: string]: unknown;
}

export interface AuthUser {
  memberName: string;
  groupID: string;
  email: string;
  admin?: boolean;
}

export interface AuthContext {
  request: {
    body: Record<string, unknown>;
  };
  status: number;
  body: string | Record<string, unknown>;
}
