/**
 * agent-runner-session-entries.test.ts — Parent session state inherited by a child session.
 *
 * Custom session entries are extension state, never LLM context: the child gets
 * the latest entry per type so preferences (e.g. a fast-mode flag) survive into
 * an isolated child session.
 */

import { describe, it, expect, vi } from "vite-plus/test";
import { inheritCustomSessionEntries } from "../../src/agents/agent-runner.js";

describe("inheritCustomSessionEntries", () => {
  it("copies only the latest custom entry for each type into the child session", () => {
    const appendCustomEntry = vi.fn();
    const latestFastData = { enabled: true, nested: { value: 1 } };

    inheritCustomSessionEntries(
      [
        { type: "custom", customType: "cliproxyapi-fast-mode", data: { enabled: false } },
        { type: "custom", customType: "other-extension", data: { value: 1 } },
        { type: "message", data: { text: "parent conversation" } },
        { type: "custom", customType: "cliproxyapi-fast-mode", data: latestFastData },
      ],
      { appendCustomEntry },
    );

    expect(appendCustomEntry).toHaveBeenCalledTimes(2);
    expect(appendCustomEntry).toHaveBeenNthCalledWith(1, "other-extension", { value: 1 });
    expect(appendCustomEntry).toHaveBeenNthCalledWith(2, "cliproxyapi-fast-mode", latestFastData);
  });

  it("clones the copied data so the child cannot mutate the parent entry", () => {
    const appendCustomEntry = vi.fn();
    const parentData = { nested: { value: 1 } };

    inheritCustomSessionEntries([{ type: "custom", customType: "state", data: parentData }], { appendCustomEntry });

    const copied = appendCustomEntry.mock.calls[0][1] as { nested: { value: number } };
    expect(copied).toEqual(parentData);
    expect(copied).not.toBe(parentData);
    expect(copied.nested).not.toBe(parentData.nested);
  });

  it("skips entries that are not custom or carry no custom type", () => {
    const appendCustomEntry = vi.fn();

    inheritCustomSessionEntries(
      [
        { type: "message", data: { text: "hello" } },
        { type: "custom", customType: "   ", data: { ignored: true } },
        { type: "custom", data: { ignored: true } },
      ],
      { appendCustomEntry },
    );

    expect(appendCustomEntry).not.toHaveBeenCalled();
  });
});
