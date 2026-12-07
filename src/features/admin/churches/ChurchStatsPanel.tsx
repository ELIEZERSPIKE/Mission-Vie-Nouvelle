import { useQuery } from "@tanstack/react-query";
import { COUNT_FIELDS, churchesApi } from "../../../api/endpoints/churches";
import { formatNumber } from "../../church/lib/format";

export default function ChurchStatsPanel() {
  const { data, isLoading } = useQuery({
    queryKey: ["church-stats"],
    queryFn: churchesApi.stats,
  });

  if (isLoading || !data) return <p className="text-sm text-muted-foreground">Chargement…</p>;

  return (
    <section className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
      <div className="min-w-0 space-y-4">
        <div>
          <p className="text-sm text-muted-foreground">Fidèles</p>
          <p className="text-3xl font-semibold tabular-nums sm:text-4xl">{formatNumber(data.total_members)}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {data.reporting_churches} / {data.churches_count} églises ont rapporté
          </p>
        </div>
        <dl className="divide-y border-y">
          {COUNT_FIELDS.map(({ key, label }) => (
            <div key={key} className="flex justify-between gap-4 py-2 text-sm">
              <dt className="min-w-0 break-words">{label}</dt>
              <dd className="shrink-0 font-medium tabular-nums">{formatNumber(data.by_category[key])}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="min-w-0 space-y-4">
        <p className="text-sm text-muted-foreground">Par ville</p>
        {data.by_city.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucune donnée.</p>
        ) : (
          <ul className="divide-y border-y">
            {data.by_city.map((c) => (
              <li key={c.city} className="flex items-center justify-between gap-4 py-2 text-sm">
                <span className="min-w-0 break-words">
                  {c.city} <span className="text-muted-foreground">· {c.churches_count}</span>
                </span>
                <span className="shrink-0 font-medium tabular-nums">{formatNumber(c.total_members)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}