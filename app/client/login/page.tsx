import { AuthCard } from "@/components/auth-card";

export default function ClientLoginPage() {
  return (
    <AuthCard
      role="client"
      title="Client package portal"
      subtitle="View packages assigned to you, upload invoices for review, request shipment, and track shipped status."
      redirectTo="/client/dashboard"
    />
  );
}
