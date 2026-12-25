// Generated from src/grading/harness.ts by scripts/sync-harness.mjs. Do not edit.
/**
 * The Python side of the grader. Loaded once into Pyodide (browser worker, edge function and CI).
 * The same code runs everywhere, so a learner's local result matches the official one.
 */
export const HARNESS_PY = String.raw`
import sys, io, json, traceback, builtins

class _Out:
    """Captures program output twice: everything for the console, print() only for grading."""
    def __init__(self):
        self.display = []
        self.program = []
    def write(self, s):
        self.display.append(s)
        self.program.append(s)
        return len(s)
    def flush(self):
        pass

def _msimbo_exec(code, stdin="", after=None, call=None, expected=None):
    out = _Out()
    lines = io.StringIO(stdin or "")
    saved = (sys.stdout, sys.stderr, sys.stdin, builtins.input)

    def _input(prompt=""):
        out.display.append(str(prompt))
        line = lines.readline()
        if line == "":
            raise EOFError("input() needs another line, but the Program input has run out.")
        line = line.rstrip("\n").rstrip("\r")
        out.display.append(line + "\n")
        return line

    sys.stdout = out
    sys.stderr = out
    sys.stdin = lines
    builtins.input = _input
    ns = {"__name__": "__main__", "__source__": code}
    error = None
    value = None
    passed = None
    stage = "program"
    try:
        exec(compile(code, "main.py", "exec"), ns)
        if call is not None:
            stage = "call"
            got = eval(call, ns)
            value = repr(got)
            passed = got == eval(expected, {})
        if after is not None:
            stage = "check"
            exec(compile(after, "check.py", "exec"), ns)
            passed = True
    except SystemExit:
        pass
    except BaseException as e:
        frames = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "main.py"]
        line = frames[-1].lineno if frames else (getattr(e, "lineno", None) if getattr(e, "filename", None) == "main.py" else None)
        trace = "".join(traceback.format_list(frames)) + "".join(traceback.format_exception_only(type(e), e))
        error = {"type": type(e).__name__, "message": str(e), "line": line, "stage": stage, "trace": trace}
        if stage != "program":
            passed = False
    finally:
        sys.stdout, sys.stderr, sys.stdin, builtins.input = saved
    return {
        "display": "".join(out.display),
        "stdout": "".join(out.program),
        "error": error,
        "value": value,
        "passed": passed,
    }

def _norm(s):
    lines = [l.rstrip() for l in (s or "").replace("\r\n", "\n").split("\n")]
    while lines and lines[-1] == "":
        lines.pop()
    while lines and lines[0] == "":
        lines.pop(0)
    return "\n".join(lines)

def _show(v):
    try:
        if callable(v) and hasattr(v, "__name__"):
            return "function " + v.__name__ + "()"
        r = repr(v)
    except Exception:
        r = "<" + type(v).__name__ + ">"
    return r if len(r) <= 80 else r[:77] + "..."

def _vars(frame):
    out = {}
    for k, v in frame.f_locals.items():
        if k.startswith("__") or type(v).__name__ == "module":
            continue
        out[k] = [_show(v), type(v).__name__]
    return out

class _Stop(Exception):
    pass

def msimbo_trace(code, stdin, max_steps=500):
    """Runs the program line by line, recording the line about to run, the variables and output so far."""
    out = _Out()
    lines = io.StringIO(stdin or "")
    saved = (sys.stdout, sys.stderr, sys.stdin, builtins.input)
    steps = []
    state = {"truncated": False}

    def _input(prompt=""):
        out.display.append(str(prompt))
        line = lines.readline()
        if line == "":
            raise EOFError("input() needs another line, but the Program input has run out.")
        line = line.rstrip("\n").rstrip("\r")
        out.display.append(line + "\n")
        return line

    def record(frame, event, arg=None):
        name = frame.f_code.co_name
        steps.append({
            "returned": _show(arg) if event == "return" and name != "<module>" else None,
            "line": frame.f_lineno,
            "event": event,
            "scope": "main program" if name == "<module>" else name + "()",
            "vars": _vars(frame),
            "globals": _vars(frame) if name == "<module>" else {k: v for k, v in ((k, [_show(v), type(v).__name__]) for k, v in frame.f_globals.items() if not k.startswith("__") and type(v).__name__ != "module")},
            "out": len("".join(out.display)),
        })
        if len(steps) >= max_steps:
            state["truncated"] = True
            raise _Stop()

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != "main.py":
            return None
        if event in ("line", "return"):
            record(frame, event, arg)
        return tracer

    sys.stdout = out
    sys.stderr = out
    sys.stdin = lines
    builtins.input = _input
    ns = {"__name__": "__main__", "__source__": code}
    error = None
    try:
        compiled = compile(code, "main.py", "exec")
        sys.settrace(tracer)
        exec(compiled, ns)
    except _Stop:
        pass
    except SystemExit:
        pass
    except BaseException as e:
        frames = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "main.py"]
        line = frames[-1].lineno if frames else (getattr(e, "lineno", None) if getattr(e, "filename", None) == "main.py" else None)
        error = {"type": type(e).__name__, "message": str(e), "line": line, "stage": "program", "trace": ""}
    finally:
        sys.settrace(None)
        sys.stdout, sys.stderr, sys.stdin, builtins.input = saved
    return json.dumps({"steps": steps, "display": "".join(out.display), "error": error, "truncated": state["truncated"]})

def msimbo_run(code, stdin):
    r = _msimbo_exec(code, stdin)
    return json.dumps({"display": r["display"], "error": r["error"]})

def msimbo_grade(code, tests_json):
    tests = json.loads(tests_json)
    results = []
    for t in tests:
        kind = t.get("kind")
        if kind == "io":
            r = _msimbo_exec(code, t.get("stdin", ""))
            got = _norm(r["stdout"])
            want = _norm(t.get("expected", ""))
            ok = r["error"] is None and got == want
            results.append({"id": t["id"], "passed": ok, "got": got, "expected": want, "error": r["error"]})
        elif kind == "function":
            r = _msimbo_exec(code, "", call=t.get("call"), expected=t.get("expected"))
            results.append({"id": t["id"], "passed": bool(r["passed"]), "got": r["value"], "expected": t.get("expected"), "error": r["error"]})
        elif kind == "assert":
            r = _msimbo_exec(code, "", after=t.get("check"))
            results.append({"id": t["id"], "passed": bool(r["passed"]) and r["error"] is None, "got": None, "expected": None, "error": r["error"]})
        else:
            results.append({"id": t.get("id"), "passed": False, "got": None, "expected": None, "error": {"type": "ConfigError", "message": "Unknown test kind", "line": None, "stage": "check", "trace": ""}})
    return json.dumps(results)
`

export interface PyError {
  type: string
  message: string
  line: number | null
  stage: 'program' | 'call' | 'check'
  trace: string
}

export interface RunResult {
  display: string
  error: PyError | null
}

export interface TraceStep {
  line: number
  event: 'line' | 'return'
  scope: string
  /** name → [repr, type] */
  vars: Record<string, [string, string]>
  globals: Record<string, [string, string]>
  /** length of console output before this step */
  out: number
  /** value a function is returning, on 'return' steps */
  returned: string | null
}

export interface TraceResult {
  steps: TraceStep[]
  display: string
  error: PyError | null
  truncated: boolean
}

export interface TestResult {
  id: string
  passed: boolean
  got: string | null
  expected: string | null
  error: PyError | null
}
