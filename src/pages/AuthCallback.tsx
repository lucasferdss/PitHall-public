import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/client";

export default function AuthCallback() {
  const nav = useNavigate();

  useEffect(() => {
    (async () => {
      await supabase.auth.getSession();
      nav("/", { replace: true });
    })();
  }, [nav]);

  return (
    <div className="min-h-screen grid place-items-center">
      Finalizando login...
    </div>
  );
}
