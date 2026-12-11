# Trabajo en la calculadora

- Conservá HTML, CSS y JavaScript sin dependencias de ejecución. Priorizá una interfaz y una estructura de datos modificables por profesionales de la construcción.
- Mantené datos, perfiles y fuentes separados de las ecuaciones y la presentación. Preferí SI y explicitá la conversión cuando se use un indicador comercial.
- Conservá los resultados externos del manual como referencia, fuera de las entradas del motor.
- Justificá los cambios de ecuaciones con análisis dimensional, fuente verificable, hipótesis y ejemplo manual. Los cambios de método requieren revisión del responsable técnico.
- Actualizá el diccionario, la matriz de ecuaciones, las fuentes y el historial cuando cambien resultados o supuestos. Regenerá los resultados reproducibles en los CSV. Registrá diferencias y limitaciones en la documentación.
- Después de tocar el motor ejecutá `node --test tests/*.test.cjs`. Si los resultados cambian, corré `node scripts/generar-resultados.cjs` y revisá la comparación y las sensibilidades.
- Conservá los proyectos guardados o documentá una migración de esquema. Hacé los cambios en una rama y dejá la incorporación a la rama principal para revisión.
- Utilizá fuentes consultables y registrá su estado. Respetá las condiciones de uso y excluí credenciales y documentos completos con redistribución restringida.

- Conservá Luque original como prueba de regresión y la reconstrucción por ambientes como un caso separado. Cualquier modificación de la formulación multizona debe verificar signos opuestos en particiones, cierre por paso, demanda no satisfecha y compatibilidad de proyectos guardados.
- Diferenciá parámetros de cálculo y metadatos, capacidades sensibles y dimensionamiento. Conservá la estación frente a cambios de ubicación. Registrá las referencias convencionales como provisionales hasta que haya evidencia representativa.
- Regenerá `node scripts/revisar-multizona.cjs` cuando cambien el motor o las entradas de la reconstrucción. Actualizá el manual desde `src/ayuda.js` y comprobá el HTML portátil.
