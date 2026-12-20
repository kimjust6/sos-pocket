import Footer from "@/components/layout/footer";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import { getServerAuthContext } from "@/lib/pocketbase-server";

export default async function SidebarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await getServerAuthContext();

  return (
    <>
      <Sidebar initialUser={user} />
      <main className="flex min-h-screen flex-1 flex-col bg-background text-foreground">
        <Header initialUser={user} />
        <div className="flex-1 w-full bg-gradient-to-b from-primary/[0.03] via-muted/20 to-muted/30">
          {children}
        </div>
        <Footer />
      </main>
    </>
  );
}
