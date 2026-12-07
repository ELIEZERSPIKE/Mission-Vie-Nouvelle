import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  COUNT_FIELDS,
  type ChurchReport,
  type ChurchReportPayload,
  type Counts,
  type CountKey,
} from "../../../api/endpoints/churches";
import { CHURCH_LOGIN_PATH, churchSession, churchSpaceApi } from "../../../api/endpoints/churchSpace";
import { formatDate, formatNumber } from "../lib/format";

type FormState = { report_date: string; pastor_name: string } & Record<CountKey, string>;

const today = () => new Date().toISOString().slice(0, 10);

const emptyForm = (pastor_name = ""): FormState => ({
  report_date: today(),
  pastor_name,
  ...(Object.fromEntries(COUNT_FIELDS.map(({ key }) => [key, ""])) as Record<CountKey, string>),
});

// Garde : sans token, retour à la connexion (avant tout hook)
export default function ChurchReportsPage() {
  if (!churchSession.token()) return <Navigate to={CHURCH_LOGIN_PATH} replace />;
  return <ReportsContent />;
}

function ReportsContent() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [form, setForm] = useState<FormState>(emptyForm());
  const [editing, setEditing] = useState<ChurchReport | null>(null);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const reports = useQuery({
    queryKey: ["church-reports"],
    queryFn: churchSpaceApi.reports,
  });

  // Pré-remplit le nom du pasteur avec celui du dernier rapport
  const lastPastor = reports.data?.[0]?.pastor_name;
  useEffect(() => {
    if (!editing && lastPastor) setForm((f) => (f.pastor_name ? f : { ...f, pastor_name: lastPastor }));
  }, [lastPastor, editing]);

  const total = COUNT_FIELDS.reduce((sum, { key }) => sum + Number(form[key] || 0), 0);

  const save = useMutation({
    mutationFn: () => {
      const payload: ChurchReportPayload = {
        report_date: form.report_date,
        pastor_name: form.pastor_name,
        ...(Object.fromEntries(COUNT_FIELDS.map(({ key }) => [key, Number(form[key] || 0)])) as Counts),
      };
      return churchSpaceApi.saveReport(payload, editing?.id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["church-reports"] });
      setErrors({});
      setEditing(null);
      setForm(emptyForm(form.pastor_name));
    },
    onError: (error) => {
      if (isAxiosError(error) && error.response?.status === 422) setErrors(error.response.data.errors ?? {});
    },
  });

  const startEdit = (r: ChurchReport) => {
    setEditing(r);
    setErrors({});
    save.reset();
    setForm({
      report_date: r.report_date,
      pastor_name: r.pastor_name,
      ...(Object.fromEntries(COUNT_FIELDS.map(({ key }) => [key, String(r[key])])) as Record<CountKey, string>),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditing(null);
    setErrors({});
    setForm(emptyForm(form.pastor_name));
  };

  const logout = async () => {
    try {
      await churchSpaceApi.logout();
    } finally {
      churchSession.clear();
      navigate(CHURCH_LOGIN_PATH, { replace: true });
    }
  };

  const fieldError = (name: string) =>
    errors[name]?.[0] && <p className="text-sm text-destructive">{errors[name][0]}</p>;

  return (
    <main className="mx-auto max-w-2xl space-y-12 px-6 py-10">
      <header className="flex items-start justify-between gap-4">
        <h1 className="font-serif text-2xl font-semibold">{churchSession.name()}</h1>
        <Button variant="ghost" size="sm" onClick={logout}>
          Déconnexion
        </Button>
      </header>

      <section className="space-y-6">
        <h2 className="text-sm font-medium text-muted-foreground">
          {editing ? `Corriger le rapport du ${formatDate(editing.report_date)}` : "Nouveau rapport"}
        </h2>

        <form
          className="space-y-6"
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate();
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="report_date">Date</Label>
              <Input
                id="report_date"
                type="date"
                max={today()}
                value={form.report_date}
                onChange={(e) => setForm({ ...form, report_date: e.target.value })}
                required
              />
              {fieldError("report_date")}
            </div>
            <div className="space-y-2">
              <Label htmlFor="pastor_name">Pasteur</Label>
              <Input
                id="pastor_name"
                value={form.pastor_name}
                onChange={(e) => setForm({ ...form, pastor_name: e.target.value })}
                required
              />
              {fieldError("pastor_name")}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {COUNT_FIELDS.map(({ key, label }) => (
              <div key={key} className="space-y-2">
                <Label htmlFor={key}>{label}</Label>
                <Input
                  id={key}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  placeholder="0"
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
                {fieldError(key)}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t pt-4">
            <p className="text-sm">
              Total <span className="ml-2 text-lg font-semibold tabular-nums">{formatNumber(total)}</span>
            </p>
            <div className="flex items-center gap-3">
              {save.isSuccess && !editing && <span className="text-sm text-muted-foreground">Enregistré.</span>}
              {editing && (
                <Button type="button" variant="ghost" onClick={cancelEdit}>
                  Annuler
                </Button>
              )}
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? "Envoi…" : editing ? "Mettre à jour" : "Enregistrer"}
              </Button>
            </div>
          </div>
        </form>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground">Historique</h2>
        {reports.isLoading ? (
          <p className="text-sm text-muted-foreground">Chargement…</p>
        ) : !reports.data?.length ? (
          <p className="text-sm text-muted-foreground">Aucun rapport.</p>
        ) : (
          <ul className="divide-y border-y">
            {reports.data.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <div>
                  <p className="font-medium">{formatDate(r.report_date)}</p>
                  <p className="text-muted-foreground">{r.pastor_name}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-medium tabular-nums">{formatNumber(r.total_members)}</span>
                  <Button variant="ghost" size="sm" onClick={() => startEdit(r)}>
                    Corriger
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}