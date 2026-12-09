# Licencias y distribución — revisión para v0.2.0

## Decisión propuesta (07/12/2026)

Base revisada: `0ba1a11d508fbcaaf97d56ba404bd9a724c7792c`, r47 (HTML blob `ef697eaa3123c5d97ca769b27ec99492ac0163f9`, huella `c6f2f866b8f16763`). En esa base, el software propio se ofrecía bajo PolyForm Small Business 1.0.0. El PR #39 integró **PolyForm Noncommercial 1.0.0** (r48) en `f01ea5ed09f16d900335c2a1d088c1a486a4b8fb`, sin cambio de versión de producto ni publicación.

- Texto oficial: https://polyformproject.org/licenses/noncommercial/1.0.0 y [fuente Markdown oficial, tag 1.0.0](https://github.com/polyformproject/polyform-licenses/blob/1.0.0/PolyForm-Noncommercial-1.0.0.md). Identificador [SPDX](https://spdx.org/licenses/PolyForm-Noncommercial-1.0.0.html): `PolyForm-Noncommercial-1.0.0`.
- El nuevo régimen permite estudio, uso, cambios y redistribución para fines permitidos por el texto, incluida la excepción expresa para las organizaciones enumeradas. No es una licencia de código abierto aprobada por OSI. No exige cobrar por licencias adicionales; no autoriza en general explotación comercial, incluida la utilización interna ordinaria en beneficio de una empresa comercial. Prevalece LICENSE.md, no esta explicación.
- El titular de derechos puede otorgar permisos comerciales independientes (gratuitos o remunerados), sin sublicenciar derechos de terceros. Un repositorio privado separado es una posibilidad operativa, no una licencia por sí mismo. No se crea ni se concede acceso a ningún repositorio empresarial en esta fase.
- La licencia Small Business [anterior](https://polyformproject.org/licenses/small-business/1.0.0) permitía uso en beneficio de empresas que cumplen ambos umbrales de plantilla y facturación (grupo incluido). El cambio se aplica a la nueva distribución: no revoca retroactivamente permisos válidos de versiones anteriores ni reescribe historial, forks, tags o copias. Un HTML ya descargado conserva los términos con los que se entregó. La licencia tampoco impide desarrollos independientes que no infrinjan derechos.
- GitHub permite visualizar y crear forks de repositorios públicos conforme a sus [condiciones](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service); no confundirlo con autorización general de comercialización externa.

## Titularidad y alcance

En los 28 commits accesibles de main se observaron como autores la cuenta mantenedora y Renovate; hay trailers de coautoría de herramientas automatizadas (Codex y Renovate). Esto es evidencia de historial, no prueba de titularidad exclusiva ni auditoría de aportaciones en todas las ramas o del código legado. El repositorio legado conserva Small Business; no se modifica en este PR. Antes de fusionar el cambio de licencia, el titular debe confirmar que puede relicenciar todo el software propio y que no existe cesión, aportación de tercero ni obligación contractual incompatible. Cuando sea pertinente, revisar las reglas sobre software creado en ejecución de funciones laborales o instrucciones empresariales ([art. 97.4, RDL 1/1996](https://www.boe.es/buscar/act.php?id=BOE-A-1996-8930)). No registrar contratos ni datos laborales en Git.

Para nuevas contribuciones de terceros que se quieran incluir en futuras licencias comerciales, verificar la autorización de los titulares; la licencia entrante por defecto de un PR no garantiza facultad de relicenciarlo. No introducir un CLA ni un sistema de gestión contractual sin necesidad concreta.

## Qué se entrega

| Elemento | Evidencia y disposición |
| --- | --- |
| Código propio JS/CSS/HTML | `app/assets/`, dos plantillas, scripts de build. Generador ensamblado con cuatro scripts estáticos; dashboard embebido en plantilla portable. No se encontraron etiquetas de carga de scripts, fuentes, estilos o imágenes externos en el generador revisado; checker Chrome-only y CSP restringen recursos. No hay dependencia npm de runtime declarada. |
| ZIP de producto | Un único `generar_dashboard.html`; SHA-256 separado, fuente propia disponible en Git. No empaqueta Node, npm, Chromium, herramientas de CI, Playwright, MCP ni SBOM de desarrollo. Capturas ficticias son documentación separada. |
| INE | 113 nombres seleccionados/normalizados de edición 01/01/2025, publicada 23/04/2026. CC BY 4.0, [aviso legal](https://www.ine.es/aviso_legal/), [licencia](https://creativecommons.org/licenses/by/4.0/). Descarga independiente y huella verificadas previamente en #11. |
| Berlín | 60 nombres seleccionados, 41 nuevos habilitados; [README fijado](https://github.com/berlin/haeufige-vornamen-berlin/blob/34ce79c5eccb7bc1f24087a7a3edb1a100bf39e4/README.md) releído, confirma CC BY 3.0 DE para datos y atribución BerlinOnline/LABO. MIT para código del repositorio de origen, no se distribuye su herramienta de procesamiento. |
| Reseñas/config de usuario | Se mantienen locales, no forman parte del artefacto publicado. No se licencian bajo PolyForm por importarlas. Uso, privacidad, autorización y derechos de datos se evalúan separadamente. |
| Apify y Google | Servicio opcional externo por cuenta/token/consentimiento propios; no se redistribuye su software, no se concede derecho de extracción ni tratamiento. No hay dependencia de pago obligatoria en el flujo manual. Revisar términos y coste real en #10. |

Sólo las selecciones de datos de INE (CC BY 4.0) y Berlín (CC BY 3.0 DE) incorporadas al producto conservan esos permisos de reutilización, incluso comercial, sin restricciones PolyForm añadidas. Las demás fuentes evaluadas en [NAME_CATALOG_SOURCES.md](NAME_CATALOG_SOURCES.md) no se distribuyen en este candidato y tienen condiciones propias (por ejemplo, Licence Ouverte, OGL o restricciones del IRN); no se les atribuyen los permisos de las selecciones INE/Berlín. Mantener fuente, atribución, edición, indicación de modificación y enlace a licencia en ambos HTML. Los complementos lingüísticos propios se documentan aparte. No inferir identidad de personas, ni atribuir al INE datos que no procedan de él.

## Dependencias de desarrollo

Lockfile v3, 24 entradas no raíz, todas `dev: true`; `@biomejs/biome` 2.6.10 y `html-validate` 11.25.0 son las dos dependencias directas, con licencias declaradas MIT OR Apache-2.0, MIT, Apache-2.0, BSD-3-Clause e ISC en el árbol. `scripts/check_dependency_licenses.mjs` falla ante dependencias runtime o licencias no admitidas. No se ha identificado una obligación concreta de distribuir código fuente de Node/Chromium, paquetes Linux ni herramientas de desarrollo junto con este HTML: no se incluyen en el ZIP. No aplicar el esquema OCI de Remote Dev a este producto. Las declaraciones de npm y esta revisión de ensamblado no certifican la ausencia de fragmentos copiados de terceros.

Aplicar el criterio uso/distribución del [borrador de política compartida eXPerience-DEV #14](https://github.com/eXPerience83/eXPerience-DEV/pull/14), aún no fusionado en la consulta. Mantener notices originales cuando realmente se incorporen terceros, sin inventar obligaciones de redistribución ni nuevas herramientas. No se modifica Shift Manager ni la política compartida en este PR.

## Implementación y controles de aceptación

- Cambio preparado: LICENSE por el Markdown oficial íntegro, package/lock SPDX y avisos actuales de ambos HTML. Mantener notas históricas inequívocas y URL/atribuciones CC separadas.
- Sin cambios en lógica, datos, dependencias, límites ni reglas comerciales; actualizar revisión y cambios localizados en seis idiomas, regenerar HTML y sus hashes CSP por el build oficial. Adaptar expectativas de tests de licencia sin reducir cobertura.
- Alinear README, AGENTS, documentación de desarrollo/catálogos, changelog, roadmap y configuración de revisión; no sustituir capturas r47 históricas como si fueran r48, identificar el candidato mostrado y regenerar las afectadas para distribución.
- Node 26, Biome, js:check, ZIP/SHA y revisión independiente exact-head; comprobar pie de generador/dashboard, derechos de datos y preservación de avisos. Revalidar aceptación Chrome en el candidato integrado según #10/#12.
- No fusionar mientras falte cualquiera de estos requisitos: confirmación de la facultad de relicenciar todo el software propio, decisión expresa del titular de adoptar PolyForm Noncommercial 1.0.0 y validación técnica del cambio. El titular comunica su decisión y el mantenedor la registra explícitamente en el PR #39 (o el titular comenta directamente allí), sin publicar contratos ni datos laborales. No confundir la confirmación de derechos con la decisión de adoptar la licencia. No autorizar distribución ni conceder permiso comercial por este documento.

Revisión técnica/documental, no dictamen jurídico. Antes de firmar una licencia comercial o entregar una edición empresarial, revisar alcance, entidad jurídica beneficiaria, duración, uso interno y redistribución, soporte, responsabilidad y datos con asesoramiento apropiado.

## Resolución de #39 (07/12/2026)

- Declaración de titularidad y decisión de adopción registradas en [#39](https://github.com/eXPerience83/reviews-dashboard/pull/39#issuecomment-7474150331). No constituye certificación jurídica independiente.
- Texto oficial íntegro, 24 entradas dev-only, atribuciones independientes, compilación CSP y ZIP/SHA validados en [preflight](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47716749049). CodeRabbit aprobó el candidato final y se resolvieron ambos hilos.
- r48, huella `65d82b36e872a8c3`; [CI postmerge](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47766056820) y [seguridad](https://github.com/eXPerience83/reviews-dashboard/actions/runs/47766056806) correctos. Aceptación integrada, capturas afectadas y publicación siguen en #10/#12. No se conceden permisos empresariales.
