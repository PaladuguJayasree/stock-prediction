import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

interface MainLayoutProps {
  children: ReactNode;
  fullWidth?: boolean;
}

export function MainLayout({ children, fullWidth = false }: MainLayoutProps) {
  const { signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar onLogout={handleLogout} />
      <main
        className={cn(
          "transition-all duration-300",
          fullWidth ? "ml-16" : "ml-64",
          "min-h-screen"
        )}
      >
        <div className={cn("p-6", !fullWidth && "max-w-7xl mx-auto")}>
          {children}
        </div>
      </main>
    </div>
  );
}