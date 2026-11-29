import { Mock } from "vitest";
import OpenFoodFacts, { getExternalKnowledgePanelUrl } from "../src";

const source = {
  id: "empreinte_souffrance",
  name: "Empreinte de souffrance",
  knowledge_panel_url:
    "https://api.lheuredescomptes.org/off/v1/knowledge-panel/$code?lang=$lc&country=$cc",
  section: "animal_welfare",
  section_title: "Bien être animal",
  scope: "moderators" as const,
  filters: { categories: ["en:eggs"], product_types: ["food"] },
};

describe("getExternalSources", () => {
  let mockFetch: Mock<typeof global.fetch>;
  let api: OpenFoodFacts;

  beforeEach(() => {
    mockFetch = vi.fn();
    api = new OpenFoodFacts(mockFetch as any, {
      host: "https://world.openfoodfacts.org",
    });
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it("returns the sources from the server", async () => {
    const mockData = { errors: [], external_sources: [source] };
    vi.spyOn(api.apiv3.client, "GET").mockResolvedValue({
      data: mockData,
    } as any);

    const { data, error } = await api.getExternalSources();

    expect(error).toBeUndefined();
    expect(data?.external_sources?.[0].section_title).toBe("Bien être animal");
    expect(api.apiv3.client.GET).toHaveBeenCalledWith(
      "/api/v3/external_sources",
      { params: { query: undefined } },
    );
  });

  it("sends lc and cc in the query string", async () => {
    mockFetch.mockResolvedValue(
      new Response(JSON.stringify({ errors: [], external_sources: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    await api.getExternalSources({ lc: "fr", cc: "be" });

    const request = mockFetch.mock.calls[0][0] as Request;
    const url = new URL(request.url);
    expect(url.pathname).toBe("/api/v3/external_sources");
    expect(url.searchParams.get("lc")).toBe("fr");
    expect(url.searchParams.get("cc")).toBe("be");
  });

  it("returns the error when the request fails", async () => {
    const mockError = { status: "failure" };
    vi.spyOn(api.apiv3.client, "GET").mockResolvedValue({
      error: mockError,
    } as any);

    const { data, error } = await api.getExternalSources({ lc: "fr" });

    expect(data).toBeUndefined();
    expect(error).toEqual(mockError);
  });
});

describe("getExternalKnowledgePanelUrl", () => {
  it("replaces $code, $lc and $cc", () => {
    expect(
      getExternalKnowledgePanelUrl(source, {
        code: "3564707087384",
        lc: "fr",
        cc: "fr",
      }),
    ).toBe(
      "https://api.lheuredescomptes.org/off/v1/knowledge-panel/3564707087384?lang=fr&country=fr",
    );
  });

  it("replaces missing values with an empty string", () => {
    expect(getExternalKnowledgePanelUrl(source, { code: "123" })).toBe(
      "https://api.lheuredescomptes.org/off/v1/knowledge-panel/123?lang=&country=",
    );
  });

  it("percent-encodes the values", () => {
    expect(
      getExternalKnowledgePanelUrl(
        { knowledge_panel_url: "https://example.org/$code?lang=$lc" },
        { code: "12/34", lc: "a&b" },
      ),
    ).toBe("https://example.org/12%2F34?lang=a%26b");
  });

  it("replaces every occurrence of a variable", () => {
    expect(
      getExternalKnowledgePanelUrl(
        { knowledge_panel_url: "https://example.org/$code/$code" },
        { code: "1" },
      ),
    ).toBe("https://example.org/1/1");
  });
});
