import React from "react";
import {renderToStaticMarkup, renderToString} from "react-dom/server";
import {ResponseEvent} from "../types";
import {createRoutes, Matched, RouteContext} from "../utils/router";
import ensureMode from "../utils/ensureMode";
import {securityHeaders} from "../utils/security-headers";

export interface SsrContext extends RouteContext {
  // the props every page takes
  page: {
    publicUrl: string;
    path: string;
    locale: string;
    title: string;
    translationMessages: Record<string, string>;
    initialMode: ReturnType<typeof ensureMode>;
  };
}

export type Context = Matched<SsrContext>;

export const {any, group} = createRoutes<SsrContext>();

export const respond = (contentType: string, body: string, statusCode = 200): ResponseEvent => ({
  statusCode,
  headers: {
    ...securityHeaders,
    'content-type': `${contentType}; charset=utf-8`
  },
  body,
});

export const html = (page: React.ReactElement, statusCode = 200): ResponseEvent =>
  respond('text/html', '<!DOCTYPE html>' + renderToString(page), statusCode);

export const xml = (document: React.ReactElement): ResponseEvent =>
  respond('application/xml', '<?xml version="1.0" encoding="UTF-8"?>' + renderToStaticMarkup(document));
