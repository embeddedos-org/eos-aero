"""
Regression tests for the AeroSwift-Transit (AS-10) energy optimizer.

The airframe figures below are the ones in AeroSwift-Transit/README.md
("Key Specifications"). The optimizer must use them, not the AS-1/2 ones.
"""

import os
import sys

import pytest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from energy_optimizer import AircraftState, EnergyOptimizer, EnergyState  # noqa: E402

AS10_MTOW_KG = 4200.0
AS10_WINGSPAN_M = 18.5
AS10_WING_AREA_M2 = 48.0
AS10_VTOL_MOTORS = 12


def _cruise_inputs():
    state = AircraftState(
        lat=37.70, lon=-122.40, alt_m=1500.0,
        speed_ms=62.0, heading_deg=215.0,
        roll_deg=0.0, pitch_deg=1.0,
        wind_speed_ms=4.0, wind_dir_deg=270.0,
    )
    energy = EnergyState(
        battery_soc_pct=62.0, battery_voltage_v=798.5,
        solar_power_w=12400.0, motor_power_w=48000.0,
        regen_power_w=0.0, estimated_range_km=240.0,
    )
    return state, energy


def test_one_vtol_rpm_target_per_lift_motor():
    state, energy = _cruise_inputs()
    cmd = EnergyOptimizer().optimize(state, energy, vertical_speed_ms=0.0, motors_active=True)
    assert len(cmd.vtol_rpm_targets) == AS10_VTOL_MOTORS


def test_airframe_constants_match_as10_spec():
    opt = EnergyOptimizer()
    assert opt.MTOW_KG == AS10_MTOW_KG
    assert opt.WING_AREA_M2 == AS10_WING_AREA_M2
    assert opt.ASPECT_RATIO == pytest.approx(AS10_WINGSPAN_M ** 2 / AS10_WING_AREA_M2)


AS10_MAX_CRUISE_SPEED_MS = 240.0 / 3.6  # 66.67 m/s — README "Max Cruise Speed"


@pytest.mark.parametrize("alt_m", [0.0, 1500.0, 3000.0])
def test_best_range_speed_within_max_cruise_speed(alt_m):
    speed = EnergyOptimizer().compute_best_range_speed(alt_m)
    assert speed <= AS10_MAX_CRUISE_SPEED_MS


@pytest.mark.parametrize("alt_m", [0.0, 1500.0, 3000.0])
def test_best_range_speed_not_clipped_below_max(alt_m):
    """The optimizer must not cap the speed below the AS-10's actual max."""
    speed = EnergyOptimizer().compute_best_range_speed(alt_m)
    assert speed > 55.0, "speed should not be clipped at 55 m/s (AS-1/2 limit)"


def _cruise_rpm_at(alt_m):
    state, energy = _cruise_inputs()
    state.alt_m = alt_m
    cmd = EnergyOptimizer().optimize(state, energy, vertical_speed_ms=0.0, motors_active=True)
    return cmd.recommended_speed_ms, cmd.cruise_rpm_target


def test_cruise_rpm_follows_recommended_speed():
    """A higher recommended airspeed must give a higher cruise RPM.

    The AS-10's best-range speed is above 55 m/s at every altitude, so a
    speed-to-RPM map that tops out at 55 m/s pins the RPM at its maximum.
    """
    low_speed, low_rpm = _cruise_rpm_at(0.0)
    high_speed, high_rpm = _cruise_rpm_at(1500.0)
    assert low_speed < high_speed
    assert low_rpm < high_rpm


def test_cruise_rpm_tracks_speed_and_not_altitude(monkeypatch):
    """The RPM map must key off the recommended speed, not the altitude.

    test_cruise_rpm_follows_recommended_speed varies altitude, which moves
    the recommended speed with it, so an RPM calculation accidentally keyed
    to altitude would satisfy it. Here the altitude is held fixed and only
    the recommended speed changes, which an altitude-keyed map cannot pass.
    """
    state, energy = _cruise_inputs()
    state.alt_m = 1000.0  # fixed for every sample below

    def rpm_for_recommended_speed(speed_ms):
        monkeypatch.setattr(
            EnergyOptimizer,
            "compute_best_range_speed",
            lambda self, altitude_m: speed_ms,
        )
        cmd = EnergyOptimizer().optimize(
            state, energy, vertical_speed_ms=0.0, motors_active=True
        )
        assert cmd.recommended_speed_ms == pytest.approx(speed_ms)
        return cmd.cruise_rpm_target

    slow_rpm = rpm_for_recommended_speed(40.0)
    fast_rpm = rpm_for_recommended_speed(60.0)
    assert slow_rpm < fast_rpm, (
        f"at a fixed {state.alt_m} m, 40 m/s gave {slow_rpm} RPM and "
        f"60 m/s gave {fast_rpm} RPM; the map is not following the speed"
    )


def test_cruise_rpm_reaches_maximum_only_at_max_cruise_speed():
    opt = EnergyOptimizer()
    state, energy = _cruise_inputs()
    cmd = opt.optimize(state, energy, vertical_speed_ms=0.0, motors_active=True)
    assert cmd.recommended_speed_ms < AS10_MAX_CRUISE_SPEED_MS
    assert cmd.cruise_rpm_target < 2800
    # At altitude the best-range speed hits the clamp, and only then is the
    # cruise RPM at its maximum.
    speed, rpm = _cruise_rpm_at(3000.0)
    assert speed == pytest.approx(AS10_MAX_CRUISE_SPEED_MS)
    assert rpm == 2800
