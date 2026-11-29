# Estudio CSP mediante hashes — candidato experimental

## Alcance y decisión

La distribución habitual conserva su CSP vigente. El candidato experimental usa SHA-256 calculado con `node:crypto` durante el build, exclusivamente sobre las fuentes estáticas de confianza. No añade dependencias, WebCrypto en runtime, servidor, nonce persistente ni permisos de red. Nunca derivar una política de HTML importado por el usuario. Los bloques de datos JSON inertes no se autorizan como scripts. Los hashes no certifican autenticidad del archivo ni protegen frente a un atacante que pueda modificar el HTML completo y la política.

- Generador: calcular los hashes después de ensamblar las fuentes, el shell del dashboard y los metadatos finales. El candidato tiene huella propia reproducible, diferenciada de la distribución habitual.
- Dashboard: usar las mismas fuentes y el recorte de `StoreGenerator`; calcular los hashes antes de distribuir y embutir la política en la plantilla portátil. Al generar o guardar, conservar la plantilla y las fuentes exactamente; los datos y configuración cambian sin modificar los scripts autorizados.
- `script-src` sólo hashes, `script-src-attr 'none'`. No añadir `unsafe-eval`, comodines ni orígenes nuevos. Se mantiene el resto de la política, incluido CSS inline necesario para el diseño y JPG, data/blob de imágenes en dashboard y conexión únicamente a Apify por acción expresa. CSS merece revisión separada.
- El verificador está limitado a los scripts y atributos conocidos de las plantillas propias; no es un parser HTML general ni un sanitizador. La comprobación estática no demuestra comportamiento real del navegador.

## Construcción y pruebas

Desde el checkout de desarrollo, con Node y sin cambiar el generador habitual:

```sh
node scripts/build_csp_candidate.mjs /tmp/reviews-csp-candidate
node --test tests/cspCandidate.test.js tests/js/apifyRecoveryUi.test.js
```

El directorio de destino debe ser nuevo. Contiene un generador experimental y un dashboard con datos ficticios; no versionar ni publicar los HTML experimentales. El generador normal, su ZIP y su huella quedan intactos.

## Gate de activación

1. Ejecutar pruebas estáticas de hashes exactos, reproducibilidad, scripts alterados, política ampliada y guardado con JSON hostil; comprobar que la política base y los permisos de red no cambian.
2. Abrir ambos HTML candidatos en Chrome mediante `file://`, sin extensión ni servidor y con datos exclusivamente ficticios. Verificar arranque, consola, selectores, importación de JSONL/JSON, generación, configuración, temas, ranking, JPG, backup, restauración y guardado/reapertura al menos dos veces. Verificar huella y cobertura de scripts.
3. En copia temporal y aislada, agregar un script inline inofensivo no autorizado que intente poner un atributo de prueba en el DOM. Debe bloquearse por CSP; los scripts legítimos siguen ejecutándose. No usar datos reales o credenciales. Revisar que los manejadores inline no son necesarios.
4. Revisar adquisición y recuperación Apify con mock o ejecución ya autorizada; no iniciar extracciones sólo para esta comprobación. La CSP no reemplaza validación de datos, escape de HTML, autorización de gasto ni controles de recuperación.
5. Registrar Chrome, plataforma, SHA, huella y resultados sanitizados. Sólo tras éxito y revisión independiente sustituir la política normal en un PR separado, adaptar el checker del contrato a la política exacta de hashes y regenerar ZIP/SHA. No relajar el checker vigente para permitir el candidato experimental.

Mantener la política actual hasta completar la evidencia y revisión independiente.