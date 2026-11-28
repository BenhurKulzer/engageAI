import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function SignUpSuccessPage() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--color-muted)_0%,_transparent_65%)]"
      />
      <Card className="w-full max-w-md border-border/80 text-center shadow-lg">
        <CardHeader className="items-center space-y-3 pb-2">
          <div className="flex size-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
            <CheckCircle2 className="size-7" />
          </div>
          <CardTitle className="text-2xl font-semibold tracking-tight">
            Conta criada com sucesso!
          </CardTitle>
          <CardDescription>
            Seu cadastro na plataforma engageAI foi concluído.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Seus dados foram salvos com segurança. Você já pode prosseguir ou
          cadastrar uma nova conta.
        </CardContent>
        <CardFooter className="justify-center pt-2">
          <Link href="/auth/sign-up" className="w-full">
            <Button variant="outline" className="h-10 w-full">
              Voltar para criação de conta
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}
