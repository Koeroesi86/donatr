import type { FC, PropsWithChildren} from "react";
import React, {createContext, useEffect, useState} from "react";
import type {TranslationsResource} from "../../types";
import useApiClient from "../../hooks/useApiClient";

export const TranslationsContext = createContext<TranslationsResource[]>([]);

const TranslationsProvider: FC<PropsWithChildren> = ({ children }) => {
  const api = useApiClient<'translations'>('translations');
  const [translations, setTranslations] = useState<TranslationsResource[]>([]);
  
  useEffect(() => {
    api.all().then((t) => setTranslations(t.toSorted((a, b) => a.id.localeCompare(b.id))));
  }, [api]);

  return (
    <TranslationsContext.Provider value={translations}>
      {children}
    </TranslationsContext.Provider>
  );
}

export default TranslationsProvider;
