import Footer from "@/app/common/components/footer";
import Header from "@/app/common/components/header";
import Sidebar from "@/app/common/components/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function SidebarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <TooltipProvider>
        <Sidebar />
      </TooltipProvider>
      <main className="flex min-h-screen flex-1 flex-col bg-background text-foreground">
        <Header />
        <div className="flex-1 w-full bg-muted/30">{children}</div>
        <Footer />
      </main>
    </>
  );
}
