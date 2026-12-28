"""Supplementary read-only replay of fields omitted from the compact results.

The standalone verifier remains Python-only. This extra test treats the frozen
press as the system under test and independently checks complete snapshots.
"""
import json
from pathlib import Path
import subprocess
import unittest
import verify

SOURCE = """
import {approved, execute} from './press.mjs'
import {readFileSync} from 'node:fs'
for (const [n,press,packet] of JSON.parse(readFileSync(0,'utf8'))){
 const source=approved(n)
 const before=JSON.stringify(source)
 const result=execute(source,press,packet,packet?.[0]==='X')
 console.log(JSON.stringify([JSON.parse(before),source,result]))
}
"""


def replay(cases):
    """Run the sealed press on fresh inputs. Expectations stay in Python."""
    output = subprocess.run(
        ['node', '--input-type=module', '-e', SOURCE], cwd=Path(__file__).parent,
        input=json.dumps(cases), text=True, capture_output=True, check=True).stdout.splitlines()
    verify.equal(len(output), len(cases), "snapshot count")
    return [verify.decode(line) for line in output]


def snapshot(n, fields, revision):
    return dict(revision=revision, fields=list(fields),
                plates=[dict(number=i, art=f"drawing-{i}", caption=f"caption-{i}")
                        for i in range(1, n+1)])


class ProtectedIdentity(unittest.TestCase):
    def test_protected_fields_survive_submissions_and_rejections(self):
        record, _ = verify.audit()
        cases = []
        for n, k, *routes in record['sweep']:
            for route in routes:
                for press in ('BD' if route['wire'][0]=='P' else 'AC'):
                    cases.append((n, press, route['wire'], verify.correction(n, k), 'accepted'))
        for packet, status, fields in record['controls']:
            cases.append((6, 'B' if packet[0]=='P' else 'A', packet, fields,
                          'accepted' if status in ('wrong','pass') else status))
        self.assertEqual(len(cases), 550)
        output = replay([c[:3] for c in cases])
        for (n, press, packet, fields, code), (before, after, result) in zip(cases, output):
            original = snapshot(n, verify.approved(n), 1)
            revision = 2 if code == 'accepted' else 1
            verify.equal([before, after, result['code'], result['book']],
                         [original, original, code, snapshot(n, fields, revision)],
                         f"Press {press} sent {packet}")

    def test_booleans_cannot_replace_identity_numbers(self):
        original = snapshot(6, verify.approved(6), 1)
        changed = snapshot(6, verify.approved(6), 1)
        changed['plates'][0]['number'] = True
        with self.assertRaisesRegex(ValueError, r'plates\[0\].number: wrong type'):
            verify.equal(changed, original)


if __name__ == '__main__':
    unittest.main()
