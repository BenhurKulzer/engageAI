import { AuthBrandPanel } from "@/components/auth/auth-brand-panel";
import { SignUpForm } from "@/components/auth/sign-up-form";

export default function SignUpPage() {
  return (
    <main className="grid min-h-[100dvh] grid-cols-1 bg-background lg:grid-cols-[1.05fr_0.95fr]">
      <AuthBrandPanel />

      <section className="flex flex-col justify-between px-6 py-8 sm:px-10 lg:px-14 lg:py-12">
        <div className="mx-auto my-auto w-full max-w-[420px] py-8 lg:py-0">
          <SignUpForm />
        </div>

        <footer className="mx-auto w-full max-w-[420px] border-t border-slate-200/80 pt-5 text-xs text-slate-500">
          Seus dados são protegidos com criptografia antes de serem armazenados.
        </footer>
      </section>
    </main>
  );
}
