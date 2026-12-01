import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import test from "node:test"

for (const patterns of [["images/storia/*.jgp"], ["icons/schools/*.png", "images/storia/*.jgp"]]) {
  test(`image optimization rejects all unknown arguments before writing: ${patterns.join(", ")}`, () => {
    const result = spawnSync(process.execPath, ["scripts/optimize-images.mjs", ...patterns], {
      cwd: new URL("..", import.meta.url), encoding: "utf8",
    })
    assert.notEqual(result.status, 0)
    assert.match(result.stderr, /Unknown image patterns: images\/storia\/\*\.jgp/)
    assert.equal(result.stdout, "")
  })
}
