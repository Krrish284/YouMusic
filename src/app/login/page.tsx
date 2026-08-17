import { AuthForm } from "@/components/AuthForm";

export default function LoginPage() {
  return (
    <div className="min-h-dvh flex items-center justify-center px-6 pt-16">
      <AuthForm mode="login" />
    </div>
  );
}
