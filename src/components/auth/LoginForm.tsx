"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AuthShell, AuthInput, AuthButton } from "./AuthShell";
import { useLocale } from "@/components/providers/LocaleProvider";

export function LoginForm() {
  const { dict } = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/profil";
  const verified = searchParams.get("verified");
  const verifyError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      if (res.error === "EMAIL_NOT_VERIFIED") {
        setError(dict.auth.unverifiedError);
        return;
      }
      setError(dict.auth.invalidCreds);
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <AuthShell
      title={dict.auth.loginTitle}
      subtitle={dict.auth.loginSubtitle}
      footer={
        <>
          {dict.auth.noAccount}{" "}
          <Link href="/auth/register" className="text-blue-600 dark:text-blue-400 hover:underline">
            {dict.auth.registerLink}
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {verified === "1" && (
          <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-400">
            E-posta adresiniz doğrulandı. Giriş yapabilirsiniz.
          </p>
        )}
        {verifyError === "invalid_token" && (
          <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
            Doğrulama bağlantısı geçersiz veya süresi dolmuş.
          </p>
        )}
        {verifyError === "verification_failed" && (
          <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
            Doğrulama sırasında bir hata oluştu. Lütfen tekrar deneyin.
          </p>
        )}
        {searchParams.get("reset") === "1" && (
          <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-400">
            Şifreniz güncellendi. Giriş yapabilirsiniz.
          </p>
        )}
        <AuthInput
          label={dict.auth.emailLabel}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ornek@sirket.com"
          required
          autoComplete="email"
        />
        <AuthInput
          label={dict.auth.passwordLabel}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
          autoComplete="current-password"
        />
        <div className="text-end">
          <Link
            href="/auth/forgot-password"
            className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
          >
            {dict.auth.forgotPassword}
          </Link>
        </div>
        {error && (
          <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-500 dark:text-red-400">
            {error}
          </p>
        )}
        <AuthButton loading={loading}>{dict.auth.submitBtn}</AuthButton>
      </form>
    </AuthShell>
  );
}
