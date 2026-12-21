"use client";

import { useState } from "react";
import { CircleAlert, Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import AuthField from "@/app/components/auth/AuthField";
import { isHttpUrl } from "@/app/components/dashboard/UserAvatar";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { authClient } from "@/lib/auth-client";
import {
  PHONE_MAX_LENGTH,
  PHONE_MIN_LENGTH,
  getPhoneValidationErrorCode,
} from "@/lib/phone-validation.mjs";

export const PROFILE_LIMITS = {
  nameMinLength: 2,
  nameMaxLength: 80,
  phoneMinLength: PHONE_MIN_LENGTH,
  phoneMaxLength: PHONE_MAX_LENGTH,
  bioMaxLength: 500,
};

/**
 * Validate editable profile values. Returns a map of field errors;
 * an empty object means the values are safe to submit. Mirrors the
 * server-side transforms configured for the phone/bio additional
 * fields in lib/auth.js.
 */
export function validateProfileValues({ name, image, phone, bio }) {
  const errors = {};
  const trimmedName = (name || "").trim();
  const trimmedImage = (image || "").trim();
  const trimmedPhone = (phone || "").trim();
  const trimmedBio = (bio || "").trim();

  if (!trimmedName) {
    errors.name = "Name is required.";
  } else if (trimmedName.length < PROFILE_LIMITS.nameMinLength) {
    errors.name = `Name must be at least ${PROFILE_LIMITS.nameMinLength} characters.`;
  } else if (trimmedName.length > PROFILE_LIMITS.nameMaxLength) {
    errors.name = `Name must be at most ${PROFILE_LIMITS.nameMaxLength} characters.`;
  }

  if (trimmedImage && !isHttpUrl(trimmedImage)) {
    errors.image =
      "Enter a valid image URL starting with http:// or https://.";
  }

  if (trimmedPhone) {
    const phoneErrorCode = getPhoneValidationErrorCode(trimmedPhone);
    if (phoneErrorCode === "length") {
      errors.phone = `Phone must be between ${PROFILE_LIMITS.phoneMinLength} and ${PROFILE_LIMITS.phoneMaxLength} characters.`;
    } else if (phoneErrorCode === "characters") {
      errors.phone =
        "Phone may only contain digits, spaces and + - ( ) . characters.";
    } else if (phoneErrorCode === "digits") {
      errors.phone = "Phone must contain at least 7 digits.";
    }
  }

  if (trimmedBio.length > PROFILE_LIMITS.bioMaxLength) {
    errors.bio = `Bio must be at most ${PROFILE_LIMITS.bioMaxLength} characters.`;
  }

  return errors;
}

function ReadOnlyField({ id, label, value, hint }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-ink"
      >
        {label}
        <span className="ml-2 text-xs font-medium text-ink/45">Read-only</span>
      </label>
      <Input
        id={id}
        type="text"
        value={value || "—"}
        readOnly
        disabled
        aria-describedby={`${id}-hint`}
        className="h-12 cursor-not-allowed rounded-xl border-ink/15 bg-sand/60 px-4 text-ink/70 shadow-none"
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-ink/50">
          {hint}
        </p>
      )}
    </div>
  );
}

/**
 * Reusable profile editor for every role’s profile page.
 *
 * Editable profile fields are saved through Better Auth’s existing
 * updateUser API. Email, role and status are display-only: role and
 * status are `input: false` additional fields on the server, so the
 * server rejects any attempt to change them, and this form never
 * sends them. There is no image upload — the photo is a URL only.
 */
