import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Send } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { sendContact } from "@/lib/site.functions";
import { contactSchema } from "@/lib/validation";

const initialForm = { name: "", email: "", phone: "", subject: "", message: "", trap: "" };

export function ContactForm() {
  const [form, setForm] = useState(initialForm);
  const [startedAt, setStartedAt] = useState(0);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const submit = useServerFn(sendContact);
  const mutation = useMutation({ mutationFn: submit });

  useEffect(() => {
    setStartedAt(Date.now());
  }, []);

  function update(field: keyof typeof initialForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = contactSchema.safeParse({ ...form, startedAt });
    if (!parsed.success) {
      setMessage({ ok: false, text: parsed.error.issues[0]?.message ?? "Revise os campos informados." });
      return;
    }

    try {
      const result = await mutation.mutateAsync({ data: parsed.data });
      setMessage({ ok: result.ok, text: result.message });
      if (result.ok) {
        setForm(initialForm);
        setStartedAt(Date.now());
      }
    } catch {
      setMessage({ ok: false, text: "Não foi possível enviar sua mensagem. Tente novamente." });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="contact-name">Nome *</Label>
          <Input
            id="contact-name"
            autoComplete="name"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            required
            maxLength={100}
            className="h-11 bg-background"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="contact-email">E-mail *</Label>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            required
            maxLength={254}
            className="h-11 bg-background"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="contact-phone">Telefone *</Label>
          <Input
            id="contact-phone"
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
            required
            maxLength={30}
            className="h-11 bg-background"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="contact-subject">Assunto *</Label>
          <select
            id="contact-subject"
            value={form.subject}
            onChange={(event) => update("subject", event.target.value)}
            required
            className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
          >
            <option value="" disabled>Selecione o serviço de interesse</option>
            <option value="Abertura e regularização de empresa">Abertura e regularização de empresa</option>
            <option value="Fiscal e tributário">Fiscal e tributário</option>
            <option value="Departamento pessoal">Departamento pessoal</option>
            <option value="Imposto de Renda">Imposto de Renda</option>
            <option value="Consultoria empresarial">Consultoria empresarial</option>
            <option value="Planejamento tributário">Planejamento tributário</option>
            <option value="Contabilidade empresarial">Contabilidade empresarial</option>
            <option value="Outro assunto">Outro assunto</option>
          </select>
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="contact-message">Mensagem *</Label>
        <Textarea
          id="contact-message"
          value={form.message}
          onChange={(event) => update("message", event.target.value)}
          required
          minLength={10}
          maxLength={5000}
          rows={5}
          className="resize-y bg-background"
        />
      </div>
      <div className="hidden" aria-hidden="true">
        <Label htmlFor="contact-company-site">Não preencha este campo</Label>
        <Input
          id="contact-company-site"
          tabIndex={-1}
          autoComplete="off"
          value={form.trap}
          onChange={(event) => update("trap", event.target.value)}
        />
      </div>
      {message ? (
        <div
          role={message.ok ? "status" : "alert"}
          className={`flex items-start gap-3 rounded-lg border p-4 text-sm leading-6 ${message.ok ? "border-foreground/20 bg-paper" : "border-destructive/30 text-destructive"}`}
        >
          {message.ok ? <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" /> : null}
          {message.text}
        </div>
      ) : null}
      <Button
        type="submit"
        disabled={mutation.isPending}
        className="h-12 w-full rounded-xl px-6 text-sm font-semibold"
      >
        {!mutation.isPending ? <Send className="size-4" aria-hidden="true" /> : null}
        {mutation.isPending ? "Enviando..." : "Enviar mensagem"}
      </Button>
    </form>
  );
}
