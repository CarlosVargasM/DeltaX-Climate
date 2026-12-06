"""Generate synthetic monthly climate data for local development."""

from dataclasses import dataclass
from datetime import date
from random import Random


# Illustrative seasonal baseline for a fictional Southern Hemisphere location.
TEMPERATURE_C = (22, 21, 19, 15, 12, 9, 8, 10, 12, 15, 18, 21)
PRECIPITATION_MM = (4, 5, 9, 20, 45, 70, 65, 50, 30, 16, 8, 5)


@dataclass(frozen=True)
class MonthlyClimate:
    month: str
    mean_temperature_c: float
    total_precipitation_mm: float
    source: str = "synthetic"


def generate_monthly_series(
    start: date, end: date, *, seed: int = 0
) -> list[MonthlyClimate]:
    """Generate one record per month, including both endpoint months.

    Only the year and month of each date are used.
    """
    first = (start.year - 1) * 12 + start.month - 1
    last = (end.year - 1) * 12 + end.month - 1
    if first > last:
        raise ValueError("The start month must be on or before the end month.")

    series = []
    for month_index in range(first, last + 1):
        year_index, month = divmod(month_index, 12)
        # Seed each month separately so overlapping date ranges agree.
        rng = Random(f"{seed}:{month_index}")
        temperature = TEMPERATURE_C[month] + rng.uniform(-2, 2)
        precipitation = PRECIPITATION_MM[month] * rng.uniform(0.7, 1.3)
        series.append(
            MonthlyClimate(
                month=f"{year_index + 1:04d}-{month + 1:02d}",
                mean_temperature_c=round(temperature, 1),
                total_precipitation_mm=round(precipitation, 1),
            )
        )
    return series
