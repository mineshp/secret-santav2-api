export interface User {
  admin: boolean;
  [key: string]: unknown;
}

export interface AppState {
  user?: User;
}
