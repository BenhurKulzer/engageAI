import { AuthBrandPanel, BrandMark } from "@/components/auth/auth-brand-panel";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import Link from "next/link";

export default function SignUpSuccessPage() {
  return (
    <main className="grid min-h-[100dvh] grid-cols-1 bg-background lg:grid-cols-[1.05fr_0.95fr]">
      <AuthBrandPanel />

      <section className="flex flex-col justify-between px-6 py-8 sm:px-10 lg:px-14 lg:py-12">
        <header className="flex items-center gap-2.5 lg:hidden">
          <BrandMark className="size-8" />
          <span className="text-sm font-semibold tracking-tight text-slate-900">
            engageAI
          </span>
        </header>

        <div className="animate-enter mx-auto my-auto w-full max-w-[420px] py-8 lg:py-0">
          <div className="mb-6 flex size-12 items-center justify-center rounded-xl border border-emerald-600/20 bg-emerald-600/10 text-emerald-600">
            <Check className="size-6" strokeWidth={2} />
          </div>

          <div className="space-y-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Conta criada com sucesso
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">
              Seu cadastro na plataforma engageAI foi concluído e seus dados
              foram salvos com segurança.
            </p>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-6">
            <Link href="/auth/sign-up" className="block w-full">
              <Button
                variant="outline"
                className="h-11 w-full rounded-lg border-slate-300 bg-white font-medium text-slate-900 shadow-none transition-all hover:bg-slate-100 active:scale-[0.985]"
              >
                Voltar para criação de conta
              </Button>
            </Link>
          </div>
        </div>

        <footer className="mx-auto w-full max-w-[420px] border-t border-slate-200/80 pt-5 text-xs text-slate-500">
          Você já pode cadastrar outra conta ou encerrar esta etapa.
        </footer>
      </section>
    </main>
  );
}
