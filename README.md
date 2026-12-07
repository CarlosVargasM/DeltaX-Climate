# DeltaX-Climate
Motor de inteligencia climática que integra observaciones satelitales, estaciones meteorológicas, registros históricos y modelos predictivos. Compara independientemente SatWeave, PARDIG y otros modelos para evaluar impactos agrícolas, económicos y territoriales.

## Aplicación

Ejecuta `python3 -m http.server 8150` en el repositorio y abre `http://localhost:8150`. Selecciona el país e importa un CSV UTF-8 con encabezados `estacion,fecha,variable,unidad,modelo,observado,predicho,fuente`. Carga pares observación y predicción para la misma estación y fecha. Compara modelos sobre la misma cobertura. El procesamiento y la exportación son locales al navegador.

## Análisis avanzado

Compara MAE, RMSE y sesgo exclusivamente sobre fechas comunes a todos los modelos de cada estación, variable y unidad, con referencia observada idéntica. No se comparan variables distintas ni se inventan pares faltantes.

Disponible en la interfaz existente con exportación CSV. Pruebas controladas: `node --test tests/advanced-analysis.test.mjs`. Pendiente ejecutar pruebas, verificar la interfaz y validar con fuentes y registros reales. No se declara puesta en producción.
