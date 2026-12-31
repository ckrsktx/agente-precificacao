"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { paraNumero } from "@/lib/format";

/* ------------------------------------------------------------------ Card */

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/10 bg-white/[0.035] shadow-[0_1px_0_0_rgba(255,255,255,0.06)_inset,0_20px_50px_-30px_rgba(0,0,0,0.9)] backdrop-blur-sm",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  icon,
  right,
  className,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  right?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-3 border-b border-white/8 px-5 py-4", className)}>
      <div className="flex items-start gap-3">
        {icon ? (
          <span className="mt-0.5 grid size-8 place-items-center rounded-lg bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
            {icon}
          </span>
        ) : null}
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-white">{title}</h2>
          {subtitle ? <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p> : null}
        </div>
      </div>
      {right ? <div className="shrink-0">{right}</div> : null}
    </div>
  );
}

/* ----------------------------------------------------------------- Badge */

type Tone = "neutral" | "success" | "warning" | "danger" | "info" | "violet";

const tones: Record<Tone, string> = {
  neutral: "bg-white/8 text-slate-300 ring-white/12",
  success: "bg-emerald-400/12 text-emerald-300 ring-emerald-400/25",
  warning: "bg-amber-400/12 text-amber-300 ring-amber-400/25",
  danger: "bg-rose-500/12 text-rose-300 ring-rose-500/25",
  info: "bg-sky-400/12 text-sky-300 ring-sky-400/25",
  violet: "bg-violet-400/12 text-violet-300 ring-violet-400/25",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/* ---------------------------------------------------------------- Button */

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "outline" | "danger";
  size?: "sm" | "md";
};

export function Button({ className, variant = "outline", size = "md", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex select-none items-center justify-center gap-2 rounded-xl font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" ? "h-8 px-2.5 text-xs" : "h-10 px-4 text-sm",
        variant === "primary" &&
          "bg-gradient-to-br from-emerald-400 to-emerald-600 text-emerald-950 shadow-lg shadow-emerald-500/20 hover:brightness-110 active:scale-[0.99]",
        variant === "outline" &&
          "border border-white/12 bg-white/[0.03] text-slate-200 hover:border-white/25 hover:bg-white/[0.07]",
        variant === "ghost" && "text-slate-300 hover:bg-white/8 hover:text-white",
        variant === "danger" &&
          "border border-rose-500/25 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20",
        className,
      )}
      {...props}
    />
  );
}

/* --------------------------------------------------------------- Section */

export function FieldLabel({
  children,
  hint,
  htmlFor,
}: {
  children: ReactNode;
  hint?: ReactNode;
  htmlFor?: string;
}) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <label htmlFor={htmlFor} className="text-xs font-medium text-slate-300">
        {children}
      </label>
      {hint ? <span className="text-[11px] text-slate-500">{hint}</span> : null}
    </div>
  );
}

/* ---------------------------------------------------------- NumberField */

export function NumberField({
  label,
  value,
  onChange,
  prefix,
  suffix,
  hint,
  step = 1,
  min = 0,
  max,
  className,
  placeholder,
}: {
  label: ReactNode;
  value: number;
  onChange: (valor: number) => void;
  prefix?: string;
  suffix?: string;
  hint?: ReactNode;
  step?: number;
  min?: number;
  max?: number;
  className?: string;
  placeholder?: string;
}) {
  const id = useId();
  const [texto, setTexto] = useState(() => formatarCampo(value));
  const [focado, setFocado] = useState(false);

  useEffect(() => {
    if (!focado) setTexto(formatarCampo(value));
  }, [value, focado]);

  return (
    <div className={className}>
      <FieldLabel htmlFor={id} hint={hint}>
        {label}
      </FieldLabel>
      <div
        className={cn(
          "flex items-center gap-2 rounded-xl border bg-black/25 px-3 transition-colors",
          focado ? "border-emerald-400/60 ring-2 ring-emerald-400/15" : "border-white/12 hover:border-white/20",
        )}
      >
        {prefix ? <span className="text-xs font-medium text-slate-500">{prefix}</span> : null}
        <input
          id={id}
          type="text"
          inputMode="decimal"
          enterKeyHint="done"
          autoComplete="off"
          className="num h-10 w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
          value={texto}
          placeholder={placeholder}
          onFocus={() => setFocado(true)}
          onBlur={() => {
            setFocado(false);
            setTexto(formatarCampo(value));
          }}
          onChange={(evento) => {
            const bruto = evento.target.value;
            setTexto(bruto);
            let numero = paraNumero(bruto);
            if (!Number.isFinite(numero)) numero = 0;
            if (min !== undefined) numero = Math.max(min, numero);
            if (max !== undefined) numero = Math.min(max, numero);
            onChange(numero);
          }}
          step={step}
          min={min}
          max={max}
        />
        {suffix ? <span className="text-xs font-medium text-slate-500">{suffix}</span> : null}
      </div>
    </div>
  );
}

