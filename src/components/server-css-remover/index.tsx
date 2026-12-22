import type {FC} from "react";
import { useEffect} from "react";

/** Drops the critical CSS of the server render once the client has hydrated and injected its own styles */
const ServerCssRemover: FC = () => {
  useEffect(() => {
    document.querySelector('#server-css')?.remove();
  }, []);

  return undefined;
};

export default ServerCssRemover;
