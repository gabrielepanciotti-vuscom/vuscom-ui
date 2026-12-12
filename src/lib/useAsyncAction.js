import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Runs `action` once at a time: idle → pending → success | error → idle.
 * A second run while pending is ignored; a result arriving after unmount or
 * after `reset()` is dropped. Ported from the Life kit (21st.dev 23536).
 */
export default function useAsyncAction({ action, resetAfter = 1800, onError }) {
  const [status, setStatus] = useState("idle");
  const phase = useRef("idle");
  const runId = useRef(0);
  const timer = useRef(null);
  const alive = useRef(true);
  const act = useRef(action);
  const fail = useRef(onError);
  useEffect(() => {
    act.current = action;
    fail.current = onError;
  });

  const clear = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);

  const reset = useCallback(() => {
    runId.current += 1;
    clear();
    phase.current = "idle";
    setStatus("idle");
  }, [clear]);

  const run = useCallback(() => {
    if (phase.current === "pending") return;
    clear();
    const id = ++runId.current;
    phase.current = "pending";
    setStatus("pending");
    const settle = (next) => {
      if (!alive.current || id !== runId.current) return;
      phase.current = next;
      setStatus(next);
      timer.current = setTimeout(() => {
        if (!alive.current || id !== runId.current) return;
        phase.current = "idle";
        setStatus("idle");
      }, resetAfter);
    };
    Promise.resolve()
      .then(() => act.current())
      .then(
        () => settle("success"),
        (error) => {
          fail.current?.(error);
          settle("error");
        },
      );
  }, [clear, resetAfter]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clear();
    };
  }, [clear]);

  return { status, run, reset, pending: status === "pending" };
}
