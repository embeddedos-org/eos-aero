"""AeroSwift-Personal (AS-1/2) energy optimizer: glide rpm."""

import importlib.util
import os
import sys

import pytest

# Load this directory's energy_optimizer.py under its own name, so these tests
# can run in one pytest session with the other variant's.
_spec = importlib.util.spec_from_file_location(
    "personal_glide_rpm_energy_optimizer",
    os.path.join(os.path.dirname(os.path.abspath(__file__)), "energy_optimizer.py"),
)
_mod = importlib.util.module_from_spec(_spec)
sys.modules[_spec.name] = _mod
_spec.loader.exec_module(_mod)


def _inputs(alt_m=1200.0):
    state = _mod.AircraftState(
        lat=37.7, lon=-122.4, alt_m=alt_m, speed_ms=45.0, heading_deg=90.0,
        roll_deg=0.0, pitch_deg=0.0, wind_speed_ms=5.0, wind_dir_deg=270.0,
    )
    energy = _mod.EnergyState(
        battery_soc_pct=72.0, battery_voltage_v=748.0, solar_power_w=2800.0,
        motor_power_w=18000.0, regen_power_w=0.0, estimated_range_km=180.0,
    )
    return state, energy


@pytest.mark.parametrize("glide", [True, False])
def test_cruise_motors_stop_only_in_a_glide(monkeypatch, glide):
    opt = _mod.EnergyOptimizer()
    monkeypatch.setattr(opt.thermal_detector, "update", lambda *args: glide)
    cmd = opt.optimize(*_inputs(), vertical_speed_ms=1.0, motors_active=False)
    assert cmd.glide_mode is glide
    assert (cmd.cruise_rpm_target == 0) is glide
