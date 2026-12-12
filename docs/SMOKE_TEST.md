# Smoke test real — Chrome de escritorio

Este checklist describe la aceptación del producto Chrome-only. Para v0.2.0 el titular acepta las evidencias combinadas de Chrome Windows automatizado y Chromium local de referencia vía `file://`; registrar exactamente el entorno probado y las limitaciones aceptadas en #10. No afirmar pruebas de una instalación específica no realizada. Para cambios futuros, verificar el entorno de uso cuando sea pertinente; no usar sólo el navegador integrado de desarrollo.

## Preparación

- Chrome disponible sin extensiones o permisos especiales.
- Internet desconectado durante la prueba.
- Sin depender de Node, Python, servidor local ni instalación.
- Copia local de `generar_dashboard.html`.
- Primero usar la [demo ficticia](demo/README.md); cualquier prueba autorizada con JSONL real y `config_tienda.json` debe mantenerse fuera del repositorio y de la evidencia compartida.

## Flujo obligatorio

1. Abrir `generar_dashboard.html` directamente con Chrome (`file://`).
2. Seleccionar los JSONL/JSON de la demo; usar datos reales sólo en la comprobación privada autorizada.
3. Confirmar que detecta todas las tiendas del archivo y conserva la captura completa.
4. Elegir tienda; con varias capturas, verificar consolidación predeterminada, conteos de auditoría y los modos de última/captura elegida.
5. Importar config opcional y confirmar que una config de otra tienda queda bloqueada.
6. Generar y descargar `dashboard_tienda_<store_id>.html`.
7. Abrir el dashboard descargado mediante `file://`.
8. Confirmar periodo inicial “Últimos 30 días”, comparación anterior, KPIs, distribución, ranking y semáforos. Para la demo con fechas fijas, seleccionar Todo el rango importado al contrastar sus resultados esperados.
9. Confirmar comerciales a cero, multi-menciones sin duplicar ranking y editadas/excluidas fuera del cómputo. Verificar los cinco KPI principales (Google global primero, después periodo y objetivo) y los accesos por tarjeta: mantener periodo, limpiar búsqueda, abrir el filtro correspondiente y comprobar que el recuento coincide. La demo inicial tiene 3 exclusiones agrupadas (1 multimención computable para tienda, 1 editada y 1 otra exclusión); no equivale a las 2 reseñas excluidas del cómputo de tienda.
10. Revisar “A revisar / posibles ausentes” sin afirmaciones confirmadas de borrado.
11. Corregir una reseña sin identificar añadiendo alias o creando comercial; exportar después la configuración.
12. Editar objetivos, aliases y ranking; probar Ignorar, Reactivar y Fusionar.
13. Exportar el ranking JPG y verificar que no contiene textos de reseñas ni identificadores de reseñadores; puede contener nombres de comerciales y métricas, por lo que debe protegerse.
14. Exportar `config_tienda_<store_id>.json`.
15. Cerrar ambos HTML y repetir el flujo importando la configuración exportada.
16. Confirmar `show_in_ranking:false`, aliases, fusiones y que `ignored` no se reactiva.
17. Revisar la consola de Chrome: sin errores relevantes ni intentos de red.

## Evidencia y cierre

- Anotar versión/revisión/huella de la pestaña Información, commit de distribución, fecha, modelo de Windows y versión de Chrome. Verificar que la huella coincide entre generador y dashboard y no cambia al guardar/reabrir o importar datos.
- Registrar únicamente conteos o errores; no adjuntar reseñas, IDs, nombres o direcciones reales al repositorio.
- Si un paso falla, mantener el hito abierto y documentar reproducción mínima con datos ficticios.

## Ampliación v0.2.0 — adquisición y actualización autónoma

Ejecutar en ambos HTML locales `file://`, sin instalaciones. Primero probar offline, después recuperación online, y solo en la siguiente extracción útil probar POST con presupuesto autorizado. No solicitar el token por chat ni registrarlo.

- [ ] Offline: abrir ambos HTML sin conexión; verificar que no hay solicitudes de red automáticas. Importar JSONL, ajustar configuración, guardar HTML y reabrir dos veces; comprobar objetivos, aliases, ignorados, fusiones, reseñas y auditoría. Exportar JSON, JSONL y JPG. Comparar KPIs con la misma entrada manual.
- [ ] Recuperación: introducir token y Run ID anterior de la cuenta y tienda correctas; pulsar Recuperar resultados sin iniciar otra extracción. Comprobar progreso, coste histórico informado, ventana desconocida si corresponde, vista previa y ausencia de cambios antes de confirmar. Rechazar una tienda incompatible con datos ficticios; no hacer extracciones de pago para ese caso.
- [ ] Confirmar aplicación, conservar configuración y comprobar que una captura corta no reduce los KPIs previos; avisos de posible ausencia no excluyen automáticamente. Importar varios archivos históricos fechados, verificar cronología y dedupe. Descargar JSONL de la última observación, guardar HTML y reabrir sin red. Exportar copia completa JSON, restaurarla desde el generador y comparar histórico, avisos, configuración y KPIs. Verificar que token y Run ID nuevo no aparecen en exportaciones; no copiar datos reales al repositorio. Probar enlace individual Google solo por acción explícita.
- [ ] Próxima extracción útil autorizada: validar cuenta/precio y límite explícito en USD, destino de tienda, progreso y aceptación de resultados. Comprobar que no se repite el POST automáticamente ante fallo, que el token se limpia y que una ejecución recuperada no puede cancelarse desde el HTML. No provocar gastos o cancelaciones solo para demostrar un caso ya cubierto con mocks.
- [ ] Confirmar enlace corto en generador cuando sea útil; comprobar Chrome y consola/Network en el entorno de referencia aceptado para v0.2.0; una instalación específica requiere sus propias pruebas. Mantener alternativa de importación manual si falla la API.
- [ ] Registrar versión, SHA, navegador/entorno, fecha, resultado y errores saneados; nunca IDs de tienda/run ni datos reales. Revisar los controles de aceptación antes de etiquetar o distribuir v0.2.0.

