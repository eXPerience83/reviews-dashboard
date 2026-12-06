# CSP mediante hashes — candidato de activación r47

## Alcance y decisión

El candidato de activación integra en el build ordinario el mecanismo experimental que usa SHA-256 calculado con `node:crypto` durante el build, exclusivamente sobre las fuentes estáticas de confianza. No añade dependencias, WebCrypto en runtime, servidor, nonce persistente ni permisos de red. Nunca derivar una política de HTML importado por el usuario. Los bloques de datos JSON inertes no se autorizan como scripts. Los hashes no certifican autenticidad del archivo ni protegen frente a un atacante que pueda modificar el HTML completo y la política.

- Generador: calcular los hashes después de ensamblar las fuentes, el shell del dashboard y los metadatos finales. La huella de compilación es reproducible y distingue el candidato r47 de la distribución anterior.
- Dashboard: usar las mismas fuentes y el recorte de `StoreGenerator`; calcular los hashes antes de distribuir y embutir la política en la plantilla portátil. Al generar o guardar, conservar la plantilla y las fuentes exactamente; los datos y configuración cambian sin modificar los scripts autorizados.
- `script-src` sólo hashes, `script-src-attr 'none'`. No añadir `unsafe-eval`, comodines ni orígenes nuevos. Se mantiene el resto de la política, incluido CSS inline necesario para el diseño y JPG, data/blob de imágenes en dashboard y conexión únicamente a Apify por acción expresa. CSS merece revisión separada.
- El verificador está limitado a los scripts y atributos conocidos de las plantillas propias; no es un parser HTML general ni un sanitizador. La comprobación estática no demuestra comportamiento real del navegador.

## Construcción y pruebas

Desde el checkout de desarrollo, con Node:

```sh
npm run generator:build
npm run check:chrome-only
node --test tests/cspCandidate.test.js tests/js/apifyRecoveryUi.test.js
```

El build ordinario genera el HTML con hashes. `buildArtifacts()` permite obtener también un dashboard sintético y las fuentes de runtime para las pruebas. Las plantillas fuente mantienen la directiva previa como marcador de ensamblado. No versionar ni publicar los HTML de prueba.

## Gate de activación

1. Ejecutar pruebas estáticas de hashes exactos, reproducibilidad, scripts alterados, política ampliada y guardado con JSON hostil; comprobar que la política base y los permisos de red no cambian.
2. Abrir ambos HTML candidatos en Chrome mediante `file://`, sin extensión ni servidor y con datos exclusivamente ficticios. Verificar arranque, consola, selectores, importación de JSONL/JSON, generación, configuración, temas, ranking, JPG, backup, restauración y guardado/reapertura al menos dos veces. Verificar huella y cobertura de scripts.
3. En copia temporal y aislada, agregar un script inline inofensivo no autorizado que intente poner un atributo de prueba en el DOM. Debe bloquearse por CSP; los scripts legítimos siguen ejecutándose. No usar datos reales o credenciales. Revisar que los manejadores inline no son necesarios.
4. Revisar adquisición y recuperación Apify con mock o ejecución ya autorizada; no iniciar extracciones sólo para esta comprobación. La CSP no reemplaza validación de datos, escape de HTML, autorización de gasto ni controles de recuperación.
5. Registrar Chrome, plataforma, SHA, huella y resultados sanitizados. Antes de fusionar el PR de activación, comprobar el candidato exacto en Chrome y obtener revisión independiente. Verificar el checker de contrato y ZIP/SHA sin relajar los controles.

El PR #35 integra la política con hashes. Integración aprobada en r47; la aceptación de distribución sigue pendiente.

## Evidencia experimental anterior y propuesta de activación

La aceptación de la variante experimental de `abed7153eb9e584a57cc5cdcc00c88ec5e1429ab` verificó la huella `919776adbb367dae` y mantuvo la huella normal `d1039241cfbe855e`. La demo ficticia pasó en Chromium 159 Linux y en [Chrome 158 Windows de GitHub Actions](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47537486143). En Chromium se verificaron la recuperación simulada en ambos HTML, la configuración, exportación, guardado y restauración. Un script inline no autorizado quedó bloqueado y el dashboard siguió funcionando.

La activación se integró en el PR #35 sobre r46. El cambio de activación debe limitarse al ensamblado de scripts de confianza, las plantillas y el verificador de contrato. El verificador debe comprobar hashes exactos, rechazar manejadores inline y exigir los permisos de red actuales. Debe conservarse la compilación reproducible y regenerarse el HTML y los metadatos de ZIP y SHA para revisión, sin publicar artefactos en esta fase.

Sobre la base definitiva, repetir los controles CSP de este documento. Conservar la aceptación manual en Chrome del equipo de destino como control separado. Para revertir, revertir el cambio de ensamblado, plantillas y verificador conjuntamente y volver a generar los artefactos.

## Evidencia de integración r47 (06/12/2026)

- Candidato revisado `d62b4a6bbb6f73844651f32846f8e64364806341`, CodeRabbit aprobado sin hallazgos accionables, [CI](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47709314502) verde, ZIP y SHA verificados.
- [Chrome Windows file:// automatizado](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47709387789): PASS, árbol candidato verificado, huella `c6f2f866b8f16763`. Demo ficticia: generación, actualización/descartado, histórico, seis idiomas, cinco temas, seis JPG, exportaciones, guardado/reapertura, restauración y bloqueo de script no autorizado en ambos HTML. Sin solicitudes externas automáticas en los puntos de control offline.
- Integrado por squash `32fc56fda2d73e5b4fd7a2ab72b0951b24b6072d`; [CI postmerge](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47712059961) verde. El arnés de prueba aislado no se incorporó a main.
- Pendientes de v0.2.0: recuperación Apify simulada en navegador sobre candidato integrado, revisión visual/lingüística y aceptación manual de Chrome del equipo de destino. No se ha ejecutado una extracción de pago ni se autoriza distribución.
