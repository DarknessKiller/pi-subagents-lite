import { describe, expect, it } from "vite-plus/test";
import manifest from "../package.json";

// The pi runtime supplies these to an extension; the package must declare
// them as peers (any range) and never bundle them as runtime dependencies.
const hostProvidedPackages = [
  "@earendil-works/pi-ai",
  "@earendil-works/pi-coding-agent",
  "@earendil-works/pi-tui",
  "typebox",
];

describe("extension package manifest", () => {
  it.each(hostProvidedPackages)("declares %s as a host-provided peer", (packageName) => {
    expect(manifest.peerDependencies).toHaveProperty(packageName);
    expect(manifest.dependencies ?? {}).not.toHaveProperty(packageName);
  });
});
