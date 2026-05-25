import { redirect } from "next/navigation";

export default function Home() {
  // Initially redirecting to dashboard
  // Later we can redirect to /login when auth checking is fully wired
  redirect("/dashboard");
}

