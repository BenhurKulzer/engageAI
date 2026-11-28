import { SignUpForm } from "@/components/auth/sign-up-form";

export default function SignUpPage() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--color-muted)_0%,_transparent_65%)]"
      />
      <div className="mb-8 flex flex-col items-center text-center">
        <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground shadow-sm">
          eAI
        </div>
        <span className="text-sm font-medium tracking-wide text-muted-foreground">
          engageAI
        </span>
      </div>
      <SignUpForm />
    </main>
  );
}
