"use client";

import Button from "@/components/ui/button";
import Card from "@/components/ui/card";
import Input from "@/components/ui/input";
import Logo from "@/components/ui/logo";
import { Login } from "@/lib/services/auth";
import axios from "axios";
import { CircleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [blocked, setBlocked] = useState(false); // true for 1 minute after too many tries

  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await Login(email, password);
      router.push("/orders");
      return; // keep "Signing in..." showing while the next page opens
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        const code = err.response.data.code;

        if (code === "INVALID_CREDENTIALS") {
          setError("Incorrect email or password");
        } else if (code === "ACCOUNT_DISABLED") {
          setError("This account has been deactivated");
        } else if (err.response.status === 429) {
          // the API only allows a few tries per minute
          setError("Too many attempts, please wait a minute");
          setBlocked(true);
          setTimeout(() => {
            setBlocked(false);
            setError("");
          }, 60000); // 60 seconds
        } else {
          setError(err.response.data.message);
        }
      } else {
        // no response at all = the API is down or no internet
        setError("Can't reach the shop. Check your connection.");
      }
    }
    setLoading(false);
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-canvas p-4">
      <Card className="w-full max-w-sm p-8">
        <div className="flex flex-col items-center text-center gap-3 mb-6">
          <Logo size={40} />
          <p className="text-sm font-semibold text-ink-secondary">Shoply</p>
          <h1 className="text-xl font-semibold text-ink">Sign in to admin</h1>
        </div>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          {error ? (
            <div className="flex items-start gap-2 text-sm text-danger bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              <CircleAlert size={16} className="mt-0.5 shrink-0" />
              {error}
            </div>
          ) : null}

          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            label="Password"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button
            type="submit"
            className="w-full"
            loading={loading}
            disabled={blocked}
          >
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </Card>
    </main>
  );
}
