# DeltaX-Climate
Motor de inteligencia climática que integra observaciones satelitales, estaciones meteorológicas, registros históricos y modelos predictivos. Compara independientemente SatWeave, PARDIG y otros modelos para evaluar impactos agrícolas, económicos y territoriales.

## Series climáticas sintéticas mensuales

El generador local entrega un registro por mes, en orden cronológico, con
temperatura media en °C, precipitación acumulada en mm y origen `synthetic`.
Usa un perfil estacional ilustrativo de una ubicación ficticia del hemisferio
sur para pruebas de desarrollo. Funciona con Python 3.9+ y su biblioteca estándar.

```python
from datetime import date

from synthetic_climate import generate_monthly_series

series = generate_monthly_series(date(2024, 1, 1), date(2024, 12, 31), seed=42)
print(series[0])
```

El rango incluye ambos meses extremos y toma solo el año y el mes de cada fecha.
Un rango invertido por mes produce `ValueError`. Una misma semilla conserva los
valores de los meses compartidos entre consultas con rangos distintos.

Para ejecutar las pruebas locales, usa `python3 -m unittest discover -v`.

## Visor territorial y temporal

Genera los datos del visor y sirve los archivos estáticos con Python 3.12.

```sh
python3 -m unittest discover -v
python3 -m climate_viewer site/data.json
python3 -m http.server 3000 --bind 127.0.0.1 --directory site
```

Abre `http://127.0.0.1:3000/` desde la máquina que ejecuta el servidor.
Consulta la [metodología y publicación](docs/viewer.md).
