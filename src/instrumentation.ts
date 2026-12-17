export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const http = await import("node:http");
    const origEmit = http.Server.prototype.emit;
    http.Server.prototype.emit = function (
      event: string | symbol,
      ...args: unknown[]
    ) {
      if (event === "request") {
        const req = args[0] as
          | { headers?: Record<string, unknown> }
          | undefined;
        if (req?.headers && Object.getPrototypeOf(req.headers) === null) {
          Object.setPrototypeOf(req.headers, Object.prototype);
        }
      }
      return origEmit.apply(
        this,
        [event, ...args] as Parameters<typeof origEmit>
      );
    };
  }
}
