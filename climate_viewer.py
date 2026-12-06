"""Build a dated, source-labelled data bundle for the climate viewer."""

import argparse
import json
from datetime import date
from pathlib import Path

from synthetic_climate import generate_monthly_series


DEMO_START = date(2023, 1, 1)
DEMO_END = date(2024, 12, 1)
DEMO_SOURCE = (
    "https://github.com/CarlosVargasM/DeltaX-Climate/blob/"
    "4d0c9e13dd4a9970b0b1b5389bdec6b4f948bb4e/synthetic_climate.py"
)
# Illustrative degree-scale points. They do not locate producers or parcels.
DEMO_TERRITORIES = (
    ("demo-central", "Zona central ficticia", "Fictional central zone", -34, -71, 42),
    ("demo-south", "Zona sur ficticia", "Fictional southern zone", -40, -73, 69),
)


def build_dataset() -> dict:
    """Return the viewer schema populated by the independent demo engine."""
    territories = []
    series = []
    for territory_id, name_es, name_en, latitude, longitude, seed in DEMO_TERRITORIES:
        territories.append(
            {
                "id": territory_id,
                "name": {"es": name_es, "en": name_en},
                "scale": {"es": "Zona ficticia", "en": "Fictional zone"},
                "latitude": latitude,
                "longitude": longitude,
            }
        )
        series.append(
            {
                "territory_id": territory_id,
                "category": "demo",
                "engine": "synthetic_climate",
                "source": "DeltaX-Climate",
                "source_url": DEMO_SOURCE,
                "method": {
                    "es": f"Perfil estacional sintético con variación seudoaleatoria (semilla {seed}).",
                    "en": f"Synthetic seasonal profile with pseudorandom variation (seed {seed}).",
                },
                "confidence": None,
                "rows": [
                    {
                        "month": row.month,
                        "mean_temperature_c": row.mean_temperature_c,
                        "total_precipitation_mm": row.total_precipitation_mm,
                    }
                    for row in generate_monthly_series(DEMO_START, DEMO_END, seed=seed)
                ],
            }
        )
    return {"schema_version": 1, "territories": territories, "series": series}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="Path for the static JSON data bundle")
    args = parser.parse_args()
    payload = json.dumps(build_dataset(), ensure_ascii=False, indent=2, allow_nan=False)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(payload + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