La evidencia automatizada por sí sola no acredita una instalación real. Excepción acotada para v0.2.0: el titular acepta la combinación de Chrome Windows automatizado y Chromium Linux local `file://`, incluida la comprobación de CSP en el entorno de referencia, sin exigir otra ejecución presencial. Registrar el entorno efectivamente probado y las limitaciones en #2/#10; verificar arranque, avisos, CSP y persistencia del artefacto final. La autorización de distribución sigue en #12.


## Recorrido consolidado de aceptación con demo

Usar un único candidato identificado por SHA, revisión y huella; anotar versión de Chrome y Windows. No es una segunda batería de pruebas obligatoria: aprovecha los pasos siguientes para registrar la evidencia offline de los apartados anteriores. Cualquier operación no cubierta permanece pendiente salvo las limitaciones expresamente aceptadas para v0.2.0 y registradas en #2/#10.

- [ ] Abrir el generador y dashboard desde archivo local con red desconectada. Usar exclusivamente [la demo](demo/README.md) al compartir capturas. Verificar los valores iniciales, importación, aplicación/descartado, actualización parcial e histórico con los dos archivos adicionales. Confirmar KPIs según la tabla de demo.
- [ ] #41: con reseñas ficticias elegibles en dos periodos, importar una captura corta solapada; comprobar comparativa disponible y aviso de cobertura en resumen, ranking y JPG. Sin filas anteriores computables, comprobar guiones y ausencia de delta; repetir tras guardar/reabrir y restaurar copia completa. Mantener el aviso de mes en curso frente al anterior completo.
- [ ] Descargar copia completa JSON y restaurarla en el generador; comparar conteos, clasificación, objetivos y ranking. Guardar HTML y reabrirlo dos veces; comprobar huella y datos. Exportar JSONL observado (2 filas de la actualización) y config; no confundirlos con la copia completa.
- [ ] Recorrer los diez idiomas en los dos HTML (ES/EN/FR/DE/PT/IT/VA/CA/EU/GL). Elegir idioma en Configuración, aplicar, revisar pestañas, botones, fechas, números, avisos, vista de actualización y mensajes de error; exportar JPG en cada idioma y verificar legibilidad, ausencia de textos cortados, semáforos y misma atribución. Las reseñas originales y diagnósticos externos desconocidos no deben traducirse. Comprobar los manuales correspondientes; no exigir una generación nueva para cada idioma.
- [ ] Probar los cinco temas genéricos (azul, amarillo, verde, naranja cálido y violeta), comprobar HTML/JPG, restauración de preferencias y que los KPIs y los colores semánticos no cambian.
- [ ] Probar aliases, ignorar/reactivar, fusión y comercial activo fuera de ranking; hacerlo después de comprobar la tabla base para no confundir cambios de configuración con fallos de histórico. Exportar/reimportar y confirmar preferencias. Rechazar una config de otra tienda y una captura inválida sin perder datos vigentes.
- [ ] Revisar consola y Network: sin peticiones externas automáticas. Registrar sólo resultado, conteos y errores saneados, nunca datos reales o credenciales.

No repetir recuperación de Apify sólo para recrear evidencia existente: aprovechar la siguiente operación útil para verificar lo pendiente, con presupuesto y consentimiento explícitos. La prueba offline no acredita red del entorno de destino, preflight POST, enlaces individuales reales ni aceptación lingüística independiente. Registrar por separado las limitaciones aceptadas para v0.2.0 (entorno específico no probado, revisión lingüística no nativa e inicio/cancelación real diferidos). La recuperación autorizada y dos enlaces individuales ya cuentan con evidencia en #10.

### Registro mínimo de resultado

| Campo | Evidencia |
| --- | --- |
| SHA / revisión / huella | |
| Chrome / Windows / fecha | |
| Generación, actualización, histórico | OK / fallo / no probado |
| Configuración, exportaciones, restauración | OK / fallo / no probado |
| ES / EN / FR / DE / PT / IT / VA / CA / EU / GL | OK / fallo / no probado por idioma |
| Consola / red offline | OK / fallo / no probado |
| Incidencias y pendientes | Sólo descripción saneada |

