from datetime import date
from unittest import TestCase

from synthetic_climate import generate_monthly_series


class MonthlySeriesTests(TestCase):
    def test_returns_inclusive_ordered_months_across_year_boundary(self):
        series = generate_monthly_series(date(2023, 12, 31), date(2024, 2, 29))
        self.assertEqual([row.month for row in series], ["2023-12", "2024-01", "2024-02"])

    def test_days_do_not_affect_monthly_range(self):
        series = generate_monthly_series(date(2024, 2, 29), date(2024, 2, 1))
        self.assertEqual([row.month for row in series], ["2024-02"])

    def test_seed_is_reproducible_across_overlapping_ranges(self):
        start, end = date(2024, 1, 1), date(2024, 3, 1)
        series = generate_monthly_series(start, end, seed=42)
        self.assertEqual(series[1:], generate_monthly_series(date(2024, 2, 1), end, seed=42))
        self.assertNotEqual(series, generate_monthly_series(start, end, seed=43))

    def test_values_follow_synthetic_seasonality_and_have_provenance(self):
        series = generate_monthly_series(date(2024, 1, 1), date(2024, 12, 1))
        self.assertEqual(len(series), 12)
        for row in series:
            with self.subTest(month=row.month):
                self.assertEqual(row.source, "synthetic")
                self.assertGreaterEqual(row.total_precipitation_mm, 0)
        january, july = series[0], series[6]
        self.assertGreater(january.mean_temperature_c, july.mean_temperature_c)
        self.assertLess(january.total_precipitation_mm, july.total_precipitation_mm)

    def test_rejects_reversed_month_range(self):
        with self.assertRaises(ValueError):
            generate_monthly_series(date(2024, 2, 1), date(2024, 1, 31))
