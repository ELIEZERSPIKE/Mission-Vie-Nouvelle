import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { churchesApi, type CreateChurchPayload, type CreateChurchResponse } from "../../../api/endpoints/churches";

const FIELDS = [
  { key: "name", label: "Nom", required: true },
  { key: "city", label: "Ville" },
  { key: "phone", label: "Téléphone" },
] as const;

type FormState = Record<(typeof FIELDS)[number]["key"], string>;

const empty: FormState = { name: "", city: "", phone: "" };

// Champs vides envoyés en null
const clean = (v: string) => v.trim() || null;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (result: CreateChurchResponse) => void;
}

export default function ChurchFormDialog({ open, onOpenChange, onCreated }: Props) {
  const [form, setForm] = useState<FormState>(empty);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const create = useMutation({
    mutationFn: () => {
      const payload: CreateChurchPayload = {
        name: form.name.trim(),
        city: clean(form.city),
        phone: clean(form.phone),
      };
      return churchesApi.store(payload);
    },
    onSuccess: (result) => {
      setForm(empty);
      setErrors({});
      onOpenChange(false);
      onCreated(result);
    },
    onError: (error) => {
      if (isAxiosError(error) && error.response?.status === 422) setErrors(error.response.data.errors ?? {});
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg p-4 sm:max-w-md sm:p-6">
        <DialogHeader>
          <DialogTitle>Nouvelle église</DialogTitle>
        </DialogHeader>

        <form
          className="min-w-0 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            create.mutate();
          }}
        >
          {FIELDS.map(({ key, label, ...rest }) => (
            <div key={key} className="space-y-2">
              <Label htmlFor={`church-${key}`}>{label}</Label>
              <Input
                id={`church-${key}`}
                type={key === "phone" ? "tel" : "text"}
                className="h-11 w-full text-base sm:h-9 sm:text-sm"
                value={form[key]}
                required={"required" in rest}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
              {errors[key]?.[0] && <p className="break-words text-sm text-destructive">{errors[key][0]}</p>}
            </div>
          ))}

          <Button type="submit" className="h-11 w-full sm:h-9" disabled={create.isPending}>
            {create.isPending ? "Création…" : "Créer"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}