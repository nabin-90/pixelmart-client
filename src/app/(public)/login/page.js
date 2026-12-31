"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CircleAlert, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";

import AuthField from "@/app/components/auth/AuthField";
import AuthShell from "@/app/components/auth/AuthShell";
import GoogleButton, {
  GoogleDivider,
} from "@/app/components/auth/GoogleButton";
import { Button } from "@/app/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { getSafeAuthErrorMessage } from "@/lib/auth-error-message.mjs";
import {
  getSafeCallbackUrl,
  resolvePostAuthRedirect,
} from "@/lib/auth-redirect";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackURL = getSafeCallbackUrl(searchParams.get("callbackURL"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearFieldError = (field) => {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
    setFormError("");
  };

  const validate = () => {
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!password) {
      nextErrors.password = "Password is required.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setFormError("");
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const { data, error } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (error) {
        const message = getSafeAuthErrorMessage(error, {
          invalidCredentials: true,
        });
        setFormError(message);
        toast.error(message);
        return;
      }

      toast.success("Welcome back to PixelMart!");
      const { data: sessionData } = await authClient.getSession();
      const role = sessionData?.user?.role ?? data?.user?.role;
      router.replace(resolvePostAuthRedirect(role, callbackURL));
      router.refresh();
    } catch {
      const message = "Something went wrong. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const registerHref = callbackURL
    ? `/register?callbackURL=${encodeURIComponent(callbackURL)}`
    : "/register";

  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight text-ink">
        Welcome back
      </h1>
      <p className="mt-2 text-[15px] leading-relaxed text-ink/60">
        Log in to continue to your PixelMart account.
      </p>

      <GoogleDivider />
      <GoogleButton
        callbackURL={callbackURL ?? "/dashboard/buyer"}
        disabled={isSubmitting}
      />

      {formError && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive"
        >
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <AuthField
          id="login-email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          error={errors.email}
          disabled={isSubmitting}
          onChange={(e) => {
            setEmail(e.target.value);
            clearFieldError("email");
          }}
        />

        <div className="relative">
          <AuthField
            id="login-password"
            label="Password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Your password"
            value={password}
            error={errors.password}
            disabled={isSubmitting}
            onChange={(e) => {
              setPassword(e.target.value);
              clearFieldError("password");
            }}
            className="[&_input]:pr-12"
          />
          <div className="absolute top-8 right-3">
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink/50 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Eye className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-12 w-full rounded-full text-base font-bold shadow-md"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin" aria-hidden="true" />
              Signing in…
            </>
          ) : (
            "Log In"
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink/60">
        New to PixelMart?{" "}
        <Link
          href={registerHref}
          className="font-bold text-primary underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </>
  );
}

function LoginFallback() {
  return (
    <div aria-busy="true" className="animate-pulse">
      <div className="h-9 w-48 rounded-lg bg-ink/10" />
      <div className="mt-3 h-5 w-64 max-w-full rounded-lg bg-ink/10" />
      <div className="mt-8 space-y-4">
        <div className="h-12 rounded-xl bg-ink/10" />
        <div className="h-12 rounded-xl bg-ink/10" />
        <div className="h-12 rounded-full bg-ink/10" />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <AuthShell>
      <Suspense fallback={<LoginFallback />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
