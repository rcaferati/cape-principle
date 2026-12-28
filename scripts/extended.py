"""Verify preserved evidence in the layout required by the original studies."""

from hashlib import sha256
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
STUDIES = {
  "Two bits at handoff": [
    "experiments/future-freedom/two-bits-at-handoff",
    "future-freedom"
  ],
  "Unknown Objectives": [
    "experiments/future-freedom/unknown-objectives",
    "03-unknown-objectives"
  ],
  "S01": [
    "experiments/reliability/s01-late-reply",
    "S01-the-late-reply"
  ],
  "S02": [
    "experiments/reliability/s02-cleanup-order",
    "S02-the-cleanup-order"
  ],
  "S03": [
    "experiments/coordination/s03-growing-repository",
    "S03-the-growing-repository"
  ],
  "S04": [
    "experiments/verification/s04-who-may-write",
    "S04-who-may-write"
  ],
  "S05": [
    "experiments/information/s05-next-decision",
    "S05-the-next-decision"
  ],
  "S06.1": [
    "experiments/verification/s06-1-maintenance",
    "S06-the-maintenance-task"
  ],
  "S06.2": [
    "experiments/verification/s06-2-interacting-effects",
    "S06.2-the-cost-of-interacting-effects"
  ],
  "S06.3": [
    "experiments/verification/s06-3-distinct-decisions",
    "S06.3-the-cost-of-distinct-decisions"
  ],
  "S06.4": [
    "experiments/verification/s06-4-finding-evidence",
    "S06.4-the-cost-of-finding-the-right-evidence"
  ],
  "S07": [
    "experiments/verification/s07-cost-of-operational-guarantees",
    "S07-the-cost-of-operational-guarantees"
  ],
  "S08": [
    "experiments/coordination/s08-cascade",
    "S08-the-cascade"
  ],
  "S09": [
    "experiments/coordination/s09-collision",
    "S09-the-collision"
  ],
  "S10": [
    "experiments/coordination/s10-feedback-loop",
    "S10-the-feedback-loop"
  ],
  "S11": [
    "experiments/coordination/s11-amplification",
    "S11-the-amplification"
  ],
  "S12": [
    "experiments/verification/s12-local-change",
    "S12-the-local-change"
  ],
  "S13": [
    "experiments/verification/s13-breaking-point",
    "S13-the-breaking-point"
  ],
  "S14": [
    "experiments/verification/s14-containment",
    "S14-the-containment"
  ],
  "E01": [
    "experiments/information/e01-entropy-of-consequences",
    "E01-the-entropy-of-consequences"
  ],
  "E02": [
    "experiments/information/e02-cost-of-remembering",
    "E02-the-cost-of-remembering"
  ],
  "E03": [
    "experiments/future-freedom/e03-cost-of-forgetting",
    "E03-the-cost-of-forgetting"
  ],
  "E04": [
    "experiments/coordination/e04-cost-of-coordination",
    "E04-the-cost-of-coordination"
  ],
  "E05": [
    "experiments/energy/e05-physical-machine",
    "E05-the-physical-machine"
  ],
  "E06": [
    "experiments/energy/e06-intelligent-machine",
    "E06-the-intelligent-machine"
  ],
  "E07A": [
    "experiments/energy/e07a-retrospective-frontier",
    "E07A-the-retrospective-frontier"
  ],
  "E07B": [
    "experiments/energy/e07b-prospective-frontier",
    "E07B-the-prospective-frontier"
  ]
}
HANDOFF = 'Two bits at handoff'
SURVEY = 'Unknown Objectives'
SUBSETS = {'S06.1', 'S06.2', 'E05', 'E06', 'E07A', 'E07B'}
DEPENDENCIES = {
    'S04': ['S03'],
    'S05': ['S04'],
    'S06.4': ['S06.3'],
    'S07': ['S01', 'S06.3', 'S06.4'],
    'S13': ['S06.3', 'S07', 'S12']
}


