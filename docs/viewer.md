# Metodología del visor

## Reproducción y alcance

El motor Python reutiliza el generador de la primera etapa. Para cada mes combina
un perfil fijo de temperatura y precipitación con una variación pseudoaleatoria
sembrada por mes con [random.Random de Python](https://docs.python.org/3.12/library/random.html). Cada zona ficticia usa una semilla distinta. El JSON versionado
lleva territorio, categoría, fechas de referencia, unidades por campo, fuente,
método y confianza. La confianza de la demostración se declara ausente.

El código del navegador filtra los registros por territorio, categoría y mes.
La media del gráfico o resumen corresponde a los valores mensuales mostrados, sin
ponderar por días. La precipitación de cada mes es un total en mm. La suma de
precipitación de la selección abarca solo los meses presentes. Los puntos de
demostración son ilustrativos. Carecen de límites prediales y de área medida. El repositorio restaurado carecía
de series observadas o proyectadas, geometrías y coordenadas de piloto.

Entorno validado en Cloud con Python 3.12.14, Node 24.22.3 para comprobar la
sintaxis y Chromium para verificar el visor. El motor usa la biblioteca estándar
de Python. El sitio usa HTML, CSS y JavaScript del navegador, sin librerías ni
llamadas en tiempo de ejecución a servicios de datos o mapas.

## Fuentes e independencia

La categoría de demostración existe por separado de observaciones, estimaciones
y proyecciones. Una fuente futura debe producir su propia serie e identificar
producto y versión, unidad, período, método espacial y temporal, cobertura y
confianza disponible. Conservar las series independientes permite comparar
métodos sin mezclar sus resultados.

- [NASA POWER Monthly API](https://power.larc.nasa.gov/docs/services/api/temporal/monthly/)
  es una fuente candidata de estimaciones de grilla. Su [metodología meteorológica](https://power.larc.nasa.gov/docs/methodology/data/sources_meteorology/)
  documenta MERRA-2 y la corrección observacional de precipitación. Antes de
  importar, verificar unidad, valores faltantes y producto en la respuesta.
  Si un campo es una tasa diaria media mensual, el total requiere multiplicar
  por los días del mes. Verificar resolución y atribución por producto. El
  [registro público de NASA POWER](https://registry.opendata.aws/nasa-power/)
  indica acceso sin restricciones y solicita citar el producto y POWER.
- [NASA POWER Projection API](https://power.larc.nasa.gov/docs/services/api/projection/)
  entrega un producto separado basado en NEX-GDDP-CMIP6. Registrar escenario,
  modelo o ensamble, versión y horizonte antes de habilitarlo.
- No se integraron fuentes externas ni se aplicaron licencias externas al
  fixture. El repositorio carece de una licencia de redistribución explícita.
  SatWeave y PARDIG se mencionan en el README inicial y quedan sin adaptador
  hasta contar con documentación, acceso y condiciones verificables.

## Publicación

El workflow de GitHub construye JSON con Python y empaqueta el visor estático.
GitHub Pages sirve únicamente los archivos generados. Tras habilitar GitHub
Actions como fuente de Pages en la configuración del repositorio, ejecutar
manualmente el workflow **Climate viewer** sobre `main` para publicar el
artefacto validado. [Configuración oficial de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

### Productos mencionados por DeltaX

[SatWeave](https://developers.google.com/weathernext/guides/satweave) publica
bandas satelitales, entre ellas reflectancia y temperatura de brillo, en una
grilla de 0,1° en Zarr v3. La temperatura de brillo requiere su propio indicador
y unidad. [PARDIG](https://developers.google.com/weathernext/guides/pardig)
estima precipitación en una grilla de 0,1° a intervalos de 15 minutos. Su
variante NRT usa SatWeave y ECMWF HRES como insumos. Mantener adaptadores y
series separados y documentar ese linaje evita interpretar sus resultados como
evidencia estadísticamente independiente. Ambas páginas describen licencia
CC BY 4.0. Antes de incorporar un producto, fijar la versión y período del
archivo, verificar acceso y atribución, y documentar la conversión de unidades
y la cobertura temporal de cada agregado mensual.
