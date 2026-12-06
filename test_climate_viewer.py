from datetime import date
from unittest import TestCase

from climate_viewer import build_dataset
from synthetic_climate import generate_monthly_series


class DatasetTests(TestCase):
    def test_demo_series_preserve_engine_values_and_label_provenance(self):
        dataset = build_dataset()
        self.assertEqual(dataset["schema_version"], 1)
        self.assertEqual(
            {series["territory_id"] for series in dataset["series"]},
            {territory["id"] for territory in dataset["territories"]},
        )
        first_series = dataset["series"][0]
        original = generate_monthly_series(date(2023, 1, 1), date(2023, 1, 31), seed=42)[0]
        self.assertEqual(
            first_series["rows"][0],
            {
                "month": "2023-01",
                "mean_temperature_c": original.mean_temperature_c,
                "total_precipitation_mm": original.total_precipitation_mm,
            },
        )
        for series in dataset["series"]:
            with self.subTest(territory=series["territory_id"]):
                self.assertEqual(series["category"], "demo")
                self.assertIsNone(series["confidence"])
                self.assertTrue(series["source_url"].startswith("https://"))
                self.assertEqual(set(series["method"]), {"es", "en"})
                self.assertEqual(
                    [row["month"] for row in series["rows"]],
                    [f"{year}-{month:02d}" for year in (2023, 2024) for month in range(1, 13)],
                )

    def test_build_is_repeatable_and_territories_have_different_series(self):
        dataset = build_dataset()
        self.assertEqual(dataset, build_dataset())
        self.assertNotEqual(dataset["series"][0]["rows"], dataset["series"][1]["rows"])
