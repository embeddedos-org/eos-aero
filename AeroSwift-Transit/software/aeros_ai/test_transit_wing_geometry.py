"""AeroSwift-Transit (AS-10) energy optimizer: wing geometry."""

import importlib.util
import os
import sys

import pytest

# Load this directory's energy_optimizer.py under its own name, so these tests
# can run in one pytest session with the other variant's.
_spec = importlib.util.spec_from_file_location(
    "transit_wing_geometry_energy_optimizer",
    os.path.join(os.path.dirname(os.path.abspath(__file__)), "energy_optimizer.py"),
)
_mod = importlib.util.module_from_spec(_spec)
sys.modules[_spec.name] = _mod
_spec.loader.exec_module(_mod)


def test_aspect_ratio_is_derived_from_the_geometry_constants():
    opt = _mod.EnergyOptimizer
    assert opt.WINGSPAN_M == 18.5  # README "Wingspan"
    assert opt.ASPECT_RATIO == pytest.approx(opt.WINGSPAN_M ** 2 / opt.WING_AREA_M2)
    assert opt.ASPECT_RATIO == pytest.approx(7.1302, abs=1e-4)
