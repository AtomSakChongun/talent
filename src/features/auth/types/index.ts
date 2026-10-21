export type LoginState = {
  email: string;
  errors?: {
    email?: string;
    password?: string;
    /** Wrong credentials; never says which field was wrong. */
    form?: string;
  };
};
