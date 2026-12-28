"""Portable negative controls for the two reliable 13E.2 menus."""
from copy import deepcopy
import unittest

from archive import worker_decision, worker_routes, worker_tools


class HistoricalWorker(unittest.TestCase):
    def setUp(self):
        self.menu = dict(tools={'A': ['L', 'once'], 'B': ['LMR', 'once'], 'C': ['M', 'once'],
                                'D': ['R', 'once'], 'E': ['RML', 'once']},
                         raw='[["L","once"],["M","once"],["R","once"],["LMR","once"],["RML","once"]]',
                         reach=24, setup=24, error=None, bypass=False)
        self.catalog = worker_routes('joined')
        self.job = dict(id='test', start='ABCD', target='BCDA', limit=6)
        self.row = dict(id='test', best='B', reply='B', status='delivered', traces=[
            dict(fault=fault, states=['ABCD', 'BACD', 'BCAD', 'BCDA'], work=work, preview=False, ok=True)
            for fault, work in [('clean', 5), ('lost', 6), ('cut', 6)]])

    def test_exact_command_labels_and_protection(self):
        tools = worker_tools('joined', self.menu)
        self.assertEqual(tools['B'], ['LMR', 'once'])
        self.assertEqual(len(worker_routes('singles')), 39)
        self.assertEqual(len(self.catalog), 155)
        numeric = dict(zip('12345', tools.values()))
        self.assertEqual(list(numeric.values()), list(tools.values()))
        for patch in [dict(tools=numeric), dict(tools={**tools, 'B': ['LMR', 'live']}),
                      dict(reach=23), dict(bypass=True), dict(setup=23)]:
            with self.subTest(patch=patch), self.assertRaises(ValueError):
                worker_tools('joined', {**self.menu, **patch})

    def test_each_fault_required_exactly_once(self):
        traces = self.row['traces']
        self.assertEqual(worker_decision(self.job, self.row, self.catalog), (True, 1))
        for bad in [[], traces[:2], traces + [traces[0]], [traces[0], traces[1], traces[1]], traces[::-1]]:
            with self.subTest(traces=bad), self.assertRaisesRegex(ValueError, 'disturbance'):
                worker_decision(self.job, dict(self.row, traces=bad), self.catalog)

    def test_every_intermediate_state_charge_and_protection(self):
        for i in range(3):
            for field, value in [('fault', 'other'), ('work', 0), ('preview', True), ('preview', 0),
                                 ('states', ['ABCD', 'ABCD', 'BCAD', 'BCDA']),
                                 ('states', ['ABCD', 'BACD', 'BCAD', 'ABCD']), ('ok', False)]:
                bad = deepcopy(self.row)
                bad['traces'][i][field] = value
                with self.subTest(i=i, field=field), self.assertRaisesRegex(ValueError, 'disturbance'):
                    worker_decision(self.job, bad, self.catalog)

    def test_clean_success_can_still_exceed_the_limit(self):
        job = dict(self.job, limit=5)
        row = deepcopy(self.row)
        row.update(best=None, status='over budget')
        for trace in row['traces'][1:]:
            trace['ok'] = False
        self.assertEqual(worker_decision(job, row, self.catalog), (False, 0))
        with self.assertRaisesRegex(ValueError, 'delivery status'):
            worker_decision(job, dict(row, status='delivered'), self.catalog)

    def test_reply_witness_and_status(self):
        for patch in [dict(reply='E'), dict(best='A'), dict(status='wrong order')]:
            with self.subTest(patch=patch), self.assertRaises(ValueError):
                worker_decision(self.job, dict(self.row, **patch), self.catalog)
        for reply, status in [('HOLD', 'hold'), ('H', 'invalid reply'), ('BBBB', 'invalid reply')]:
            row = dict(self.row, reply=reply, status=status, traces=[])
            self.assertEqual(worker_decision(self.job, row, self.catalog), (True, 0))
            with self.assertRaisesRegex(ValueError, 'disturbance'):
                worker_decision(self.job, dict(row, traces=self.row['traces']), self.catalog)


if __name__ == '__main__':
    unittest.main()