export default function ProfileForm({ user, refetch }) {
  const [name, setName] = useState(user?.name || "");
  const [image, setImage] = useState(user?.image || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearFieldError = (field) => {
    setErrors((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev
    );
    setFormError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setFormError("");

    const values = { name, image, phone, bio };
    const nextErrors = validateProfileValues(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const trimmedImage = image.trim();
      const trimmedPhone = phone.trim();
      const trimmedBio = bio.trim();

      // Only editable fields are ever sent. Empty optional fields are
      // sent as null so clearing a value removes it.
      const { error } = await authClient.updateUser({
        name: name.trim(),
        image: trimmedImage ? trimmedImage : null,
        phone: trimmedPhone ? trimmedPhone : null,
        bio: trimmedBio ? trimmedBio : null,
      });

      if (error) {
        const message =
          error.message || "Could not update your profile. Please try again.";
        setFormError(message);
        toast.error(message);
        return;
      }

      // The update already succeeded on the server at this point. Try
      // to refresh the displayed session and sync the form with the
      // server-confirmed values (which is exactly what a reload
      // shows); if that refresh fails, keep the values the user just
      // saved in the form and say so — never report a false failure.
      let refreshed = false;
      try {
        if (refetch) await refetch();
        const { data: sessionData, error: sessionError } =
          await authClient.getSession();
        const freshUser = sessionData?.user;
        if (!sessionError && freshUser) {
          setName(freshUser.name || "");
          setImage(freshUser.image || "");
          setPhone(freshUser.phone || "");
          setBio(freshUser.bio || "");
          refreshed = true;
        }
      } catch {
        refreshed = false;
      }

      if (refreshed) {
        toast.success("Profile updated.");
      } else {
        toast.success(
          "Profile updated. Refresh the page to see the latest details."
        );
      }
    } catch {
      const message = "Something went wrong. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive"
        >
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <AuthField
        id="profile-name"
        label="Name"
        type="text"
        autoComplete="name"
        placeholder="Your display name"
        value={name}
        error={errors.name}
        disabled={isSubmitting}
        maxLength={PROFILE_LIMITS.nameMaxLength}
        onChange={(e) => {
          setName(e.target.value);
          clearFieldError("name");
        }}
      />

      <ReadOnlyField
        id="profile-email"
        label="Email"
        value={user?.email || ""}
        hint="Your email address is your sign-in identifier and cannot be changed here."
      />

      <AuthField
        id="profile-image"
        label="Profile Photo URL"
        optional
        type="url"
        autoComplete="off"
        placeholder="https://example.com/photo.jpg"
        value={image}
        error={errors.image}
        disabled={isSubmitting}
        hint="Link to an existing image (http/https). Uploads are not supported."
        onChange={(e) => {
          setImage(e.target.value);
          clearFieldError("image");
        }}
      />

      <AuthField
        id="profile-phone"
        label="Phone"
        optional
        type="tel"
        autoComplete="tel"
        placeholder="+1 555 010 2030"
        value={phone}
        error={errors.phone}
        disabled={isSubmitting}
        maxLength={PROFILE_LIMITS.phoneMaxLength}
        onChange={(e) => {
          setPhone(e.target.value);
          clearFieldError("phone");
        }}
      />

      <div>
        <label
          htmlFor="profile-bio"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          Bio
          <span className="ml-2 text-xs font-medium text-ink/45">Optional</span>
        </label>
        <textarea
          id="profile-bio"
          rows={4}
          value={bio}
          disabled={isSubmitting}
          maxLength={PROFILE_LIMITS.bioMaxLength}
          placeholder="A sentence or two about what you make or buy…"
          aria-invalid={Boolean(errors.bio) || undefined}
          aria-describedby={
            errors.bio ? "profile-bio-error" : "profile-bio-hint"
          }
          onChange={(e) => {
            setBio(e.target.value);
            clearFieldError("bio");
          }}
          className="w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base shadow-none outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/25 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
        />
        {errors.bio ? (
          <p
            id="profile-bio-error"
            role="alert"
            className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-destructive"
          >
            <CircleAlert
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>{errors.bio}</span>
          </p>
        ) : (
          <p id="profile-bio-hint" className="mt-1.5 text-xs text-ink/50">
            {bio.length}/{PROFILE_LIMITS.bioMaxLength} characters
          </p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <ReadOnlyField
          id="profile-role"
          label="Role"
          value={user?.role || ""}
          hint="Assigned by PixelMart. New accounts start as buyers."
        />
        <ReadOnlyField
          id="profile-status"
          label="Account status"
          value={user?.status || ""}
          hint="Managed by PixelMart administrators."
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-12 rounded-full px-8 text-base font-bold shadow-md"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin" aria-hidden="true" />
              Saving…
            </>
          ) : (
            <>
              <Save aria-hidden="true" />
              Save Profile
            </>
          )}
        </Button>
        <p className="text-sm text-ink/50">
          Changes apply to your account immediately.
        </p>
      </div>
    </form>
  );
}
