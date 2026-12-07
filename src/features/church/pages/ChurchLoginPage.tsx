import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { churchSession, churchSpaceApi } from "../../../api/endpoints/churchSpace";

export default function ChurchLoginPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

  const options = useQuery({
    queryKey: ["church-options"],
    queryFn: churchSpaceApi.options,
  });

  const login = useMutation({
    mutationFn: () => churchSpaceApi.login(name, password),
    onSuccess: ({ token, church }) => {
      churchSession.set(token, church.name);
      navigate("/eglise/rapports", { replace: true });
    },
  });

  if (churchSession.token()) return <Navigate to="/eglise/rapports" replace />;

  const errorMessage = login.isError
    ? isAxiosError(login.error) && login.error.response?.status === 429
      ? "Trop de tentatives. Réessayez dans une minute."
      : "Église ou mot de passe incorrect."
    : null;

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-8 px-6">
      <h1 className="text-2xl font-semibold">Espace église</h1>

      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          login.mutate();
        }}
      >
        <div className="space-y-2">
          <Label htmlFor="church">Église</Label>
          <select
            id="church"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">Choisir…</option>
            {options.data?.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
                {c.city ? ` — ${c.city}` : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Mot de passe</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}

        <Button type="submit" className="w-full" disabled={login.isPending}>
          {login.isPending ? "Connexion…" : "Se connecter"}
        </Button>
      </form>
    </main>
  );
}