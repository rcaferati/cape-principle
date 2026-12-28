"""Reconstruct the published comparison from stage-level price bounds."""
from pathlib import Path
import json

from frontier import ARMS, recover, same

HERE = Path(__file__).resolve().parent
data = json.loads((HERE / 'data.json').read_bytes())

recover(data, 101, 46, [[3, 2], [1, 2]])