function formatarCampo(valor: number): string {
  if (!Number.isFinite(valor)) return "";
  if (valor === 0) return "";
  return String(Number(valor.toFixed(4))).replace(".", ",");
}

/* ------------------------------------------------------------ MoneyInput */

export function MoneyInput({
  value,
  onChange,
  ariaLabel,
  className,
  placeholder = "0,00",
}: {
  value: number;
  onChange: (valor: number) => void;
  ariaLabel?: string;
  className?: string;
  placeholder?: string;
}) {
  const [texto, setTexto] = useState(() => formatarCampo(value));
  const [focado, setFocado] = useState(false);

  useEffect(() => {
    if (!focado) setTexto(formatarCampo(value));
  }, [value, focado]);

  return (
    <div
      className={cn(
        "flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-black/30 px-2 transition-colors focus-within:border-emerald-400/50",
        className,
      )}
    >
      <span className="text-[11px] text-slate-500">R$</span>
      <input
        className="num min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
        value={texto}
        placeholder={placeholder}
        inputMode="decimal"
        aria-label={ariaLabel}
        onFocus={() => setFocado(true)}
        onBlur={() => {
          setFocado(false);
          setTexto(formatarCampo(value));
        }}
        onChange={(evento) => {
          const bruto = evento.target.value;
          setTexto(bruto);
          onChange(paraNumero(bruto));
        }}
      />
    </div>
  );
}

/* --------------------------------------------------------------- Slider */

export function Slider({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  suffix = "%",
  hint,
}: {
  label: ReactNode;
  value: number;
  onChange: (valor: number) => void;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  hint?: ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <FieldLabel htmlFor={id} hint={hint}>
        {label}
      </FieldLabel>
      <div className="flex items-center gap-3">
        <input
          id={id}
          type="range"
          className="flex-1"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(evento) => onChange(Number(evento.target.value))}
        />
        <div className="num flex h-9 min-w-[74px] items-center justify-center rounded-lg border border-white/12 bg-black/25 px-2 text-sm font-semibold text-white">
          {Number(value.toFixed(2)).toLocaleString("pt-BR")}
          <span className="ml-0.5 text-[11px] font-normal text-slate-500">{suffix}</span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- Segmented */

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: Array<{ value: T; label: string; icon?: ReactNode }>;
  value: T;
  onChange: (valor: T) => void;
  className?: string;
}) {
  return (
    <div className={cn("inline-flex rounded-lg border border-white/10 bg-black/30 p-0.5", className)}>
      {options.map((opcao) => (
        <button
          key={opcao.value}
          type="button"
          onClick={() => onChange(opcao.value)}
          className={cn(
            "inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors",
            value === opcao.value
              ? "bg-emerald-400/15 text-emerald-200 ring-1 ring-inset ring-emerald-400/30"
              : "text-slate-400 hover:text-slate-200",
          )}
        >
          {opcao.icon}
          {opcao.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ Stat */

export function Stat({
  label,
  value,
  hint,
  tone = "neutral",
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  const accent: Record<Tone, string> = {
    neutral: "text-white",
    success: "text-emerald-300",
    warning: "text-amber-300",
    danger: "text-rose-300",
    info: "text-sky-300",
    violet: "text-violet-300",
  };
  return (
    <div className={cn("rounded-xl border border-white/8 bg-white/[0.02] px-3.5 py-3", className)}>
      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className={cn("num mt-1 text-lg font-semibold tracking-tight", accent[tone])}>{value}</p>
      {hint ? <p className="mt-0.5 text-[11px] leading-snug text-slate-500">{hint}</p> : null}
    </div>
  );
}

/* -------------------------------------------------------------- BarraPct */

export function Barra({ valor, tone = "success" }: { valor: number; tone?: Tone }) {
  const cores: Record<Tone, string> = {
    neutral: "bg-slate-400",
    success: "bg-emerald-400",
    warning: "bg-amber-400",
    danger: "bg-rose-400",
    info: "bg-sky-400",
    violet: "bg-violet-400",
  };
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
      <div
        className={cn("h-full rounded-full transition-all duration-500", cores[tone])}
        style={{ width: `${Math.max(0, Math.min(100, valor))}%` }}
      />
    </div>
  );
}
