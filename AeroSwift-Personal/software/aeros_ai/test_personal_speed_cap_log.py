"""AeroSwift-Personal (AS-1/2) energy optimizer: speed cap log."""

import importlib.util
import os
import sys

import logging

import pytest

# Load this directory's energy_optimizer.py under its own name, so these tests
# can run in one pytest session with the other variant's.
_spec = importlib.util.spec_from_file_location(
    "personal_speed_cap_log_energy_optimizer",
    os.path.join(os.path.dirname(os.path.abspath(__file__)), "energy_optimizer.py"),
)
_mod = importlib.util.module_from_spec(_spec)
sys.modules[_spec.name] = _mod
_spec.loader.exec_module(_mod)


@pytest.fixture
def opt(monkeypatch):
    # A cap that binds at 3000 m but not at sea level
    opt = _mod.EnergyOptimizer()
    monkeypatch.setattr(opt, "MAX_CRUISE_SPEED_MS", 1e9)
    low, high = (opt.compute_best_range_speed(a) for a in (0.0, 3000.0))
    monkeypatch.setattr(opt, "MAX_CRUISE_SPEED_MS", (low + high) / 2)
    return opt


def test_logs_once_when_the_cap_binds_and_once_when_it_releases(opt, caplog):
    caplog.set_level(logging.INFO)
    opt.compute_best_range_speed(0.0)
    assert caplog.messages == []
    for _ in range(5):
        opt.compute_best_range_speed(3000.0)
    assert len(caplog.messages) == 1
    assert "binding" in caplog.messages[0]
    assert "altitude 3000 m" in caplog.messages[0]
    opt.compute_best_range_speed(0.0)
    assert len(caplog.messages) == 2
    assert "released" in caplog.messages[1]
