"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAjustes } from "@/lib/ajustes";

/** Pide al servidor los datos nuevos cada tanto (slider del panel, 60 s por defecto) y al volver a la pestaña, sin recargar la página. */
export default function AutoRefresco() {
  const router = useRouter();
  const { refresco } = useAjustes();
  useEffect(() => {
    const refrescar = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const t = setInterval(refrescar, refresco * 1000);
    document.addEventListener("visibilitychange", refrescar);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", refrescar);
    };
  }, [router, refresco]);
  return null;
}
