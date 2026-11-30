import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

const dockerfileUrl = new URL("../../Dockerfile", import.meta.url);

function stageBody(dockerfile: string, header: string): string {
  const escapedHeader = header.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = dockerfile.match(
    new RegExp(
      `^FROM ${escapedHeader}\\s*$([\\s\\S]*?)(?=^FROM |\\s*$)`,
      "m",
    ),
  );
  if (!match) {
    throw new Error(`Dockerfile stage not found: FROM ${header}`);
  }
  return match[1];
}

describe("Docker image git commit metadata", () => {
  it("uses Render's commit SHA in both the build and final runtime image", async () => {
    const dockerfile = await readFile(dockerfileUrl, "utf8");
    const buildStage = stageBody(dockerfile, "base AS build");
    const runtimeStage = stageBody(dockerfile, "base");

    for (const stage of [buildStage, runtimeStage]) {
      expect(stage).toContain("ARG RENDER_GIT_COMMIT=unknown");
      expect(stage).toContain("ARG GIT_COMMIT=${RENDER_GIT_COMMIT}");
      expect(stage).toContain('ENV GIT_COMMIT="$GIT_COMMIT"');
    }

    expect(runtimeStage).toContain(
      'RUN echo "$GIT_COMMIT" > static/commit.txt',
    );
  });
});
