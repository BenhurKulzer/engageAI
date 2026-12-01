import { SiteHeader } from "@/components/layout/site-header";
import { getSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function PlatformLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();

  return (
    <>
      <SiteHeader user={session} />
      {children}
    </>
  );
}