def tool_path(name, description, *, directory=False, executable=False):
    value = os.environ.get(name)
    hint = f"Set {name} to {description}."
    if not value:
        raise SystemExit(hint)
    try:
        path = Path(value).resolve(strict=True)
        ok = path.is_dir() if directory else path.is_file()
        if ok and os.access(path, os.X_OK if executable else os.R_OK):
            return path
    except (OSError, RuntimeError):
        pass
    raise SystemExit(hint)


def package(variable, name, version, files):
    hint = f"the {name} {version} package directory"
    folder = tool_path(variable, hint, directory=True)
    try:
        info = json.loads((folder / 'package.json').read_text(encoding='utf-8'))
        if (isinstance(info, dict) and info.get('name') == name and info.get('version') == version
                and all((folder / f).is_file() for f in files)):
            return folder
    except (OSError, ValueError):
        pass
    raise SystemExit(f"Set {variable} to {hint}.")


def configure(code, mode):
    # Resolve the caller's paths before changing directories. Keep optional
    # dependencies out of the portable replay and out of the caller's environment.
    env = os.environ.copy()
    if mode == '--browser':
        if not (ROOT / STUDIES[code][0] / 'evidence' / 'check-page.mjs').is_file():
            raise SystemExit('No browser harness for ' + code)
        env['PLAYWRIGHT_ENTRY'] = tool_path('PLAYWRIGHT_ENTRY', 'the Playwright index.mjs file').as_uri()
        env['CHROME_PATH'] = str(tool_path('CHROME_PATH', 'the Chromium executable', executable=True))
    elif mode == '--native':
        if not code.startswith('S') or code in SUBSETS:
            raise SystemExit('No additional compiler check for ' + code)
        ts = package('S063_TYPESCRIPT', 'typescript', '5.9.2', ['lib/typescript.js'])
        env['S063_TYPESCRIPT'] = str(ts)
        if code <= 'S05':
            env[code + '_TYPESCRIPT'] = str(ts)
            env[code + '_PYTHON'] = sys.executable
        if code in ('S06.3', 'S06.4'):
            env['TIKTOKEN_ROOT'] = str(package('TIKTOKEN_ROOT', 'tiktoken', '1.0.22',
                                              ['tiktoken.cjs', 'tiktoken_bg.wasm']))
        if code >= 'S07':
            koka = tool_path('KOKA', 'the Koka 3.2.9 executable', executable=True)
            spec = ROOT / STUDIES['S07'][0] / 'evidence' / 'compiler.json'
            if sha256(koka.read_bytes()).hexdigest() != json.loads(spec.read_bytes())['kokaBinary']:
                raise SystemExit('KOKA does not match the recorded Koka 3.2.9 binary.')
            env['KOKA'] = str(koka)
    return env


