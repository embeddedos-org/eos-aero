"""AeroSwift-Personal (AS-1/2) energy optimizer: bad wind samples."""

import importlib.util
import os
import sys

import pytest

# Load this directory's energy_optimizer.py under its own name, so these tests
# can run in one pytest session with the other variant's.
_spec = importlib.util.spec_from_file_location(
    "personal_bad_wind_samples_energy_optimizer",
    os.path.join(os.path.dirname(os.path.abspath(__file__)), "energy_optimizer.py"),
)
_mod = importlib.util.module_from_spec(_spec)
sys.modules[_spec.name] = _mod
_spec.loader.exec_module(_mod)


@pytest.mark.parametrize("bad", [float("nan"), float("inf"), float("-inf")])
def test_bad_sample_does_not_change_the_forecast(bad):
    predictor = _mod.WindPredictor()
    predictor.update(5.0)
    before = predictor.update(6.0)
    assert predictor.update(bad) == before
    assert predictor.update(6.0) == pytest.approx(6.0, abs=1.0)


def test_bad_first_sample():
    predictor = _mod.WindPredictor()
    assert predictor.update(float("nan")) == 0.0
    assert predictor.update(5.0) == 5.0
