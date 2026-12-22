import type {Attributes, PropsWithChildren} from "react";

// the tags of a sitemap, so that JSX accepts them. Attributes is what allows a key
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      urlset: PropsWithChildren<Attributes & { xmlns: string }>;
      url: PropsWithChildren<Attributes>;
      loc: PropsWithChildren<Attributes>;
    }
  }
}
