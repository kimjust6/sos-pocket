import Footer from "@/components/layout/footer";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";

export default function SidebarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Sidebar />
      <main className="flex min-h-screen flex-1 flex-col bg-background text-foreground">
        <Header />
        <div className="flex-1 w-full bg-gradient-to-b from-primary/[0.03] via-muted/20 to-muted/30">
          {children}
        </div>
        <Footer />
      </main>
    </>
  );
}
