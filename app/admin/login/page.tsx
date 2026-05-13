import { AuthCard } from "@/components/auth-card";

export default function AdminLoginPage() {
  return (
    <AuthCard
      role="admin"
      title="Admin operations portal"
      subtitle="Review uploaded invoices, approve or request a replacement, and mark shipment requests as shipped."
      redirectTo="/admin/dashboard"
    />
  );
}
