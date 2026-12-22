import { randomUUID } from "node:crypto";

// Use one identifier for the manifest and the code that checks it.
export function versionPlugin(id = randomUUID()) {
  return {
    name: "vuscom-version",
    apply: "build",
    config: () => ({ define: { __VUSCOM_BUILD_ID__: JSON.stringify(id) } }),
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "version.json", source: JSON.stringify({ id }) });
    },
  };
}
