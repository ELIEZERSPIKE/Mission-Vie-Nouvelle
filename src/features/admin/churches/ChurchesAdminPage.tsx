import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { churchesApi, type Church } from "../../../api/endpoints/churches";
import { formatDate, formatNumber } from "../../church/lib/format";
import ChurchFormDialog from "./ChurchFormDialog";
import ChurchStatsPanel from "./ChurchStatsPanel";

interface Credentials {
  name: string;
  password: string;
}

export default function ChurchesAdminPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [credentials, setCredentials] = useState<Credentials | null>(null);
  const [copied, setCopied] = useState(false);

  const churches = useQuery({
    queryKey: ["churches", search],
    queryFn: () => churchesApi.index(1, search),
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["churches"] });
    qc.invalidateQueries({ queryKey: ["church-stats"] });
  };

  const showCredentials = (c: Credentials) => {
    setCopied(false);
    setCredentials(c);
  };

  const reset = useMutation({
    mutationFn: (church: Church) => churchesApi.resetPassword(church.id),
    onSuccess: (password, church) => showCredentials({ name: church.name, password }),
  });

  const archive = useMutation({
    mutationFn: (church: Church) => churchesApi.archive(church.id),
    onSuccess: refresh,
  });

  const copyCredentials = async () => {
    if (!credentials) return;
    await navigator.clipboard.writeText(`Identifiant : ${credentials.name}\nMot de passe : ${credentials.password}`);
    setCopied(true);
  };

  const list = churches.data?.data;

  return (
    <div className="space-y-8 sm:space-y-12">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold sm:text-2xl">Églises</h1>
        <Button className="w-full sm:w-auto" onClick={() => setFormOpen(true)}>
          Nouvelle église
        </Button>
      </header>

      <ChurchStatsPanel />

      <section className="space-y-4">
        <Input
          placeholder="Rechercher…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:max-w-xs"
        />

        {churches.isLoading ? (
          <p className="text-sm text-muted-foreground">Chargement…</p>
        ) : !list?.length ? (
          <p className="text-sm text-muted-foreground">Aucune église.</p>
        ) : (
          <ul className="divide-y border-y">
            {list.map((c) => (
              <li
                key={c.id}
                className="flex flex-col gap-3 py-4 text-sm md:flex-row md:items-center md:justify-between md:gap-4 md:py-3"
              >
                <div className="min-w-0">
                  <p className="break-words font-medium">{c.name}</p>
                  <p className="break-words text-muted-foreground">
                    {c.city ?? "—"}
                    {c.latest_report
                      ? ` · ${formatNumber(c.latest_report.total_members)} fidèles au ${formatDate(c.latest_report.report_date)}`
                      : " · Aucun rapport"}
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 md:flex md:shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={reset.isPending}
                    onClick={() => {
                      if (window.confirm(`Nouveau mot de passe pour « ${c.name} » ? L'ancien sera coupé.`)) reset.mutate(c);
                    }}
                  >
                    Nouveau mot de passe
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={archive.isPending}
                    onClick={() => {
                      if (window.confirm(`Archiver « ${c.name} » ? Ses rapports sont conservés.`)) archive.mutate(c);
                    }}
                  >
                    Archiver
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ChurchFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        onCreated={({ data, password }) => {
          refresh();
          showCredentials({ name: data.name, password });
        }}
      />

      <Dialog open={!!credentials} onOpenChange={(open) => !open && setCredentials(null)}>
        <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Accès à transmettre</DialogTitle>
          </DialogHeader>
          {credentials && (
            <div className="min-w-0 space-y-4">
              <dl className="divide-y border-y text-sm">
                <div className="flex flex-col gap-1 py-2 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="shrink-0 text-muted-foreground">Identifiant</dt>
                  <dd className="min-w-0 break-all font-medium">{credentials.name}</dd>
                </div>
                <div className="flex flex-col gap-1 py-2 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="shrink-0 text-muted-foreground">Mot de passe</dt>
                  <dd className="min-w-0 break-all font-mono font-medium">{credentials.password}</dd>
                </div>
              </dl>
              <p className="text-sm text-muted-foreground">Affiché une seule fois.</p>
              <Button className="w-full" onClick={copyCredentials}>
                {copied ? "Copié" : "Copier"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}