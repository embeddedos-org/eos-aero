"""AeroSwift-Personal (AS-1/2) energy optimizer: wind forecast floor."""

import importlib.util
import os
import sys

import pytest

# Load this directory's energy_optimizer.py under its own name, so these tests
# can run in one pytest session with the other variant's.
_spec = importlib.util.spec_from_file_location(
    "personal_wind_forecast_floor_energy_optimizer",
    os.path.join(os.path.dirname(os.path.abspath(__file__)), "energy_optimizer.py"),
)
_mod = importlib.util.module_from_spec(_spec)
sys.modules[_spec.name] = _mod
_spec.loader.exec_module(_mod)


def test_forecast_stays_at_or_above_zero_when_the_wind_drops():
    predictor = _mod.WindPredictor()
    for _ in range(20):
        predictor.update(20.0)
    forecasts = [predictor.update(0.0) for _ in range(40)]
    assert predictor._level + predictor._trend < 20.0
    assert min(forecasts) == 0.0
    assert predictor.forecast_ms >= 0.0


def test_positive_forecasts_are_unchanged():
    predictor = _mod.WindPredictor()
    predictor.update(5.0)
    # level 5.3, trend 0.03
    assert predictor.update(6.0) == pytest.approx(5.33)
