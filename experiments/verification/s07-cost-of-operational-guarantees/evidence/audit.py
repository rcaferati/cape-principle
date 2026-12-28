"""Post-run checks of compiler outcomes and of the data shown in the report."""
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

import verify


ROOT = verify.ROOT
TOOLS = json.loads((ROOT / "compiler.json").read_text())


def check_amendments():
    # Replace changed sources in reverse order to recover both snapshots.
    sources = {}
    for version, changed in (("2", "verify.py"), ("1", "replay.ts")):
        folder = ROOT / "preflight" / version
        sources[changed] = folder / changed
        manifest = (folder / "freeze.sha256").read_bytes()
        verify.same(verify.digest(manifest), (folder / "freeze.lock").read_text().strip(),
                    "Earlier seal " + version)
        for line in manifest.decode().splitlines():
            expected, name = line.split("  ", 1)
            source = sources.get(name, ROOT / name)
            verify.same(verify.digest(source.read_bytes()), verify.published(name, expected), "Earlier " + name)
    verify.require((ROOT / "preflight/1/replay.ts").read_bytes().split(b"\n", 2)[2] ==
                   (ROOT / "replay.ts").read_bytes(), "Only two leading comments removed")


def invoke(args, cwd):
    return subprocess.run(args, cwd=cwd, check=False, capture_output=True, timeout=120, text=True)


def recompile(records):
    # This second implementation runs the CLI on archived files. It never
    # calls the Node study driver, in-memory TS host or fixture generator.
    verify.require(bool(os.environ.get("KOKA")), "Set KOKA to the Koka 3.2.9 executable")
    compiler = Path(os.environ["KOKA"]).resolve(strict=True)
    verify.same(verify.digest(compiler.read_bytes()), TOOLS["kokaBinary"], "Koka build")
    verify.require(bool(os.environ.get("S063_TYPESCRIPT")), "Set S063_TYPESCRIPT to the TypeScript package directory")
    ts = Path(os.environ["S063_TYPESCRIPT"]).resolve(strict=True)
    node = shutil.which("node")
    count = 0
    with tempfile.TemporaryDirectory(prefix="s07-audit-") as name:
        cwd = Path(name)
        (cwd / "package.json").write_text('{"type":"module"}')
        for p in records:
            lang, boundary, kind = (p[key] for key in ("lang", "boundary", "name"))
            label = f"{lang}-{boundary}-{kind}"
            src = ROOT / "probes" / f"{label}.{lang}"
            if lang == "kk":
                mod = re.fullmatch(r"module ([a-z]+)", p["source"].splitlines()[0])[1]
                local = cwd / (mod + ".kk")
                shutil.copyfile(src, local)
                binary = cwd / mod
                cmd = [compiler, "--console=raw", "-v0", "-c", "-o", binary, local.name]
                run = [binary]
            elif lang == "ts":
                cmd = [node, ts / "bin/tsc", "--strict", "--erasableSyntaxOnly", "--skipLibCheck",
                       "--target", "es2024", "--module", "esnext", "--lib", "es2024",
                       "--noEmitOnError", "--outDir", cwd, src]
                run = [node, cwd / (label + ".js")]
            else:
                local = cwd / (label + ".mjs")
                shutil.copyfile(src, local)
                cmd = [node, "--check", local]
                run = [node, local]
            result = invoke(cmd, cwd)
            log = result.stdout + result.stderr
            verify.require(result.returncode >= 0, f"{label} compiler terminated")
            verify.same(result.returncode == 0, p["accepted"], label + " admission " + log[:240])
            if p["accepted"]:
                answer = invoke(run, cwd)
                verify.same(answer.returncode, 0, label + " execution")
                verify.same(answer.stdout.strip(), p["output"], label + " stdout")
            else:
                reason = "TS2322" if lang == "ts" else (
                    "types do not match" if kind == "shape" else "effects do not match")
                verify.require(reason in log and reason in p["diagnostic"], f"{label} wrong diagnostic")
            count += 1
    return count


def check_examples(data):
    _, recorded, _, _ = verify.rebuild()
    lines = recorded.decode().splitlines()
    offset = 0
    groups = {}
    for task, name in enumerate(verify.TASKS):
        schedules = list(verify.writers() if task else verify.late())
        for a, arch in enumerate(verify.ARCHITECTURES):
            for fault, site in verify.variants(task, a):
                groups[name, arch, fault, site] = lines[offset:offset+len(schedules)]
                offset += len(schedules)
    expected = {(task, fault, site) for task, arch, fault, site in groups if fault and arch == "guarded"}
    for example in data["examples"]:
        task, fault, site, n = (example[k] for k in ("task", "fault", "site", "index"))
        expected.remove((task, fault, site))
        initial, events = list(verify.writers() if task == "writers" else verify.late())[n]
        verify.same(initial, example["initial"], "Initial row")
        inputs = []
        for r in events:
            late = task == "late"
            mode = ("ok" if r.rev == 1 else "error") if late else ("manual","retry","refresh","restore")[r.mode]
            inputs.append(dict(writer=r.writer, epoch=r.epoch, rev=r.rev, mode=mode,
                               ok=r.rev == 1 if late else bool(r.ok), policy="" if late else "MRFSA"[r.policy]))
        verify.same(example["events"], inputs, "Displayed events")
        for column in ("correct", "local", "guarded"):
            source = (task, "local", 0, 0) if column == "correct" else (task, column, fault, site)
            trace = None
            if source in groups:
                line = groups[source][n]
                trace = [dict(wrote=line[i]=="1", rev=int(line[i+1]), writer=int(line[i+2]))
                         for i in range(0, len(line), 3)]
            verify.same(example[column], trace, "Displayed trace")
    verify.require(not expected, "Missing examples")


if __name__ == "__main__":
    verify.check_freeze()
    check_amendments()
    raw = (ROOT / "results.json").read_text()
    report = json.loads(raw, object_pairs_hook=verify.unique)
    verify.same(report["seal"], verify.digest((ROOT / "freeze.sha256").read_bytes()), "Input seal")
    verify.same(report["seal"], (ROOT / "freeze.lock").read_text().strip(), "Seal file")
    web = (ROOT / "data.js").read_text().removeprefix("window.S07=").removesuffix(";\n")
    verify.same(json.loads(web, object_pairs_hook=verify.unique) == report, True, "Visualization dataset")
    initial = json.loads((ROOT / "preflight/2/results.json").read_text())
    verify.same(initial["seal"], (ROOT / "preflight/2/freeze.lock").read_text().strip(),
                "First result seal")
    verify.require({**initial, "seal": report["seal"]} == report, "Changed measurements after amendment")
    check_examples(report)
    verified = recompile(report["probes"])
    print(f"Recompiled {verified} compiler probes. Checked {len(report['examples'])} examples and both records.")
