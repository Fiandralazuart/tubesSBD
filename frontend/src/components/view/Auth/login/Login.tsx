
"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Eye,
  EyeOff,
  House,
  Loader2,
} from "lucide-react";

import useLogin from "./useLogin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const LoginView = () => {
  const {
    register,
    handleSubmit,
    isPendingLogin,
    errors,
    handleLogin,
    visible,
    setVisible,
  } = useLogin();

  const router = useRouter();

  return (
    <main className="min-h-screen bg-[#f1f1f6] p-3 sm:p-5 lg:p-8">

      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-[1440px] overflow-hidden rounded-[28px] bg-white p-3 shadow-sm lg:grid-cols-[1.65fr_.96fr] lg:p-4 xl:grid-cols-[1.1fr_.96fr]">

        {/* LEFT SECTION */}
        <section className="flex items-center justify-center px-5 py-8 sm:px-10 lg:items-start lg:justify-start lg:px-12 lg:py-8 lg:pt-5">

          <div className="w-full max-w-[620px]">

            {/* LOGO */}
            <div className="mb-14 flex items-center gap-2.5">

              <span className="flex size-9 items-center justify-center rounded-xl bg-[#2158f5] text-white">
                <House size={22} />
              </span>

              <span className="text-[22px] font-extrabold tracking-tight text-[#101114]">
                RentHouse
              </span>

            </div>

            {/* HEADING */}
            <div className="mb-3">

              <p className="mb-0 text-[11px] font-bold uppercase tracking-wide text-[#2158f5]">
                Welcome to RentHouse
              </p>

              <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-[#101114] sm:text-5xl lg:text-[60px]">
                Welcome back.
              </h1>

              <p className="mt-2 text-sm text-[#666875] sm:text-base">
                Sign in to find your next home or manage your properties.
              </p>

            </div>

            {/* LOGIN FORM */}
            <form
              onSubmit={handleSubmit(handleLogin)}
              className="space-y-4"
            >

              {/* EMAIL */}
              <div className="space-y-1.5">

                <Label
                  htmlFor="surel"
                  className="text-[13px] font-semibold text-[#17181c]"
                >
                  Email address
                </Label>

                <Input
                  id="surel"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  {...register("surel")}
                  className="h-[43px] rounded-xl border-0 bg-[#f3f3f6] px-3 text-sm shadow-none"
                />

                {errors.surel && (
                  <p className="text-xs text-red-600">
                    {errors.surel.message}
                  </p>
                )}

              </div>

              {/* PASSWORD */}
              <div className="space-y-1.5">

                <Label
                  htmlFor="password"
                  className="text-[13px] font-semibold text-[#17181c]"
                >
                  Password
                </Label>

                <div className="relative">

                  <Input
                    id="password"
                    type={visible ? "text" : "password"}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    {...register("password")}
                    className="h-[43px] rounded-xl border-0 bg-[#f3f3f6] px-3 pr-16 text-sm shadow-none"
                  />

                  <button
                    type="button"
                    onClick={() => setVisible(!visible)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#2158f5]"
                  >
                    {visible ? (
                      <span className="flex items-center gap-1">
                        <EyeOff size={14} />
                        Hide
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <Eye size={14} />
                        Show
                      </span>
                    )}
                  </button>

                </div>

                {errors.password && (
                  <p className="text-xs text-red-600">
                    {errors.password.message}
                  </p>
                )}

              </div>

              {/* REMEMBER & FORGOT PASSWORD */}
              <div className="flex items-center justify-between text-xs">

                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    className="size-3.5 accent-[#2158f5]"
                  />
                  Remember me
                </label>

                <button
                  type="button"
                  onClick={() =>
                    router.push("/auth/forgot-password")
                  }
                  className="font-semibold text-[#2158f5] hover:underline"
                >
                  Forgot password?
                </button>

              </div>

              {/* SIGN IN BUTTON */}
              <Button
                type="submit"
                disabled={isPendingLogin}
                className="h-[43px] w-full rounded-full bg-[#2158f5] text-sm font-semibold text-white hover:bg-[#1749df]"
              >

                {isPendingLogin ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowUpRight className="ml-1 size-4" />
                  </>
                )}

              </Button>

              {/* REGISTER */}
              <p className="pt-1 text-sm text-[#2158f5]">

                <span className="font-medium">
                  New to RentHouse?
                </span>{" "}

                <button
                  type="button"
                  onClick={() => router.push("/auth/register")}
                  className="font-semibold hover:underline"
                >
                  Create an account
                </button>

              </p>

              {/* ROLE PREVIEW */}
              <div className="rounded-xl bg-[#f3f3f6] px-3 py-3.5">

                <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-[#737581]">
                  Preview a workspace
                </p>

                <div className="flex flex-wrap gap-2">

                  {["Tenant", "Owner", "Admin"].map((role) => (
                    <span
                      key={role}
                      className="rounded-full border border-[#e1e2e8] bg-white px-4 py-2 text-xs font-semibold text-[#202127]"
                    >
                      {role}
                    </span>
                  ))}

                </div>

              </div>

            </form>

          </div>

        </section>

        {/* RIGHT SECTION - PROPERTY IMAGE */}
        <aside className="relative hidden min-h-[650px] overflow-hidden rounded-[24px] bg-[#e6e1d8] lg:block">

          <Image
            src="/images/renthouse-login-villa.jpg"
            alt="Villa tropis dengan kolam renang"
            fill
            priority
            sizes="(min-width: 1280px) 47vw, (min-width: 1024px) 38vw, 100vw"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />

          <div className="absolute bottom-7 left-7 right-7 rounded-2xl bg-white px-5 py-4 shadow-lg">
            <p className="text-[10px] font-bold uppercase tracking-wide text-[#2158f5]">
              The Bali Edit / 01
            </p>
            <p className="mt-1 text-xl font-bold tracking-tight text-[#111216]">
              Come home to somewhere better.
            </p>
          </div>

        </aside>

      </div>

    </main>
  );
};

export default LoginView;
