import { cn } from "@/lib/utils";

interface QueueItem {
  initials: string;
  name: string;
  channel: string;
  snippet: string;
  time: string;
  status: "Em andamento" | "Aguardando" | "Respondido";
}

const PREVIEW_QUEUE: QueueItem[] = [
  {
    initials: "CF",
    name: "Camila Ferreira",
    channel: "WhatsApp",
    snippet: "Dúvida sobre renovação do plano anual da equipe",
    time: "há 2 min",
    status: "Em andamento",
  },
  {
    initials: "RM",
    name: "Rafael Mendes",
    channel: "Webchat",
    snippet: "Solicitou histórico de faturas de outubro",
    time: "há 6 min",
    status: "Respondido",
  },
  {
    initials: "BC",
    name: "Beatriz Costa",
    channel: "E-mail",
    snippet: "Integração de webhook no ambiente de homologação",
    time: "há 11 min",
    status: "Aguardando",
  },
];

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn("size-8", className)}
    >
      <rect width="32" height="32" rx="8" fill="#0F172A" />
      <rect
        x="0.5"
        y="0.5"
        width="31"
        height="31"
        rx="7.5"
        stroke="white"
        strokeOpacity="0.14"
      />
      <path
        d="M9 12.5C9 10.567 10.567 9 12.5 9H19.5C21.433 9 23 10.567 23 12.5V16.5C23 18.433 21.433 20 19.5 20H14.5L10.5 23V19.6C9.58 18.96 9 17.81 9 16.5V12.5Z"
        stroke="#F8FAFC"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <circle cx="19.5" cy="14.5" r="2.25" fill="#10B981" />
    </svg>
  );
}

export function AuthBrandPanel() {
  return (
    <aside className="relative hidden flex-col justify-between overflow-hidden bg-slate-900 p-10 text-slate-50 lg:flex xl:p-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:48px_48px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 size-[420px] rounded-full bg-emerald-600/15 blur-3xl"
      />

      <div className="relative flex items-center gap-3">
        <BrandMark className="size-9" />
        <span className="text-base font-semibold tracking-tight text-slate-50">
          engageAI
        </span>
      </div>

      <div className="relative my-auto space-y-8 py-12">
        <div className="space-y-4">
          <h2 className="max-w-[18ch] text-3xl font-semibold leading-[1.15] tracking-tight text-slate-50 xl:text-4xl">
            Conversas com clientes, organizadas em um só lugar.
          </h2>
          <p className="max-w-[42ch] text-sm leading-relaxed text-slate-400 xl:text-base">
            Centralize atendimentos, acompanhe o ritmo da equipe e responda no
            momento certo.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
          <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              <span className="text-xs font-medium text-slate-200">
                Fila de atendimento ativa
              </span>
            </div>
            <span className="font-mono text-xs text-emerald-400">
              47,2% resposta imediata
            </span>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {PREVIEW_QUEUE.map((item) => (
              <div
                key={item.name}
                className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex items-start gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-slate-800 font-mono text-[11px] font-medium text-slate-200">
                    {item.initials}
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-100">
                        {item.name}
                      </span>
                      <span className="text-xs text-slate-500">
                        {item.channel}
                      </span>
                    </div>
                    <p className="truncate text-xs text-slate-400">
                      {item.snippet}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="font-mono text-[11px] text-slate-500">
                    {item.time}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-medium",
                      item.status === "Em andamento" &&
                        "bg-emerald-500/15 text-emerald-300",
                      item.status === "Respondido" &&
                        "bg-white/10 text-slate-300",
                      item.status === "Aguardando" &&
                        "bg-slate-800 text-slate-400",
                    )}
                  >
                    {item.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="relative flex items-center justify-between border-t border-white/10 pt-6 text-xs text-slate-500">
        <span>engageAI</span>
        <span className="font-mono">v1.0</span>
      </div>
    </aside>
  );
}
