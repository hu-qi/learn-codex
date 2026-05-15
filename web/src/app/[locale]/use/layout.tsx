import { UseSidebar } from "@/components/layout/use-sidebar";

export default function UseLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-8">
      <UseSidebar />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