## CSP con hashes integrada (r47)

[PR #35](https://github.com/eXPerience83/reviews-dashboard/pull/35) activa la política de scripts por hashes SHA-256. [Chrome Windows automatizado](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47709387789) superó el recorrido ficticio y el bloqueo de un script sin hash en ambos HTML (huella `c6f2f866b8f16763`). Véase [CSP_CANDIDATE.md](CSP_CANDIDATE.md). En el candidato final comprobar arranque, consola, persistencia y ausencia de regresiones; reutilizar las pruebas posteriores de recuperación simulada y CSP/Chrome en #2/#10. Para v0.2.0 la aceptación combinada de referencia sustituye la prueba presencial específica, sin afirmar que se haya realizado. No publicar por mero CI verde.

## Evidencia incremental r51 (08/12/2026)

[Windows Chrome file:// PASS](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48040614740), Chrome 158.0.8127.89, candidato r51 integrado `3d4de684283743403ca0312487cfdab6eea3cb2e`, huella `f5e0d64634fe24bb`. Multi-tienda y multi-captura, seis idiomas, comparativas, guardado/restauración, cinco temas, KPI/ranking invariantes, 0 errores graves y 0 HTTP en checkpoints. 21 JPG de comparativas; [artefacto visual](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48040614740/artifacts/16158596305) con 23 PNG y 11 JPG de demo (ZIP SHA-256 `e956239c0c88af359bc5d9f9d4f73c609d1bee2a174c12212fb88812a084db63`). Inspección de imágenes descargadas: no se observan recortes materiales aparentes en JPG; PNG sólo muestran viewport 1424×849 y no acreditan toda la interfaz. No constituye auditoría WCAG ni revisión lingüística nativa ni aceptación en equipo de destino. Esta evidencia histórica se amplió con el recorrido integrado y capturas completas descritos a continuación; no duplicar ensayos de Apify ya documentados en #10 salvo defecto material o próxima extracción útil autorizada. La versión sigue v0.1.3 y no se autoriza publicación.

## Aceptación integrada y revisión visual r51 (08/12/2026)

[Recorrido integrado Windows Chrome file:// PASS](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48079391034), candidato `1d6caf33a0946ea0df3b84aadfbf5937562ebd20`, huella `f5e0d64634fe24bb`. Rechazo de config de otra tienda; actualización/descartado e histórico (5→6→7 computables, 9 filas conservadas); JSONL observado de 2 filas; fallback azul; objetivos, aliases, ranking, ignorar/reactivar/fusión; guardado, doble reapertura y restauración con igualdad de configuración salvo el timestamp de exportación validado. Cero errores graves y cero HTTP en seis checkpoints. [Artefacto](https://github.com/eXPerience83/reviews-dashboard/actions/runs/48079391034/artifacts/16177140304), ZIP SHA-256 `b4fecb372e4581fded6ad3d6d533f3cbf989813a000a8b25b8f328c268d1731c`: 46 PNG y 1 JPG, inspección de las 42 vistas completas (7 pestañas × 6 idiomas) y 5 adicionales; no se observan recortes materiales aparentes. Siete WebP autorizadas se renovaron desde el artefacto íntegro, sin cambio de dimensiones ni datos reales. No acredita contraste WCAG, revisión lingüística nativa, aceptación del equipo de destino ni nueva extracción de Apify. Véase #10.


## Regresión permanente — #66

El workflow **Chrome regression** ejecuta `.github/chrome-regression.mjs` con Chrome/ChromeDriver en Windows, vía `file://`, en PR a main, push a main y ejecución manual. Reutiliza el recorrido r52 con `docs/demo/` exclusivamente, obtiene la huella del build de las fuentes del checkout, compara el generador versionado y comprueba los hashes CSP de cada HTML abierto. Incluye generación, rechazo de configuración ajena, diez idiomas, cinco temas, KPI y filtros, cuatro anchos, actualización/histórico, ranking JPG, configuración, backup, guardado y reapertura/restauración. Comprueba errores graves y peticiones HTTP en checkpoints; registra fase y conteos, sin adjuntar capturas ni datos reales. Las pruebas Node de Apify simulado siguen siendo independientes. No utiliza npm adicional, cuenta, token, `.env`, ni API real.

Para reproducir en un checkout Windows con Node 26 y ChromeDriver compatible instalado, establecer `CHROMEDRIVER_EXE` con su ruta y `RUNNER_TEMP` con un directorio temporal existente; ejecutar `node .github/chrome-regression.mjs` desde la raíz. El harness comprueba la sincronización del generador y elimina los archivos temporales al terminar. No sustituye una prueba real de proveedor o del entorno de destino. El nuevo check no se añade a rulesets hasta verificar su estabilidad y obtener autorización.

Para #52: comprobar que la preferencia regional y el atributo lang se mantienen incluso si Intl recurre a es-ES para fechas y números; comprobar también guardado/reapertura y backup/restauración de los cuatro nuevos idiomas. El soporte real de Intl puede variar entre instalaciones. Las imágenes de los manuales son las de la demo r51 en español y no acreditan legibilidad visual de los nuevos idiomas.
