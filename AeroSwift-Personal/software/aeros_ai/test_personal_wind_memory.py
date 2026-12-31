"""AeroSwift-Personal (AS-1/2) energy optimizer: wind memory."""

import importlib.util
import os
import sys

import pickle

# Load this directory's energy_optimizer.py under its own name, so these tests
# can run in one pytest session with the other variant's.
_spec = importlib.util.spec_from_file_location(
    "personal_wind_memory_energy_optimizer",
    os.path.join(os.path.dirname(os.path.abspath(__file__)), "energy_optimizer.py"),
)
_mod = importlib.util.module_from_spec(_spec)
sys.modules[_spec.name] = _mod
_spec.loader.exec_module(_mod)


def test_predictor_state_does_not_grow():
    predictor = _mod.WindPredictor()
    predictor.update(5.0)
    size = len(pickle.dumps(predictor.__dict__))
    for i in range(1000):
        predictor.update(5.0 + i % 3)
    assert len(pickle.dumps(predictor.__dict__)) <= size + 16
