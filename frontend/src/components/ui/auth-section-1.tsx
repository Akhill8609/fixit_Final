"use client";

import { GrainGradient } from "@paper-design/shaders-react";
import { useState } from "react";
import type { ReactNode } from "react";

interface AuthSectionOneProps {
  onEmailLogin?: (email: string, password: string) => void;
  onGoogleLogin?: () => void;
  onAppleLogin?: () => void;
  onSandboxLogin?: (role: 'user' | 'technician' | 'admin') => void;
  loading?: boolean;
  brandName?: string;
  tagline?: string;
  heroTitle?: ReactNode;
  heroCtaLabel?: string;
  heroCtaHref?: string;
}

export default function AuthSectionOne({
  onEmailLogin,
  onGoogleLogin,
  onAppleLogin,
  onSandboxLogin,
  loading = false,
  brandName = "FIXIT",
  tagline = "AI-Powered Home Maintenance",
  heroTitle = (
    <>
      Fix fast,
      <br />
      Live better
    </>
  ),
  heroCtaLabel = "Explore our services",
  heroCtaHref = "/",
}: AuthSectionOneProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const handleSubmit = () => {
    if (onEmailLogin) {
      onEmailLogin(email, password);
    }
  };

  return (
    <section className="min-h-screen bg-white p-3 text-black antialiased [font-synthesis:none]">
      <div className="grid min-h-[calc(100vh-1.5rem)] gap-6 lg:grid-cols-[0.94fr_1.06fr]">
        {/* ── Left Panel: Form ── */}
        <div className="flex min-h-[760px] items-start rounded-md border border-black/20 bg-white px-6 py-12 sm:px-10 lg:min-h-0 lg:px-14 lg:py-28 xl:px-20">
          <div className="mx-auto w-full max-w-[590px]">
            {/* Brand Header */}
            <div>
              <h1 className="whitespace-nowrap text-3xl font-medium tracking-[-0.04em] sm:text-4xl lg:text-[42px] lg:leading-[1.05] xl:text-[50px]">
                {isSignUp ? "Create an account" : `Welcome to ${brandName}`}
              </h1>
              <p className="mt-3 whitespace-nowrap text-lg leading-snug text-black/60 sm:text-xl lg:text-2xl xl:text-3xl">
                {isSignUp ? tagline : "Sign in to your account"}
              </p>
            </div>

            {/* Social Buttons */}
            <div className="mt-12 grid gap-5 sm:grid-cols-2">
              <SocialButton
                icon={<GoogleIcon />}
                label={isSignUp ? "Sign up with Google" : "Sign in with Google"}
                onClick={onGoogleLogin}
              />
              <SocialButton
                icon={<AppleIcon />}
                label={isSignUp ? "Sign up with Apple" : "Sign in with Apple"}
                onClick={onAppleLogin}
              />
            </div>

            <div className="my-10 text-center text-xl font-medium text-black/60">
              or
            </div>

            {/* Form */}
            <form
              className="space-y-5"
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmit();
              }}
            >
              {isSignUp && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <FieldBox
                    label="First Name"
                    placeholder="Your first name"
                    value={firstName}
                    onChange={setFirstName}
                  />
                  <FieldBox
                    label="Last Name"
                    placeholder="Your last name"
                    value={lastName}
                    onChange={setLastName}
                  />
                </div>
              )}

              <FieldBox
                label="Email"
                placeholder="you@example.com"
                value={email}
                onChange={setEmail}
                type="email"
              />
              <FieldBox
                label="Password"
                placeholder="••••••••"
                value={password}
                onChange={setPassword}
                type="password"
              />

              {isSignUp && (
                <div className="space-y-4 pt-2 text-sm leading-5 text-black/30 sm:text-[15px]">
                  <CheckboxLine>
                    I don't want to receive emails about FIXIT feature updates
                  </CheckboxLine>
                  <CheckboxLine>
                    <>
                      By creating an account, you agree to our{" "}
                      <a
                        href="#"
                        className="font-medium text-black/45 underline underline-offset-2"
                      >
                        Terms and Services
                      </a>{" "}
                      and{" "}
                      <a
                        href="#"
                        className="font-medium text-black/45 underline underline-offset-2"
                      >
                        Privacy Policy
                      </a>
                    </>
                  </CheckboxLine>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-9 flex h-12 w-full items-center justify-center rounded-[10px] border border-black/40 bg-black text-xl font-medium text-white transition-colors hover:bg-black/85 disabled:opacity-50"
              >
                {loading
                  ? "Authenticating..."
                  : isSignUp
                  ? "Create Account"
                  : "Sign In"}
              </button>
            </form>

            {/* Toggle Sign In / Sign Up */}
            <p className="mt-6 text-center text-sm text-black/40">
              {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
              <button
                type="button"
                onClick={() => setIsSignUp(!isSignUp)}
                className="font-medium text-black underline underline-offset-2"
              >
                {isSignUp ? "Sign in" : "Sign up"}
              </button>
            </p>

            {/* Sandbox Role Access */}
            {onSandboxLogin && (
              <>
                <div className="relative my-8 flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-black/10"></div>
                  </div>
                  <span className="relative bg-white px-4 text-xs font-medium uppercase tracking-widest text-black/30">
                    Sandbox Access
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <SandboxButton
                    label="Client"
                    sub="Diagnose & book"
                    onClick={() => onSandboxLogin("user")}
                    disabled={loading}
                  />
                  <SandboxButton
                    label="Technician"
                    sub="Manage jobs"
                    onClick={() => onSandboxLogin("technician")}
                    disabled={loading}
                  />
                  <SandboxButton
                    label="Admin"
                    sub="Oversee platform"
                    onClick={() => onSandboxLogin("admin")}
                    disabled={loading}
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* ── Right Panel: Gradient Hero ── */}
        <div className="relative flex min-h-[720px] overflow-hidden rounded-md bg-black p-8 text-white sm:p-12 lg:min-h-0">
          <GrainGradient
            speed={1}
            scale={1}
            rotation={0}
            offsetX={0}
            offsetY={0}
            softness={0.5}
            intensity={0.5}
            noise={0.25}
            shape="corners"
            frame={2854.5}
            colors={["#FFFFFF", "#FC7819", "#FC7819", "#FFFFFF"]}
            colorBack="#00000000"
            className="absolute inset-0 bg-black"
          />

          <div className="relative z-10 flex h-full w-full flex-col justify-between">
            <h2 className="max-w-[620px] pt-0 text-5xl font-medium tracking-[-0.05em] text-white sm:text-6xl lg:pt-16 lg:text-[64px] lg:leading-[0.98] xl:text-[70px]">
              {heroTitle}
            </h2>

            <a
              href={heroCtaHref}
              className="mb-0 inline-flex h-12 max-w-full items-center gap-3 rounded-[10px] border border-white/25 px-5 text-base font-medium text-white/85 backdrop-blur-sm transition-colors hover:border-white/45 hover:text-white xl:mb-32 xl:px-6 xl:text-2xl"
            >
              <FixitIcon className="size-5 shrink-0 xl:size-7" />
              <span className="truncate whitespace-nowrap">{heroCtaLabel}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Sub-components ── */

function SocialButton({
  icon,
  label,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-10 items-center justify-center gap-2 rounded-[10px] border border-black/25 bg-white px-3 text-sm leading-none text-black transition-colors hover:bg-black/[0.03] xl:text-[19px]"
    >
      <span className="shrink-0">{icon}</span>
      <span className="whitespace-nowrap">{label}</span>
    </button>
  );
}

function FieldBox({
  label,
  placeholder,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (val: string) => void;
  type?: string;
}) {
  return (
    <label className="flex h-14 flex-col justify-center rounded-[10px] border border-black/25 bg-white px-5 xl:text-xl">
      <span className="text-[10px] font-medium uppercase tracking-wider text-black/40">
        {label}
      </span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 truncate bg-transparent text-sm text-black outline-none placeholder:text-black/30"
      />
    </label>
  );
}

function SandboxButton({
  label,
  sub,
  onClick,
  disabled,
}: {
  label: string;
  sub: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex flex-col items-center justify-center gap-0.5 rounded-[10px] border border-black/15 bg-white p-4 text-center transition-colors hover:border-black/40 hover:bg-black/[0.02] disabled:opacity-50"
    >
      <span className="text-sm font-semibold text-black">{label}</span>
      <span className="text-[11px] text-black/40">{sub}</span>
    </button>
  );
}

function CheckboxLine({ children }: { children: ReactNode }) {
  return (
    <label className="flex items-start gap-3">
      <span className="relative mt-1 size-3.5 shrink-0">
        <input
          type="checkbox"
          className="peer size-full appearance-none rounded-[2px] border border-black/25 bg-white checked:border-black checked:bg-black"
        />
        <svg
          viewBox="0 0 12 12"
          className="pointer-events-none absolute inset-0 hidden size-full p-0.5 text-white peer-checked:block"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3 6.2 5 8.1 9 3.9"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span>{children}</span>
    </label>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84Z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z"
        fill="#EB4335"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M17.05 12.54c-.03-3.02 2.47-4.47 2.58-4.54-1.41-2.06-3.6-2.34-4.38-2.37-1.86-.19-3.64 1.1-4.58 1.1-.95 0-2.42-1.07-3.98-1.04-2.05.03-3.94 1.19-4.99 3.02-2.13 3.69-.54 9.16 1.53 12.15 1.01 1.46 2.22 3.1 3.81 3.04 1.53-.06 2.11-.99 3.96-.99s2.37.99 3.99.96c1.65-.03 2.69-1.49 3.69-2.96 1.16-1.69 1.64-3.33 1.66-3.41-.04-.02-3.2-1.23-3.24-4.87ZM14.03 3.66c.84-1.02 1.41-2.43 1.25-3.84-1.21.05-2.68.81-3.55 1.83-.78.9-1.46 2.34-1.28 3.72 1.35.1 2.73-.69 3.58-1.71Z" />
    </svg>
  );
}

function FixitIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </svg>
  );
}
