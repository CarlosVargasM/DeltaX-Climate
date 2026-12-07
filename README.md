# DeltaX-Climate
Motor de inteligencia climática que integra observaciones satelitales, estaciones meteorológicas, registros históricos y modelos predictivos. Compara independientemente SatWeave, PARDIG y otros modelos para evaluar impactos agrícolas, económicos y territoriales.

## Aplicación

Ejecuta `python3 -m http.server 8150` en el repositorio y abre `http://localhost:8150`. Selecciona el país e importa un CSV UTF-8 con encabezados `estacion,fecha,variable,unidad,modelo,observado,predicho,fuente`. Carga pares observación y predicción para la misma estación y fecha. Compara modelos sobre la misma cobertura. El procesamiento y la exportación son locales al navegador.
