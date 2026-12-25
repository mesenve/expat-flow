"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const fieldClass =
  "h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export async function postOps(payload: Record<string, unknown>) {
  const response = await fetch("/api/ops", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await response.json().catch(() => ({}))) as { error?: string; id?: number };
  if (!response.ok) throw new Error(data.error || "Kayıt tamamlanamadı.");
  return data;
}

export function StatusSelect({
  action,
  id,
  value,
  options,
}: {
  action: string;
  id: number;
  value: string;
  options: Record<string, string>;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  return (
    <div className="flex flex-col gap-1">
      <select
        className={fieldClass}
        value={value}
        disabled={pending}
        aria-label="Durum"
        onChange={async (event) => {
          setPending(true);
          setError("");
          setSaved(false);
          try {
            await postOps({ action, id, status: event.target.value });
            setSaved(true);
            router.refresh();
          } catch (err) {
            setError(err instanceof Error ? err.message : "Güncellenemedi.");
          } finally {
            setPending(false);
          }
        }}
      >
        {Object.entries(options).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </select>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
      {saved ? <p className="text-xs text-muted-foreground">Kaydedildi</p> : null}
    </div>
  );
}

export function OpsDialog({
  title,
  description,
  trigger,
  children,
}: {
  title: string;
  description: string;
  trigger: string;
  children: (close: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children(() => setOpen(false))}
        <DialogClose render={<Button variant="outline" type="button" />}>Vazgeç</DialogClose>
      </DialogContent>
    </Dialog>
  );
}

export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return <p className="text-sm text-destructive">{message}</p>;
}

export { DialogFooter, Input, Label, Textarea, Button, fieldClass };
