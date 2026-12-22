"""AeroSwift-Personal (AS-1/2) energy optimizer: cruise rpm."""

import importlib.util
import os
import sys


# Load this directory's energy_optimizer.py under its own name, so these tests
# can run in one pytest session with the other variant's.
_spec = importlib.util.spec_from_file_location(
    "personal_cruise_rpm_energy_optimizer",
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


def test_max_cruise_speed_gives_max_cruise_rpm(monkeypatch):
    opt = _mod.EnergyOptimizer()
    monkeypatch.setattr(opt, "compute_best_range_speed", lambda alt: opt.MAX_CRUISE_SPEED_MS)
    cmd = opt.optimize(*_inputs(), vertical_speed_ms=0.0, motors_active=True)
    assert cmd.cruise_rpm_target == 2800


def test_rpm_is_linear_below_the_maximum(monkeypatch):
    opt = _mod.EnergyOptimizer()
    monkeypatch.setattr(opt, "compute_best_range_speed", lambda alt: 35.0)
    cmd = opt.optimize(*_inputs(), vertical_speed_ms=0.0, motors_active=True)
    assert cmd.cruise_rpm_target == 1800  # halfway from 20 to 50 m/s
