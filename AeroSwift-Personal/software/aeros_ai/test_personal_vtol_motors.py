"""AeroSwift-Personal (AS-1/2) energy optimizer: vtol motors."""

import importlib.util
import os
import sys


# Load this directory's energy_optimizer.py under its own name, so these tests
# can run in one pytest session with the other variant's.
_spec = importlib.util.spec_from_file_location(
    "personal_vtol_motors_energy_optimizer",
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


def test_one_vtol_target_per_lift_motor():
    opt = _mod.EnergyOptimizer()
    assert opt.NUM_VTOL_MOTORS == 8  # README "VTOL Lift Motors"
    cmd = opt.optimize(*_inputs(), vertical_speed_ms=0.0, motors_active=True)
    assert len(cmd.vtol_rpm_targets) == 8