def run(code, mode=None):
    env = configure(code, mode)
    # Validate both inventories before a study can execute any supplied code.
    # A local table is indexed by original member name and original digest.
    inputs = json.loads(subprocess.check_output(
        ['node', str(ROOT / 'scripts' / 'evidence.mjs'), '--inputs'], cwd=ROOT, env=env))
    with TemporaryDirectory(prefix='cape-study-') as work:
        base = Path(work) / "studies"
        family = base / 'explorations' / 'Case Study 2 Side Effects'
        if code.startswith('E'):
            family = base / 'explorations' / 'Case Study 3 Energy'
        elif code in (SURVEY, HANDOFF):
            family = base

        def stage(key):
            folder, name = STUDIES[key]
            location = family / name
            shutil.copytree(ROOT / folder / 'evidence', location)
            # Published links may differ from the original sealed source.
            # Restore linked documents and S13’s sealed navigation script at their original locations.
            originals = location / 'source'
            if originals.is_dir():
                for frozen in originals.rglob('*.frozen'):
                    old = location / frozen.relative_to(originals).with_suffix('')
                    if ((old.suffix.lower() not in ('.md', '.html') and not (key == 'S13' and old == location / 'display.js')) or not old.is_file()
                            or not old.resolve().is_relative_to(location.resolve())):
                        raise ValueError('Unexpected evidence document ' + old.name)
                    shutil.copyfile(frozen, old)
                shutil.rmtree(originals)
            for subdir in (Path('.'), Path('preflight')):
                keypath = (Path(folder) / 'evidence' / subdir).as_posix()
                if keypath in inputs:
                    with (location / subdir / 'edition.json').open('x', encoding='utf-8') as out:
                        json.dump(inputs[keypath], out)
            return location

        here = stage(code)
        for dep in DEPENDENCIES.get(code, ['S06.3', 'S07'] if 'S08' <= code <= 'S14' else []):
            stage(dep)

        def check(*args, cwd=here):
            print(code, *args, flush=True)
            subprocess.run(args, cwd=cwd, check=True, env=env)

        def python(*args, cwd=here):
            check(sys.executable, '-B', *args, cwd=cwd)

        if mode == '--native':
            if code in ('S06.3', 'S06.4'):
                # Recreate the sealed tokenizer import only inside this temporary layout.
                tokens = Path(env['TIKTOKEN_ROOT'])
                slot = base / '09a-tokens' / 'node_modules' / 'tiktoken'
                slot.parent.mkdir(parents=True)
                shutil.copytree(tokens, slot)
            if code == 'S06.4':
                check('node', 'build.mjs', '--check')
                check('node', 'calibrate.mjs', '--check', cwd=here / 'calibration')
                check('node', '--test', 'editor.test.mjs', 'rehearsal.test.mjs', 'calibration/calibration.test.mjs')
            elif code <= 'S06.3':
                if code == 'S01':
                    check('node', 'preflight/lock.mjs')
                check('node', 'lock.mjs')
                check('node', 'record.mjs' if code == 'S06.3' else 'experiment.mjs', '--check')
                check('node', '--test', 'experiment.test.mjs')
            else:
                check('node', 'run.mjs', '--check')
                if code == 'S07':
                    python('audit.py')
            return

        if mode == '--browser':
            check('node', 'check-page.mjs')
            return

        if code == HANDOFF:
            e03, name = STUDIES['E03']
            target = base / 'explorations' / 'Case Study 3 Energy' / name
            target.mkdir(parents=True)
            shutil.copyfile(ROOT / e03 / 'evidence' / 'results.json', target / 'results.json')
            python('verify.py')
            python('-m', 'unittest', 'test_future')
            python('projection.py', str(ROOT / 'experiments/future-freedom/f09-canon/evidence/data.json'))
            return

        if code in SUBSETS:
            if code in ('E07A', 'E07B'):
                shutil.copyfile(ROOT / 'scripts' / 'frontier.py', here / 'frontier.py')
            python('verify.py')
            return

        if code == 'S06.4':
            python('verify.py')
            python('-m', 'unittest', 'test_verify')
            cal = here / 'calibration'
            python('verify_levels.py', cwd=cal)
            python('verify_briefs.py', '--selftest', cwd=cal)
            python('-m', 'unittest', 'test_verify_levels', cwd=cal)
            python('report.py', '--check', cwd=cal)
            return

        if code.startswith('E') or code == SURVEY:
            check('node', 'lock.mjs')
            check('node', 'experiment.mjs', *([] if code == SURVEY else ['--check']))
            check('node', '--test', *sorted(p.name for p in here.glob('*.test.mjs')))
        python('verify.py')
        if (here / 'test_verify.py').is_file():
            python('-m', 'unittest', 'test_verify')
        if code == 'S07':
            python('-c', 'import audit; audit.check_amendments()')
            return
        for script in ('audit.py', 'followup.py', 'analysis.py', 'diagnostic.py'):
            if (here / script).is_file():
                python(script)


if __name__ == '__main__':
    if len(sys.argv) not in (2, 3) or sys.argv[1] not in STUDIES or (
            len(sys.argv) == 3 and sys.argv[2] not in ('--browser', '--native')):
        sys.exit('Use python3 -B scripts/extended.py STUDY [--browser|--native]')
    run(sys.argv[1], sys.argv[2] if len(sys.argv) == 3 else None)
