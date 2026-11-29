import type { components, operations } from "./schemas/server/v3.js";

/**
 * A third-party knowledge panel source, as listed by `/api/v3/external_sources`.
 *
 * `section_title` is returned by the server (translated with `lc`) but is not
 * in the OpenAPI spec yet, so it is added here.
 */
export type ExternalSource =
  components["schemas"]["external_knowledge_panel"] & {
    section_title?: string;
  };

/**
 * Query parameters for `/api/v3/external_sources`.
 *
 * The server translates `name`, `description` and `section_title` using `lc`.
 * It ignores the `Accept-Language` header.
 */
export type ExternalSourcesQuery = {
  /** UI language, 2 letters (e.g. "fr") */
  lc?: string;
  /** User or device country, 2 letters (e.g. "fr") */
  cc?: string;
};

export type ExternalSourcesResponse = Omit<
  operations["get-api-v3-external-sources"]["responses"]["200"]["content"]["application/json"],
  "external_sources"
> & {
  external_sources?: ExternalSource[];
};

/** Values substituted into an external source's `knowledge_panel_url`. */
export type ExternalKnowledgePanelUrlParams = {
  /** Product barcode, replaces `$code` */
  code: string;
  /** UI language, 2 letters, replaces `$lc` */
  lc?: string;
  /** User or device country, 2 letters, replaces `$cc` */
  cc?: string;
};

/**
 * Builds the URL to fetch an external source's knowledge panels for a product.
 *
 * Replaces the `$code`, `$lc` and `$cc` template variables in
 * `knowledge_panel_url` with percent-encoded values. Missing values are
 * replaced with an empty string, like on the classic website.
 *
 * Checking the source's `scope` and `filters` and fetching the URL are left
 * to the caller.
 *
 * @example
 * ```typescript
 * const url = getExternalKnowledgePanelUrl(source, {
 *   code: "3564707087384",
 *   lc: "fr",
 *   cc: "fr",
 * });
 * ```
 */
export function getExternalKnowledgePanelUrl(
  source: Pick<ExternalSource, "knowledge_panel_url">,
  params: ExternalKnowledgePanelUrlParams,
): string {
  return source.knowledge_panel_url
    .split("$code")
    .join(encodeURIComponent(params.code))
    .split("$lc")
    .join(encodeURIComponent(params.lc ?? ""))
    .split("$cc")
    .join(encodeURIComponent(params.cc ?? ""));
}
