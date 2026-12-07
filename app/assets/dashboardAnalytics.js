(function exposeDashboardAnalytics(root, factory) {
  const analytics = factory(
    root?.ConfigCodec,
    root?.CommercialCore,
    root?.SpanishNameCatalog,
  );
  if (typeof module === "object" && module.exports) {
    module.exports = factory(
      require("./configCodec.js"),
      require("./commercialCore.js"),
      require("./spanishNameCatalog.js"),
    );
  }
  if (root) {
    root.DashboardAnalytics = analytics;
  }
})(
  typeof globalThis === "object" ? globalThis : this,
  function createDashboardAnalytics(
    ConfigCodec,
    CommercialCore,
    SpanishNameCatalog,
  ) {
    const DEFAULT_PERIOD_ID = "last-30-days";
    const CONTEXT_TOKENS = new Set([
      "asesor",
      "asesora",
      "asesoraron",
      "asesoro",
      "atencion",
      "atendida",
      "atendidas",
      "atendido",
      "atendidos",
      "atendieron",
      "atendio",
      "ayudaron",
      "ayudo",
      "gracias",
      "preguntad",
      "preguntar",
      "recomiendo",
      "soluciono",
      "trato",
      "vendedor",
      "vendedora",
    ]);
    const SERVICE_VERB =
      /^(?:atend(?:io|ieron|ido|ida)|asesor(?:o|aron|ado|ada)|ayud(?:o|aron|ado|ada))$/u;
    const PARTICLES = new Set(
      "de del da di du des do dos das von van den der la las le les los della dello delle".split(
        " ",
      ),
    );
    const PREFIX_CONTEXTS = [
      ["attention", "atencion recibida por parte de", "atencion de"],
      [
        "service",
        "atendido por",
        "atendida por",
        "atendidos por",
        "atendidas por",
      ],
      [
        "spanishThanks",
        "gracias a",
        "preguntar por",
        "preguntad por",
        "recomiendo a",
      ],
      [
        "foreignService",
        "helped by",
        "assisted by",
        "served by",
        "accueilli par",
        "accueillie par",
        "conseille par",
        "conseillee par",
        "aide par",
        "aidee par",
        "beraten von",
        "bedient von",
        "unterstutzt von",
        "ajudado por",
        "ajudada por",
        "aconselhado por",
        "aconselhada por",
        "assistito da",
        "assistita da",
        "aiutato da",
        "aiutata da",
        "consigliato da",
        "consigliata da",
      ],
      [
        "foreignThanks",
        "thanks to",
        "merci a",
        "vielen dank an",
        "obrigado a",
        "obrigada a",
        "agradeco a",
        "grazie a",
      ],
    ];
    const DOUBT_PHRASES = [
      "resuelto",
      "resolvio",
      "hecho un gran trabajo resolviendo",
      "hecho un buen trabajo resolviendo",
    ];

    const UNKNOWN_STOP_WORDS = new Set([
      "ahora",
      "al",
      "alli",
      "anoche",
      "antes",
      "aqui",
      "aunque",
      "asi",
      "ayer",
      "con",
      "de",
      "del",
      "despues",
      "e",
      "el",
      "ella",
      "ellas",
      "ellos",
      "nosotras",
      "nosotros",
      "vosotras",
      "vosotros",
      "usted",
      "ustedes",
      "yo",
      "tu",
      "alguien",
      "nadie",
      "entonces",
      "esa",
      "ese",
      "esta",
      "este",
      "hoy",
      "en",
      "la",
      "lo",
      "los",
      "manana",
      "mis",
      "muy",
      "nada",
      "nos",
      "nunca",
      "para",
      "pero",
      "por",
      "porque",
      "que",
      "siempre",
      "sin",
      "su",
      "sus",
      "todo",
      "todos",
      "una",
      "unos",
      "y",
    ]);
    const FALLBACK_BLOCKLIST = new Set(
      [
        "hola",
        "adios",
        "gracias",
        "tambien",
        "orange",
        "jazztel",
        "vodafone",
        "movistar",
        "digi",
        "yoigo",
        "masmovil",
        "simyo",
        "lowi",
        "o2",
        "finetwork",
        "telefono",
        "fibra",
        "movil",
        "linea",
        "tienda",
        "cliente",
        "clientes",
        "comercial",
        "servicio",
        "atencion",
        "bien",
        "mal",
        "buen",
        "bueno",
        "buena",
        "buenos",
        "buenas",
        "perfecto",
        "perfecta",
        "excelente",
        "genial",
        "estupendo",
        "estupenda",
        "fantastico",
        "fantastica",
        "increible",
        "rapido",
        "rapida",
        "amable",
        "eficiente",
        "super",
        "personal",
        "equipo",
        "realmente",
        "apple",
        "google",
        "maps",
        "fenomenal",
        "maravilloso",
        "maravillosa",
        "profesional",
        "satisfactorio",
        "satisfactoria",
        "problema",
        "solucion",
        "soluciones",
        "compania",
        "operadora",
        "dios",
        "primera",
        "calidad",
        "diez",
        "lujo",
      ].map((value) => SpanishNameCatalog?.normalize(value) || value),
    );

    function requireDependencies() {
      if (!ConfigCodec || !CommercialCore || !SpanishNameCatalog) {
        throw new Error("El núcleo de analítica no está disponible");
      }
    }

    function reviewTexts(review) {
      const values = [review?.text, review?.textTranslated]
        .filter((value) => typeof value === "string" && value.trim())
        .map((value) => value.trim());
      return [...new Set(values)];
    }

    function reviewText(review) {
      return reviewTexts(review).join(" ");
    }

    function reviewDate(review) {
      return ConfigCodec.reviewDateKey(review);
    }

    function keyFromUtcDate(date) {
      return date.toISOString().slice(0, 10);
    }

    function addDays(key, amount) {
      const date = new Date(`${key}T00:00:00Z`);
      date.setUTCDate(date.getUTCDate() + amount);
      return keyFromUtcDate(date);
    }

    function monthStart(key) {
      return `${key.slice(0, 7)}-01`;
    }

    function nextMonthStart(key) {
      const date = new Date(`${monthStart(key)}T00:00:00Z`);
      date.setUTCMonth(date.getUTCMonth() + 1);
      return keyFromUtcDate(date);
    }

    function previousMonthStart(key) {
      const date = new Date(`${monthStart(key)}T00:00:00Z`);
      date.setUTCMonth(date.getUTCMonth() - 1);
      return keyFromUtcDate(date);
    }

    function monthLabel(monthKey) {
      const date = new Date(`${monthKey}-01T00:00:00Z`);
      const label = new Intl.DateTimeFormat("es-ES", {
        month: "long",
        timeZone: "UTC",
        year: "numeric",
      }).format(date);
      return label.charAt(0).toUpperCase() + label.slice(1);
    }

    function availablePeriods(reviews, today = new Date()) {
      const todayKey = ConfigCodec.madridDateKey(today);
      const currentMonth = todayKey.slice(0, 7);
      const months = [
        ...new Set(
          (reviews ?? [])
            .map(reviewDate)
            .filter(Boolean)
            .map((key) => key.slice(0, 7)),
        ),
      ].sort((left, right) => right.localeCompare(left));
      const periods = [
        { id: DEFAULT_PERIOD_ID, label: "Últimos 30 días" },
        { id: "current-month", label: "Mes en curso" },
      ];
      for (const month of months) {
        if (month !== currentMonth) {
          periods.push({ id: `month:${month}`, label: monthLabel(month) });
        }
      }
      periods.push({ id: "all", label: "Todo el rango importado" });
      return periods;
    }

    function periodRange(periodId, today = new Date()) {
      const todayKey = ConfigCodec.madridDateKey(today);
      if (periodId === DEFAULT_PERIOD_ID) {
        return {
          end: todayKey,
          id: periodId,
          label: "Últimos 30 días",
          start: addDays(todayKey, -29),
        };
      }
      if (periodId === "current-month") {
        return {
          end: todayKey,
          id: periodId,
          label: "Mes en curso",
          partial: todayKey < addDays(nextMonthStart(todayKey), -1),
          start: monthStart(todayKey),
        };
      }
      if (periodId?.startsWith("month:")) {
        const month = periodId.slice(6);
        const start = `${month}-01`;
        return {
          end: addDays(nextMonthStart(start), -1),
          id: periodId,
          label: monthLabel(month),
          start,
        };
      }
      return {
        end: null,
        id: "all",
        label: "Todo el rango importado",
        start: null,
      };
    }

    function previousRange(range) {
      if (!range.start || !range.end) {
        return null;
      }
      if (range.id === DEFAULT_PERIOD_ID) {
        return {
          end: addDays(range.start, -1),
          label: "30 días anteriores",
          start: addDays(range.start, -30),
        };
      }
      const previousStart = previousMonthStart(range.start);
      return {
        end: addDays(range.start, -1),
        label: monthLabel(previousStart.slice(0, 7)),
        start: previousStart,
      };
    }

    function reviewInRange(review, range) {
      const key = reviewDate(review);
      if (range.id === "all") {
        return true;
      }
      return Boolean(key && key >= range.start && key <= range.end);
    }

    const CATALOG_ENTRIES = (SpanishNameCatalog?.entries ?? []).flatMap(
      (entry) =>
        entry.aliases.map((alias) => ({
          entry,
          key: SpanishNameCatalog.normalize(alias),
          tokens: CommercialCore.aliasTokens(alias),
        })),
    );
    const CATALOG_ALIAS_SET = new Set(CATALOG_ENTRIES.map(({ key }) => key));
    const MAX_CANDIDATE_WORDS = Math.max(
      2,
      ...CATALOG_ENTRIES.map(({ tokens }) => tokens.length),
    );

    const INTERNATIONAL_BY_NAME = new Map(
      (SpanishNameCatalog?.internationalEntries ?? []).map((entry) => [
        entry.id,
        entry,
      ]),
    );
    const INTERNATIONAL_NAMES = new Set(
      SpanishNameCatalog?.internationalNames ?? [],
    );

    // Existing legitimate given-name compound outside the INE selection.
    // Do not expand this list from review text or inferred surnames.
    const LOCAL_GIVEN_COMPOUNDS = new Set(["ana maria"]);

    const AMBIGUOUS_CATALOG_NAMES = new Set([
      "angel",
      "clara",
      "dolores",
      "jesus",
      "julio",
      "marcos",
      "mar",
      "mercedes",
      "paloma",
      "rosa",
      "salvador",
      "victoria",
    ]);

    function isFallbackBlocked(value) {
      return FALLBACK_BLOCKLIST.has(SpanishNameCatalog.normalize(value));
    }

    const PREFIX_INDEX = CommercialCore?.indexAliases(
      PREFIX_CONTEXTS.flatMap(([kind, ...phrases]) =>
        phrases.map((phrase) => ({
          kind,
          plural:
            kind === "service" ? /^atendid[oa]s /u.test(phrase) : undefined,
          tokens: phrase.split(" "),
        })),
      ),
    );
    const CATALOG_INDEX = CommercialCore?.indexAliases(CATALOG_ENTRIES);
    const DOUBT_WORDS = DOUBT_PHRASES.map((phrase) => phrase.split(" "));

    function spaced(tokens, at) {
      return (
        !!tokens[at] &&
        /^\s+$/u.test(tokens[at].gap) &&
        tokens[at].sentence === tokens[at - 1]?.sentence
      );
    }

    function phraseAt(tokens, start, words) {
      return words.every(
        (word, offset) =>
          tokens[start + offset]?.key === word &&
          (!offset || spaced(tokens, start + offset)),
      );
    }

    function serviceAt(tokens, start, subject = false) {
      if (!/^(?:me|nos)$/u.test(tokens[start]?.key ?? "")) return null;
      let verb = start + 1;
      if (!spaced(tokens, verb)) return null;
      const auxiliary = tokens[verb].key;
      if (auxiliary === "ha" || auxiliary === "han") verb += 1;
      if (!spaced(tokens, verb)) return null;
      if (SERVICE_VERB.test(tokens[verb].key)) {
        return {
          end: verb + 1,
          plural: auxiliary === "han" || /ron$/u.test(tokens[verb].key),
        };
      }
      if (!subject) return null;
      for (const words of DOUBT_WORDS) {
        const end = verb + words.length;
        if (
          phraseAt(tokens, verb, words) &&
          (phraseAt(tokens, end, ["mis", "dudas"]) ||
            phraseAt(tokens, end, ["nuestras", "dudas"])) &&
          spaced(tokens, end)
        ) {
          return { end: end + 2, plural: auxiliary === "han" };
        }
      }
      return null;
    }

    function titleName(token) {
      return (
        !!token && /^\p{Lu}/u.test(token.surface) && /^[a-z]+$/u.test(token.key)
      );
    }

    function plausible(token) {
      return (
        !UNKNOWN_STOP_WORDS.has(token.key) &&
        !FALLBACK_BLOCKLIST.has(token.key) &&
        (token.key === "clemente" || !token.key.endsWith("mente"))
      );
    }

    function nameAt(tokens, start, foreign) {
      const first = tokens[start];
      if (!first || (!foreign && !plausible(first))) return null;
      const lower = !titleName(first);
      const compound = CATALOG_INDEX.get(first.key)?.find(
        ({ tokens: words }) =>
          words.length > 1 && phraseAt(tokens, start, words),
      );
      if (
        lower &&
        (foreign || (!compound && !CATALOG_ALIAS_SET.has(first.key)))
      )
        return null;
      let end = start + (compound?.tokens.length ?? 1);
      let personEnd = 0;
      while (spaced(tokens, end) || /^['’-]$/u.test(tokens[end]?.gap ?? "")) {
        const next = tokens[end];
        if (titleName(next) && (foreign || plausible(next))) {
          end += 1;
          continue;
        }
        let after = end;
        while (spaced(tokens, after) && PARTICLES.has(tokens[after].key))
          after += 1;
        if (
          after === end ||
          !spaced(tokens, after) ||
          !titleName(tokens[after])
        )
          break;
        // A known brand or department qualifier does not become part of the name.
        if (
          !foreign &&
          ["de", "del"].includes(next.key) &&
          (tokens[after].key === "apple" ||
            (tokens[after].key === "grupo" &&
              titleName(tokens[after + 1]) &&
              spaced(tokens, after + 1)))
        ) {
          personEnd ||= end;
        }
        end = after + 1;
      }
      const to = personEnd || end;
      return {
        end,
        key: tokens
          .slice(start, to)
          .map(({ key }) => key)
          .join(" "),
        lower,
        start,
        to,
      };
    }

    function readList(tokens, first, foreign) {
      const parts = [];
      let at = first;
      let commas = false;
      let coordinated = false;
      while (at < tokens.length) {
        const part = nameAt(tokens, at, foreign);
        if (!part) break;
        parts.push({ ...part, comma: commas });
        at = part.end;
        const next = tokens[at];
        if (!next || next.sentence !== tokens[at - 1].sentence || foreign)
          break;
        commas = /^\s*,\s*$/u.test(next.gap);
        if (
          (commas || spaced(tokens, at)) &&
          (next.key === "y" || next.key === "e") &&
          spaced(tokens, at + 1) &&
          nameAt(tokens, at + 1, false)
        ) {
          at += 1;
          coordinated = true;
        } else if (!commas) {
          break;
        }
      }
      return { coordinated, parts };
    }

    function contextFor(text, index) {
      const tokens = CommercialCore.tokenize(text);
      const explicit = new Map();
      const shadowed = new Uint8Array(tokens.length);
      const compoundTerms = new Set();
      const ignoredTerms = new Set();
      const catalogMatches = [];
      const catalogCompounds = new Map();
      let catalogEnd = 0;
      for (const match of CommercialCore.aliasMatches(tokens, CATALOG_INDEX)) {
        if (match.start < catalogEnd) continue;
        catalogEnd = match.end;
        catalogMatches.push(match);
        if (match.end - match.start > 1) {
          for (let at = match.start; at < match.end; at += 1)
            catalogCompounds.set(at, match);
        }
      }

      function shadow(start, end, crossVersion = false, ignored = false) {
        shadowed.fill(1, start, end);
        if (!crossVersion) return;
        for (let at = start; at < end; at += 1) {
          let key = "";
          for (
            let to = at;
            to < Math.min(end, at + MAX_CANDIDATE_WORDS);
            to += 1
          ) {
            key = key ? `${key} ${tokens[to].key}` : tokens[to].key;
            if (at !== start || to + 1 !== end) {
              compoundTerms.add(key);
              if (ignored) ignoredTerms.add(key);
            }
          }
        }
      }

      for (const match of CommercialCore.aliasMatches(tokens, index.aliases)) {
        shadow(match.start, match.end, match.tokens.length > 1, match.blocked);
      }

      function record(list, kind, plural, subject = false) {
        const foreign = kind.startsWith("foreign");
        const end = list.parts.at(-1)?.end;
        const boundary =
          !tokens[end] || tokens[end].sentence !== tokens[end - 1].sentence;
        const qualified =
          plural && list.coordinated && phraseAt(tokens, end, ["muy", "bien"]);
        for (const [position, part] of list.parts.entries()) {
          if (
            !subject &&
            !plural &&
            position > 0 &&
            (((plural === false || part.comma) && !boundary) ||
              (part.comma && !list.coordinated))
          )
            break;
          if (part.lower && !subject && !boundary && !qualified) continue;
          const overlaps = shadowed.subarray(part.start, part.to).includes(1);
          if (part.to < part.end) shadow(part.to, part.end);
          if (part.to - part.start > 1 && !CATALOG_ALIAS_SET.has(part.key)) {
            shadow(part.start, part.to, true);
            if (!LOCAL_GIVEN_COMPOUNDS.has(part.key)) continue;
          }
          if (overlaps) continue;
          explicit.set(part.start, {
            ...part,
            foreign,
            service:
              kind === "service" ||
              kind === "attention" ||
              kind === "foreignService",
          });
        }
      }

      for (const { start, end, kind, plural } of CommercialCore.aliasMatches(
        tokens,
        PREFIX_INDEX,
      )) {
        if (
          spaced(tokens, end) &&
          tokens
            .slice(start + 1, end)
            .every((_, offset) => spaced(tokens, start + 1 + offset))
        ) {
          record(
            readList(tokens, end, kind.startsWith("foreign")),
            kind,
            plural,
          );
        }
      }

      // Each subject list is read once. Service markers use bounded lookahead.
      let subjectEnd = 0;
      for (let at = 0; at < tokens.length; at += 1) {
        const service = serviceAt(tokens, at);
        if (service && spaced(tokens, service.end)) {
          const start =
            phraseAt(tokens, service.end, ["muy", "bien"]) &&
            spaced(tokens, service.end + 2)
              ? service.end + 2
              : service.end;
          record(readList(tokens, start, false), "service", service.plural);
        }
        if (at < subjectEnd) continue;
        const list = readList(tokens, at, false);
        if (list.parts.length === 0) continue;
        subjectEnd = list.parts.at(-1).end;
        const suffix = serviceAt(tokens, subjectEnd, true);
        if (!suffix || !spaced(tokens, subjectEnd)) continue;
        // A prepositional phrase before the subject is not a service name.
        if (spaced(tokens, at) && PARTICLES.has(tokens[at - 1].key))
          list.parts.shift();
        if (!suffix.plural) {
          const lastComma = list.parts.findLastIndex(({ comma }) => comma);
          if (lastComma > 0) list.parts = list.parts.slice(lastComma);
        }
        record(list, "service", suffix.plural, true);
      }
      return {
        catalogMatches,
        catalogCompounds,
        compoundTerms,
        explicit,
        ignoredTerms,
        shadowed,
        tokens,
      };
    }

    function hasNearbyContext(tokens, start, end) {
      for (
        let at = Math.max(0, start - 5);
        at < Math.min(tokens.length, end + 5);
        at += 1
      ) {
        if (
          tokens[at].sentence === tokens[start].sentence &&
          CONTEXT_TOKENS.has(tokens[at].key)
        )
          return true;
      }
      return false;
    }

    function existingIdentitySet(config) {
      const identities = new Set();
      for (const person of config.salespeople) {
        for (const value of [
          person.id,
          person.name,
          ...(person.aliases ?? []),
        ]) {
          const normalized = SpanishNameCatalog.normalize(value);
          if (normalized) {
            identities.add(normalized);
          }
        }
      }
      return identities;
    }

    function uniqueId(base, usedIds) {
      if (!usedIds.has(base)) {
        return base;
      }
      let suffix = 2;
      while (usedIds.has(`${base}-${suffix}`)) {
        suffix += 1;
      }
      return `${base}-${suffix}`;
    }

    function enrichConfigWithFallback(reviews, inputConfig) {
      requireDependencies();
      const config = ConfigCodec.parseConfig(inputConfig);
      const existing = existingIdentitySet(config);
      const index = CommercialCore.buildCommercialIndex(config);
      const usedIds = new Set(config.salespeople.map((person) => person.id));
      const evidence = new Map();
      const unknown = new Map();

      function recordEvidence(entry, reviewId, contextual) {
        if (!evidence.has(entry.id)) {
          evidence.set(entry.id, {
            contextual: new Set(),
            entry,
            reviews: new Set(),
          });
        }
        const item = evidence.get(entry.id);
        item.reviews.add(reviewId);
        if (contextual) item.contextual.add(reviewId);
      }

      for (const [ordinal, review] of (reviews ?? []).entries()) {
        const evidenceId = review.reviewId || `review-${ordinal}`;
        const contexts = reviewTexts(review).map((text) =>
          contextFor(text, index),
        );
        for (const [version, context] of contexts.entries()) {
          const { explicit, shadowed, tokens } = context;
          const other = contexts[1 - version];
          // A configured ignored compound also vetoes discovery through
          // another version unless its own version contains a free alias.
          const blocked = (key, aliases = [key]) => {
            if (!other) return false;
            if (aliases.some((alias) => other.ignoredTerms.has(alias))) {
              const candidates = CommercialCore.indexAliases(
                aliases.map((alias) => ({
                  tokens: CommercialCore.aliasTokens(alias),
                })),
              );
              for (const match of CommercialCore.aliasMatches(
                other.tokens,
                candidates,
              )) {
                const compound = other.catalogCompounds.get(match.start);
                if (
                  compound &&
                  match.end <= compound.end &&
                  (match.start > compound.start || match.end < compound.end)
                )
                  continue;
                if (
                  !other.shadowed.subarray(match.start, match.end).includes(1)
                )
                  return false;
              }
              return true;
            }
            return (
              other.compoundTerms.has(key) && !context.compoundTerms.has(key)
            );
          };
          for (const { end, entry, key, start } of context.catalogMatches) {
            const nominative = explicit.get(start)?.key === key;
            if (
              shadowed.subarray(start, end).includes(1) ||
              blocked(key, entry.aliases) ||
              (AMBIGUOUS_CATALOG_NAMES.has(key) && !nominative)
            )
              continue;
            recordEvidence(
              entry,
              evidenceId,
              nominative || hasNearbyContext(tokens, start, end),
            );
          }

          for (const {
            key,
            start,
            to,
            foreign,
            service,
          } of explicit.values()) {
            if (blocked(key)) continue;
            const international = INTERNATIONAL_BY_NAME.get(key);
            if (international && service) {
              recordEvidence(international, evidenceId, true);
            } else if (
              !foreign &&
              key.length >= 2 &&
              !CATALOG_ALIAS_SET.has(key) &&
              !INTERNATIONAL_NAMES.has(key) &&
              !unknown.has(key)
            ) {
              let name = tokens[start].surface;
              for (let at = start + 1; at < to; at += 1) {
                name += tokens[at].gap + tokens[at].surface;
              }
              unknown.set(key, name);
            }
          }
        }
      }

      const additions = [];
      const orderedEvidence = [...evidence.values()].sort((left, right) =>
        left.entry.id.localeCompare(right.entry.id),
      );
      for (const item of orderedEvidence) {
        if (item.entry.aliases.some(isFallbackBlocked)) {
          continue;
        }
        const known = item.entry.aliases.some((alias) =>
          existing.has(SpanishNameCatalog.normalize(alias)),
        );
        if (known || (item.contextual.size === 0 && item.reviews.size < 2)) {
          continue;
        }
        const id = uniqueId(item.entry.id, usedIds);
        usedIds.add(id);
        for (const alias of item.entry.aliases) {
          existing.add(SpanishNameCatalog.normalize(alias));
        }
        additions.push({
          aliases: [...item.entry.aliases],
          id,
          name: item.entry.name,
          show_in_ranking: true,
          status: "active",
        });
      }

      for (const [normalized, name] of [...unknown.entries()].sort()) {
        if (existing.has(normalized) || isFallbackBlocked(normalized)) {
          continue;
        }
        const baseId = SpanishNameCatalog.idFromName(normalized);
        const id = uniqueId(baseId, usedIds);
        usedIds.add(id);
        existing.add(normalized);
        additions.push({
          aliases: [name],
          id,
          name,
          show_in_ranking: true,
          status: "active",
        });
      }

      const normalized = ConfigCodec.parseConfig({
        ...config,
        salespeople: [...config.salespeople, ...additions],
      });
      return {
        added_ids: additions.map((person) => person.id),
        config: normalized,
      };
    }

    function round(value, digits = 2) {
      if (!Number.isFinite(value)) {
        return null;
      }
      const factor = 10 ** digits;
      return Math.round(value * factor) / factor;
    }

    function goalBand(percentage) {
      if (!Number.isFinite(percentage) || percentage < 50) {
        return "danger";
      }
      if (percentage < 80) {
        return "warn";
      }
      if (percentage < 100) {
        return "near";
      }
      return percentage >= 120 ? "excellent" : "good";
    }

    function goalStatusLabel(percentage) {
      const band = goalBand(percentage);
      const labels = {
        danger: "Crítico",
        warn: "Riesgo",
        near: "Cerca",
        good: "Cumplido",
        excellent: "Excelente",
      };
      return labels[band] ?? "";
    }

    function exclusionDetails(review) {
      if (review?.audit_status === "possible_disappeared") {
        return {
          classification: "possible_disappeared",
          reason:
            review.audit_message ||
            "Posible reseña ausente: Aparecía en una captura anterior y no aparece en la captura más reciente comparable. Revisa manualmente.",
        };
      }
      if (review?.audit_status === "needs_review") {
        return {
          classification: "needs_review",
          reason:
            review.audit_message ||
            "A revisar: aparecía en una captura anterior, pero no se puede confirmar si ha desaparecido porque la captura nueva podría no ser comparable o completa.",
        };
      }
      if (review?.excluded_from_kpis || review?.is_edited) {
        return {
          classification: "excluded",
          reason:
            review.exclusion_reason ||
            (review.is_edited ? "editada" : "excluida"),
        };
      }
      return null;
    }

    function summarize(reviews, config) {
      const index = CommercialCore.buildCommercialIndex(config);
      const eligible = CommercialCore.getRankingEligibleSalespeople(config);
      const eligibleIds = new Set(eligible.map((person) => person.id));
      const ranking = new Map(
        eligible.map((person) => [
          person.id,
          {
            average_stars: null,
            count: 0,
            goal: CommercialCore.resolveSalespersonGoal(person, config.goals),
            id: person.id,
            low_star_count: 0,
            name: person.name,
            stars_total: 0,
          },
        ]),
      );
      const classified = [];
      let starsTotal = 0;
      let lowStarCount = 0;
      let computableCount = 0;
      let editedCount = 0;
      let excludedCount = 0;
      let possibleDisappearedCount = 0;
      let needsReviewCount = 0;

      for (const review of reviews) {
        let exclusion = exclusionDetails(review);
        if (
          !exclusion &&
          (!Number.isInteger(review.stars) ||
            review.stars < 1 ||
            review.stars > 5)
        ) {
          exclusion = {
            classification: "excluded",
            reason: "estrellas inválidas",
          };
        }
        const detectedIds = CommercialCore.detectReviewCommercials(
          reviewTexts(review),
          index,
        );
        const eligibleDetected = detectedIds.filter((id) =>
          eligibleIds.has(id),
        );
        let classification = "unidentified";
        if (exclusion) {
          classification = exclusion.classification;
        } else if (eligibleDetected.length > 1) {
          classification = "multiple";
        } else if (eligibleDetected.length === 1) {
          classification = "identified";
        } else if (detectedIds.length > 0) {
          classification = "outside_ranking";
        }
        const computable = !exclusion;
        if (computable && classification === "identified") {
          const row = ranking.get(eligibleDetected[0]);
          row.count += 1;
          row.stars_total += review.stars;
          if (review.stars <= 3) {
            row.low_star_count += 1;
          }
        }
        if (computable) {
          computableCount += 1;
          starsTotal += review.stars;
          if (review.stars <= 3) {
            lowStarCount += 1;
          }
        } else {
          excludedCount += 1;
          editedCount += review.is_edited ? 1 : 0;
          possibleDisappearedCount +=
            classification === "possible_disappeared" ? 1 : 0;
          needsReviewCount += classification === "needs_review" ? 1 : 0;
        }
        classified.push({
          ...review,
          classification,
          computable,
          date: reviewDate(review),
          detected_ids: detectedIds,
          exclusion_reason: exclusion?.reason || review.exclusion_reason,
        });
      }

      const rankingRows = [...ranking.values()]
        .map((row) => ({
          ...row,
          average_stars: row.count ? round(row.stars_total / row.count) : null,
          goal_percentage:
            row.goal === 0
              ? row.count > 0
                ? 100
                : 0
              : round((row.count / row.goal) * 100, 1),
        }))
        .sort(
          (left, right) =>
            right.count - left.count ||
            (right.average_stars ?? 0) - (left.average_stars ?? 0) ||
            left.name.localeCompare(right.name, "es"),
        );
      return {
        average_stars: computableCount
          ? round(starsTotal / computableCount)
          : null,
        classified_reviews: classified,
        edited_count: editedCount,
        excluded_count: excludedCount,
        low_star_count: lowStarCount,
        needs_review_count: needsReviewCount,
        possible_disappeared_count: possibleDisappearedCount,
        ranking: rankingRows,
        total: computableCount,
      };
    }

    function recommendedCoverage(reviews, today = new Date()) {
      const dates = reviews.map(reviewDate).filter(Boolean).sort();
      const todayKey = ConfigCodec.madridDateKey(today);
      const recommendedStart = previousMonthStart(previousMonthStart(todayKey));
      const currentMonthStart = monthStart(todayKey);
      const covered = Boolean(
        dates.length &&
          dates[0] <= recommendedStart &&
          dates.at(-1) >= currentMonthStart,
      );
      return {
        covered,
        data_end: dates.at(-1) || null,
        data_start: dates[0] || null,
        recommended_start: recommendedStart,
      };
    }

    function analyze({
      config,
      coverageUnverified = false,
      periodId = DEFAULT_PERIOD_ID,
      reviews,
      today = new Date(),
    }) {
      requireDependencies();
      const normalizedConfig = ConfigCodec.parseConfig(config);
      const range = periodRange(periodId, today);
      const selectedReviews = (reviews ?? []).filter((review) =>
        reviewInRange(review, range),
      );
      const current = summarize(selectedReviews, normalizedConfig);
      const previous = previousRange(range);
      const previousReviews = previous
        ? (reviews ?? []).filter((review) => {
            const key = reviewDate(review);
            return Boolean(key && key >= previous.start && key <= previous.end);
          })
        : [];
      const observedPrevious = previous
        ? summarize(previousReviews, normalizedConfig)
        : null;
      // Coverage and availability are independent. An empty eligible sample
      // does not establish zero reviews in the previous period.
      const previousSummary = observedPrevious?.total ? observedPrevious : null;
      const storeGoal =
        range.id === "all"
          ? null
          : CommercialCore.resolveStoreGoal(normalizedConfig.goals);
      const previousById = new Map(
        (previousSummary?.ranking ?? []).map((row) => [row.id, row]),
      );
      const ranking = current.ranking.map((row) => {
        const previousRow = previousById.get(row.id);
        const previousCount = previousRow?.count ?? 0;
        return {
          ...row,
          count_delta: previousSummary ? row.count - previousCount : null,
          previous_average_stars: previousRow?.average_stars ?? null,
          previous_count: previousSummary ? previousCount : null,
        };
      });
      return {
        ...current,
        coverage: {
          ...recommendedCoverage(reviews ?? [], today),
          ...(coverageUnverified ? { covered: false, unverified: true } : {}),
        },
        invalid_date_count: (reviews ?? []).filter(
          (review) => !reviewDate(review),
        ).length,
        period: range,
        previous:
          previous && previousSummary
            ? {
                available: previousSummary.total > 0,
                average_stars: previousSummary.average_stars,
                average_stars_delta:
                  current.average_stars === null ||
                  previousSummary.average_stars === null
                    ? null
                    : round(
                        current.average_stars - previousSummary.average_stars,
                      ),
                label: previous.label,
                total: previousSummary.total,
                total_delta: current.total - previousSummary.total,
              }
            : null,
        ranking,
        store_goal: storeGoal,
        store_goal_percentage:
          storeGoal === null
            ? null
            : storeGoal === 0
              ? current.total > 0
                ? 100
                : 0
              : round((current.total / storeGoal) * 100, 1),
      };
    }

    return Object.freeze({
      DEFAULT_PERIOD_ID,
      analyze,
      availablePeriods,
      enrichConfigWithFallback,
      goalBand,
      goalStatusLabel,
      isFallbackBlocked,
      periodRange,
      reviewDate,
      reviewText,
    });
  },
);
