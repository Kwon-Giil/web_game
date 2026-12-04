const WASM_PATH = "/game/build/web/index.wasm";
const COMPRESSED_WASM_PATH = WASM_PATH + ".gz";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === WASM_PATH && (request.method === "GET" || request.method === "HEAD")) {
      const compressedUrl = new URL(request.url);
      compressedUrl.pathname = COMPRESSED_WASM_PATH;

      const compressedRequest = new Request(compressedUrl, {
        method: "GET",
        headers: { "Accept-Encoding": "identity" },
      });
      const compressedResponse = await env.ASSETS.fetch(compressedRequest);

      if (!compressedResponse.ok) {
        return compressedResponse;
      }

      const headers = new Headers(compressedResponse.headers);
      headers.set("Content-Type", "application/wasm");
      headers.set("Content-Encoding", "gzip");

      return new Response(request.method === "HEAD" ? null : compressedResponse.body, {
        status: compressedResponse.status,
        statusText: compressedResponse.statusText,
        headers,
        encodeBody: "manual",
      });
    }

    return env.ASSETS.fetch(request);
  },
};