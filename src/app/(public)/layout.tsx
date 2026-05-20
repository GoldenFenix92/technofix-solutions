import Navbar from "@/components/Navbar";
import { ToastProvider } from "@/context/ToastContext";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <ToastProvider>
        <div className="flex-1">
          {children}
        </div>
      </ToastProvider>
    </div>
  );
}
