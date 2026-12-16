/**
 * Delegated-child helpers for the persona/memory sections.
 *
 * DSH stamps a delegated child session with `origin: "subagent"` on its session
 * header at creation. By default (`skipSubagents`), persona and memory
 * sections render empty for children,
 * so a child that only does one small job does not carry the parent's card and
 * long-term memory every turn.
 *
 * Only the RENDER path is gated here. Card resolution and the memory tools use
 * the same fail-closed resolver as parent sessions: a child with its own
 * workspace/default binding keeps that scope, while an unbound child gets the
 * stable "subagent_unbound" refusal and never inherits its parent's memory
 * write permission. Disabled-memory ancestor checks still walk the parent chain.
 */

/** True when this agent belongs to a delegated child session. */
function isDelegatedChild(agent) {
  try {
    return agent?.session?.header?.origin === "subagent";
  } catch {
    return false;
  }
}

/** Should persona/memory injection be skipped for this delegated child? */
function skipsSubagentSections(config, agent) {
  return config?.skipSubagents !== false && isDelegatedChild(agent);
}

export { isDelegatedChild, skipsSubagentSections };
