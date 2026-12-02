"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Brand } from "@/components/ui/brand";
import { LanguageSwitch } from "@/components/ui/language-switch";
import {
  COMPANY_EMAIL_DOMAIN,
  COMPANY_NAME,
  isCompanyEmail,
} from "@/config/auth";
import { useLocale } from "@/stores/locale-store";
import { login } from "../actions/login";
import type { LoginState } from "../types";

export function LoginForm({ next }: { next?: string }) {
  const { t } = useLocale();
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
    if (!value.trim()) return t("login.enterEmail");
    if (!isCompanyEmail(value)) {
      return t("login.useWorkEmail", { domain: COMPANY_EMAIL_DOMAIN });
    }
    return undefined;
  }

  return (
    <main className="login-split">
      <section className="login-story" aria-label={t("login.about")}>
        <Brand priority />
        <div className="login-story-body">
          <p className="login-headline">
            {t("login.headline")} <mark>{t("login.headlineMark")}</mark>
          </p>
          <p className="login-story-copy">{t("login.story")}</p>
        </div>
        <p className="login-story-foot">
          {t("login.foot", {
            company: COMPANY_NAME,
            domain: COMPANY_EMAIL_DOMAIN,
          })}
        </p>
      </section>

      <div className="login-side">
        <div className="login-lang">
          <LanguageSwitch />
        </div>
        <div className="login-panel">
          <h1>{t("login.title")}</h1>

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
              <label htmlFor="login-email">{t("login.email")}</label>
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
              <label htmlFor="login-password">{t("login.password")}</label>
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
                  aria-label={
                    showPassword
                      ? t("login.hidePassword")
                      : t("login.showPassword")
                  }
                  onClick={() => setShowPassword((shown) => !shown)}
                >
                  {showPassword ? t("login.hide") : t("login.show")}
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
              {pending ? t("login.submitting") : t("login.submit")}
            </button>
            <p className="login-help">{t("login.help")}</p>
          </form>
        </div>
      </div>
    </main>
  );
}
