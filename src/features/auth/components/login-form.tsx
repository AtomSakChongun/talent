"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Brand } from "@/components/ui/brand";
import {
  COMPANY_EMAIL_DOMAIN,
  COMPANY_NAME,
  isCompanyEmail,
} from "@/config/auth";
import type { UserRole } from "@/types/models";
import { login } from "../actions/login";
import type { LoginState } from "../types";

const ROLE_LABELS: Record<UserRole, string> = {
  Manager: "Manager",
  Lead: "Team Lead",
  Employee: "Employee",
};

export function LoginForm({
  next,
  demo,
}: {
  next?: string;
  demo: {
    password: string;
    accounts: { email: string; name: string; role: UserRole }[];
  };
}) {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    login,
    { email: "" },
  );
  const [email, setEmail] = useState(state.email);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  // Checked on blur and submit; cleared as soon as the person edits.
  const [emailError, setEmailError] = useState<string>();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const shownEmailError = emailError ?? state.errors?.email;
  const passwordError = state.errors?.password;
  const formError = state.errors?.form;

  // After the server answers with an error, put focus where the fix is.
  useEffect(() => {
    if (state.errors?.email) emailRef.current?.focus();
    else if (state.errors?.password || state.errors?.form) {
      passwordRef.current?.focus();
    }
  }, [state]);

  function checkEmail(value: string) {
    if (!value.trim()) return "Enter your work email.";
    if (!isCompanyEmail(value)) {
      return `Use your @${COMPANY_EMAIL_DOMAIN} work email.`;
    }
    return undefined;
  }

  return (
    <main className="login-split">
      <section className="login-story" aria-label="About TalentMatch">
        <Brand priority />
        <div className="login-story-body">
          <p className="login-headline">
            Staff every project with <mark>the people who fit.</mark>
          </p>
          <p className="login-story-copy">
            TalentMatch ranks your whole team by the skills a project needs and
            who’s free right now, and shows you why.
          </p>
        </div>
        <p className="login-story-foot">
          {COMPANY_NAME} internal tool · @{COMPANY_EMAIL_DOMAIN} accounts only
        </p>
      </section>

      <div className="login-side">
        <div className="login-panel">
          <h1>Sign in</h1>
          <p className="login-lede">
            Use your @{COMPANY_EMAIL_DOMAIN} work email.
          </p>

          <form
            className="login-form"
            action={formAction}
            noValidate
            onSubmit={(event) => {
              const problem = checkEmail(email);
              if (problem) {
                event.preventDefault();
                setEmailError(problem);
                emailRef.current?.focus();
              }
            }}
          >
            <input type="hidden" name="next" value={next ?? ""} />
            {formError && (
              <p className="login-alert" role="alert">
                {formError}
              </p>
            )}

            <div className="field">
              <label htmlFor="login-email">Work email</label>
              <input
                ref={emailRef}
                id="login-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="username"
                placeholder={`name@${COMPANY_EMAIL_DOMAIN}`}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setEmailError(undefined);
                }}
                onBlur={() => email && setEmailError(checkEmail(email))}
                aria-invalid={Boolean(shownEmailError)}
                aria-describedby={
                  shownEmailError ? "login-email-error" : undefined
                }
                required
              />
              {shownEmailError && (
                <p className="field-error" id="login-email-error">
                  {shownEmailError}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="login-password">Password</label>
              <div className="password-input">
                <input
                  ref={passwordRef}
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  aria-invalid={Boolean(passwordError || formError)}
                  aria-describedby={
                    passwordError ? "login-password-error" : undefined
                  }
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((shown) => !shown)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {passwordError && (
                <p className="field-error" id="login-password-error">
                  {passwordError}
                </p>
              )}
            </div>

            <button
              className="button primary full"
              type="submit"
              disabled={pending || !email || !password}
            >
              {pending ? "Signing in…" : "Sign in"}
            </button>
            <p className="login-help">
              Forgot your password? Ask your manager or IT to reset it.
            </p>
          </form>

          <section className="demo-accounts" aria-labelledby="demo-heading">
            <h2 id="demo-heading">Try a demo account</h2>
            <p>
              Fills the form for you. Password for all:{" "}
              <code>{demo.password}</code>
            </p>
            <ul>
              {demo.accounts.map((account) => (
                <li key={account.email}>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail(account.email);
                      setPassword(demo.password);
                      setEmailError(undefined);
                    }}
                  >
                    <strong>{account.name.split(" ")[0]}</strong>
                    <em>{ROLE_LABELS[account.role]}</em>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
