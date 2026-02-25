// Nav is handled globally in app/layout.tsx — just provide padding offset here
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="md:pl-20 pb-20 md:pb-0">
      {children}
    </div>
  );
}
