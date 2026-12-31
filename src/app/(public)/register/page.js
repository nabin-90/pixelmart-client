"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  CircleAlert,
  Eye,
  EyeOff,
  Loader2,
  X,
} from "lucide-react";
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
import { cn } from "@/lib/utils";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function PasswordVisibilityToggle({ shown, onToggle, label }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? `Hide ${label}` : `Show ${label}`}
      className="flex h-9 w-9 items-center justify-center rounded-full text-ink/50 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
    >
      {shown ? (
        <EyeOff className="h-5 w-5" aria-hidden="true" />
      ) : (
        <Eye className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}

function PasswordRule({ met, children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 transition-colors",
        met ? "font-semibold text-ink" : "text-ink/45"
      )}
    >
      {met ? (
        <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
      ) : (
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      {children}
    </span>
  );
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackURL = getSafeCallbackUrl(searchParams.get("callbackURL"));

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearFieldError = (field) => {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
    setFormError("");
  };

  const validate = () => {
    const nextErrors = {};

    if (!name.trim()) {
      nextErrors.name = "Full name is required.";
    }

    if (!email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    const image = imageUrl.trim();
    if (image) {
      try {
        const url = new URL(image);
        if (url.protocol !== "http:" && url.protocol !== "https:") {
          nextErrors.imageUrl =
            "Image URL must start with http:// or https://.";
        }
      } catch {
        nextErrors.imageUrl = "Enter a valid image URL.";
      }
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    } else if (!/[A-Z]/.test(password)) {
      nextErrors.password =
        "Password must contain at least one uppercase letter.";
    } else if (!/[a-z]/.test(password)) {
      nextErrors.password =
        "Password must contain at least one lowercase letter.";
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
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
      const image = imageUrl.trim();
      const { data, error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        ...(image ? { image } : {}),
      });

      if (error) {
        const message = getSafeAuthErrorMessage(error);
        setFormError(message);
        toast.error(message);
        return;
      }

      toast.success("Account created. Welcome to PixelMart!");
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

  const loginHref = callbackURL
    ? `/login?callbackURL=${encodeURIComponent(callbackURL)}`
    : "/login";

  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight text-ink">
        Create your account
      </h1>
      <p className="mt-2 text-[15px] leading-relaxed text-ink/60">
        Join PixelMart to buy and sell templates, UI kits, code, graphics
        and ebooks.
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
          id="register-name"
          label="Full Name"
          type="text"
          autoComplete="name"
          placeholder="Jane Creator"
          value={name}
          error={errors.name}
          disabled={isSubmitting}
          onChange={(e) => {
            setName(e.target.value);
            clearFieldError("name");
          }}
        />

        <AuthField
          id="register-email"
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

        <AuthField
          id="register-image"
          label="Profile Photo URL"
          optional
          type="url"
          autoComplete="off"
          placeholder="https://example.com/photo.jpg"
          value={imageUrl}
          error={errors.imageUrl}
          disabled={isSubmitting}
          onChange={(e) => {
            setImageUrl(e.target.value);
            clearFieldError("imageUrl");
          }}
        />

        <div className="relative">
          <AuthField
            id="register-password"
            label="Password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Create a password"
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
            <PasswordVisibilityToggle
              shown={showPassword}
              onToggle={() => setShowPassword((v) => !v)}
              label="password"
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
            <PasswordRule met={password.length >= 6}>
              At least 6 characters
            </PasswordRule>
            <PasswordRule met={/[A-Z]/.test(password)}>One uppercase</PasswordRule>
            <PasswordRule met={/[a-z]/.test(password)}>One lowercase</PasswordRule>
          </div>
        </div>

        <div className="relative">
          <AuthField
            id="register-confirm-password"
            label="Confirm Password"
            type={showConfirmPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Repeat your password"
            value={confirmPassword}
            error={errors.confirmPassword}
            disabled={isSubmitting}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              clearFieldError("confirmPassword");
            }}
            className="[&_input]:pr-12"
          />
          <div className="absolute top-8 right-3">
            <PasswordVisibilityToggle
              shown={showConfirmPassword}
              onToggle={() => setShowConfirmPassword((v) => !v)}
              label="confirm password"
            />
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
              Creating account…
            </>
          ) : (
            "Create Account"
          )}
        </Button>
      </form>

      <p className="mt-4 text-center text-xs leading-relaxed text-ink/50">
        By continuing, you agree to our{" "}
        <Link href="/terms" className="font-semibold text-ink/70 underline underline-offset-2 hover:text-primary">
          Terms &amp; Conditions
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="font-semibold text-ink/70 underline underline-offset-2 hover:text-primary">
          Privacy Policy
        </Link>
        .
      </p>

      <p className="mt-6 text-center text-sm text-ink/60">
        Already have an account?{" "}
        <Link
          href={loginHref}
          className="font-bold text-primary underline-offset-4 hover:underline"
        >
          Log in
        </Link>
      </p>
    </>
  );
}

function RegisterFallback() {
  return (
    <div aria-busy="true" className="animate-pulse">
      <div className="h-9 w-56 rounded-lg bg-ink/10" />
      <div className="mt-3 h-5 w-72 max-w-full rounded-lg bg-ink/10" />
      <div className="mt-8 space-y-4">
        <div className="h-12 rounded-xl bg-ink/10" />
        <div className="h-12 rounded-xl bg-ink/10" />
        <div className="h-12 rounded-xl bg-ink/10" />
        <div className="h-12 rounded-full bg-ink/10" />
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <AuthShell>
      <Suspense fallback={<RegisterFallback />}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
