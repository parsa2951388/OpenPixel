import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

const dockerfileUrl = new URL("../../Dockerfile", import.meta.url);

function stageBody(dockerfile: string, expectedHeader: string): string {
  const stage = dockerfile
    .split(/^FROM\s+/m)
    .slice(1)
    .find((block) => block.split(/\r?\n/, 1)[0]?.trim() === expectedHeader);

  if (!stage) {
    throw new Error(\`Dockerfile stage not found: FROM \${expectedHeader}\`);
  }

  return stage.slice(stage.indexOf("\n") + 1);
}

describe("Docker image git commit metadata", () => {
  it("uses Render's commit SHA in both the build and final runtime image", async () => {
    const dockerfile = await readFile(dockerfileUrl, "utf8");
    const buildStage = stageBody(dockerfile, "base AS build");
    const runtimeStage = stageBody(dockerfile, "base");

    const gitCommitArg = "ARG GIT_COMMIT=" + "$" + "{RENDER_GIT_COMMIT}";
    for (const stage of [buildStage, runtimeStage]) {
      expect(stage).toContain("ARG RENDER_GIT_COMMIT=unknown");
      expect(stage).toContain(gitCommitArg);
      expect(stage).toContain('ENV GIT_COMMIT="$GIT_COMMIT"');
    }

    expect(runtimeStage).toContain(
      'RUN echo "$GIT_COMMIT" > static/commit.txt',
    );
  });
});
