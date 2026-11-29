import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";

export default async function PermohonanLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login-pemohon");
  }

  return <>{children}</>;
}
