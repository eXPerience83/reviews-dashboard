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
    const SPANISH_NAME_SPAN = String.raw`[A-ZÁÉÍÓÚÑ][\p{L}'-]*(?:\s+[A-ZÁÉÍÓÚÑ][\p{L}'-]*){0,2}(?:\s+(?:de|del)\s+(?:(?:la|las|los)\s+)?[A-ZÁÉÍÓÚÑ][\p{L}'-]*(?:\s+[A-ZÁÉÍÓÚÑ][\p{L}'-]*){0,3})?`;
    const NAME_SEPARATOR = String.raw`(?:\s*,\s*(?:(?:y|e)\s+)?|\s+(?:y|e)\s+)`;
    const NAME_SPLIT = new RegExp(NAME_SEPARATOR, "u");
    const SPANISH_NAME_LIST = `${SPANISH_NAME_SPAN}(?:${NAME_SEPARATOR}${SPANISH_NAME_SPAN})*`;
    const UNKNOWN_CONTEXT_PATTERNS = [
      new RegExp(
        String.raw`(?<![\p{L}\p{N}])(?:[Mm]e|[Nn]os)\s+(?:(?:ha|han)\s+)?(?:atendi[oó]|atendieron|asesor[oó]|asesoraron|ayud[oó]|ayudaron|atendido|atendida|asesorado|asesorada|ayudado|ayudada)\s+(?:muy\s+bien\s+)?(${SPANISH_NAME_LIST})`,
        "dgu",
      ),
      new RegExp(
        String.raw`(?<![\p{L}\p{N}])(?:[Aa]tendido|[Aa]tendida|[Aa]tendidos|[Aa]tendidas)\s+por\s+(${SPANISH_NAME_LIST})`,
        "dgu",
      ),
      new RegExp(
        String.raw`(?<![\p{L}\p{N}])(?:[Aa]tención\s+(?:recibida\s+por\s+parte\s+)?de|[Gg]racias\s+a|[Pp]reguntar\s+por|[Pp]reguntad\s+por|[Rr]ecomiendo\s+a)\s+(${SPANISH_NAME_LIST})`,
        "dgu",
      ),
      new RegExp(
        String.raw`(?<![\p{L}\p{N}])(?<afterParticle>(?:[Dd]e|[Dd]el)\s+(?:(?:la|las|los)\s+)?)?(?<subject>${SPANISH_NAME_LIST})\s+(?:me|nos)\s+(?:(?:ha|han)\s+)?(?:atendi[oó]|atendieron|asesor[oó]|asesoraron|ayud[oó]|ayudaron|atendido|atendida|asesorado|asesorada|ayudado|ayudada|(?:hecho\s+un\s+(?:gran|buen)\s+trabajo\s+resolviendo|resuelto)\s+(?:mis|nuestras)\s+dudas\b|resolvi[oó]\s+(?:mis|nuestras)\s+dudas\b)`,
        "dgu",
      ),
    ];
    // Explicit service phrases only; no new foreign name dictionary or
    // automatic promotion of unknown foreign names. UI locale is irrelevant.
    const FOREIGN_CONTEXT_PATTERNS = [
      /(?<![\p{L}\p{N}])(?:[Hh]elped by|[Aa]ssisted by|[Ss]erved by|[Tt]hanks to)\s+(\p{Lu}[\p{L}'’-]*(?:\s+(?:(?:de|del|da|di|du|des|do|dos|das|von|van|den|der|la|las|le|les|los|della|dello|delle)\s+)*\p{Lu}[\p{L}'’-]*)*)/gu,
      /(?<![\p{L}\p{N}])(?:[Mm]erci à|[Aa]ccueillie? par|[Cc]onseillée? par|[Aa]idée? par)\s+(\p{Lu}[\p{L}'’-]*(?:\s+(?:(?:de|del|da|di|du|des|do|dos|das|von|van|den|der|la|las|le|les|los|della|dello|delle)\s+)*\p{Lu}[\p{L}'’-]*)*)/gu,
      /(?<![\p{L}\p{N}])(?:[Bb]eraten von|[Bb]edient von|[Uu]nterstützt von|[Vv]ielen [Dd]ank an)\s+(\p{Lu}[\p{L}'’-]*(?:\s+(?:(?:de|del|da|di|du|des|do|dos|das|von|van|den|der|la|las|le|les|los|della|dello|delle)\s+)*\p{Lu}[\p{L}'’-]*)*)/gu,
      /(?<![\p{L}\p{N}])(?:[Oo]brigad[oa] a|[Aa]gradeço a|[Aa]judad[oa] por|[Aa]conselhad[oa] por)\s+(\p{Lu}[\p{L}'’-]*(?:\s+(?:(?:de|del|da|di|du|des|do|dos|das|von|van|den|der|la|las|le|les|los|della|dello|delle)\s+)*\p{Lu}[\p{L}'’-]*)*)/gu,
      /(?<![\p{L}\p{N}])(?:[Gg]razie a|[Aa]ssistit[oa] da|[Aa]iutat[oa] da|[Cc]onsigliat[oa] da)\s+(\p{Lu}[\p{L}'’-]*(?:\s+(?:(?:de|del|da|di|du|des|do|dos|das|von|van|den|der|la|las|le|les|los|della|dello|delle)\s+)*\p{Lu}[\p{L}'’-]*)*)/gu,
    ];

    function normalizedContextName(value) {
      const folded = value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      // Reject unsupported letters, rather than turning them into boundaries.
      if (!/^[a-z\s'’-]+$/i.test(folded)) {
        return null;
      }
      return SpanishNameCatalog.normalize(folded);
    }

    function foreignContextNames(text, serviceOnly = false) {
      const names = new Set();
      for (const pattern of FOREIGN_CONTEXT_PATTERNS) {
        pattern.lastIndex = 0;
        for (const match of text.matchAll(pattern)) {
          if (
            serviceOnly &&
            /^(?:thanks to|merci à|vielen dank an|obrigad[oa] a|agradeço a|grazie a)\s/iu.test(
              match[0],
            )
          ) {
            continue;
          }
          const name = normalizedContextName(match[1]);
          if (name) names.add(name);
        }
      }
      return names;
    }

    // New international candidates need direct service wording, not mere
    // gratitude, nearby context words, or repeated isolated mentions.
    function internationalContextNames(text) {
      const names = foreignContextNames(text, true);
      const pattern =
        /(?<![\p{L}\p{N}])(?:(?:[Mm]e|[Nn]os)\s+(?:ha\s+|han\s+)?(?:atendi[oó]|atendieron|asesor[oó]|asesoraron|ayud[oó]|ayudaron|atendido|atendida|asesorado|asesorada|ayudado|ayudada)|[Aa]tendid[oa]s?\s+por)\s+(\p{Lu}[\p{L}'’-]*(?:\s+(?:(?:de|del|da|di|du|des|do|dos|das|von|van|den|der|la|las|le|les|los|della|dello|delle)\s+)*\p{Lu}[\p{L}'’-]*)*)/gu;
      for (const match of text.matchAll(pattern)) {
        const name = normalizedContextName(match[1]);
        if (name) names.add(name);
      }
      return names;
    }

    function spanishParticleCompounds(text) {
      const names = [];
      const pattern =
        /(?<![\p{L}\p{N}])(?:[Aa]tención\s+(?:recibida\s+por\s+parte\s+)?de|[Gg]racias a|[Pp]reguntar por|[Pp]reguntad por|[Rr]ecomiendo a)\s+(\p{Lu}[\p{L}'’-]*(?:\s+(?:(?:de|del|da|di|du|des|do|dos|das|von|van|den|der|la|las|le|les|los|della|dello|delle)\s+)+\p{Lu}[\p{L}'’-]*)+)/gu;
      for (const match of text.matchAll(pattern)) {
        const name = normalizedContextName(match[1]);
        if (name) names.push(name);
      }
      return names;
    }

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

    function localTodayKey(today = new Date()) {
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, "0");
      const day = String(today.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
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
      const todayKey = localTodayKey(today);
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
      const todayKey = localTodayKey(today);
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

    function tokenize(value) {
      return SpanishNameCatalog.normalize(value).split(" ").filter(Boolean);
    }

    const PRECOMPUTED_CATALOG = (SpanishNameCatalog?.entries ?? []).map(
      (entry) => ({
        aliasesTokens: entry.aliases.map((alias) => tokenize(alias)),
        entry,
      }),
    );

    const CATALOG_ALIAS_SET = new Set(
      (SpanishNameCatalog?.entries ?? []).flatMap((entry) =>
        entry.aliases.map(
          (alias) => SpanishNameCatalog?.normalize(alias) ?? "",
        ),
      ),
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

    function isPlausibleUnknownName(value) {
      const words = tokenize(value);
      return (
        words.length > 0 &&
        words.every(
          (word) =>
            !UNKNOWN_STOP_WORDS.has(word) &&
            !isFallbackBlocked(word) &&
            // La mayoría de palabras en -mente son adverbios; Clemente sí es nombre.
            (word === "clemente" || !word.endsWith("mente")),
        )
      );
    }

    function aliasMatches(tokens, aliasTokens) {
      if (aliasTokens.length === 0) {
        return [];
      }
      const starts = [];
      for (
        let start = 0;
        start <= tokens.length - aliasTokens.length;
        start += 1
      ) {
        if (
          aliasTokens.every((token, offset) => tokens[start + offset] === token)
        ) {
          starts.push(start);
        }
      }
      return starts;
    }

    function catalogMatches(text, qualifierRanges) {
      const tokens = tokenize(text);
      const candidates = [];
      for (const { aliasesTokens, entry } of PRECOMPUTED_CATALOG) {
        for (const aliasTokens of aliasesTokens) {
          for (const start of aliasMatches(tokens, aliasTokens)) {
            if (
              qualifierRanges.some(
                ([from, to]) => start < to && start + aliasTokens.length > from,
              )
            ) {
              continue;
            }
            candidates.push({
              alias: aliasTokens.join(" "),
              contextual: tokens.some(
                (token, index) =>
                  CONTEXT_TOKENS.has(token) &&
                  index >= start - 5 &&
                  index <= start + aliasTokens.length + 4,
              ),
              end: start + aliasTokens.length,
              entry,
              start,
              token_count: aliasTokens.length,
            });
          }
        }
      }
      candidates.sort(
        (left, right) =>
          left.start - right.start ||
          right.token_count - left.token_count ||
          left.entry.id.localeCompare(right.entry.id),
      );
      const covered = new Set();
      const selected = [];
      for (const candidate of candidates) {
        let overlaps = false;
        for (let index = candidate.start; index < candidate.end; index += 1) {
          if (covered.has(index)) {
            overlaps = true;
            break;
          }
        }
        if (overlaps) {
          continue;
        }
        selected.push(candidate);
        for (let index = candidate.start; index < candidate.end; index += 1) {
          covered.add(index);
        }
      }
      return selected;
    }

    function knownEntityQualifier(value) {
      if (CATALOG_ALIAS_SET.has(SpanishNameCatalog.normalize(value))) {
        return null;
      }
      const match = /^(.*?)\s+(?:de|del)\s+(?:(?:la|las|los)\s+)?(.+)$/u.exec(
        value,
      );
      if (!match) return null;
      const entity = SpanishNameCatalog.normalize(match[2]);
      return entity === "apple" || entity.startsWith("grupo ")
        ? match[1]
        : null;
    }

    function unknownContextNames(text, configuredCompounds) {
      const names = new Set();
      const serviceNames = new Set();
      const tokens = tokenize(text);
      const configuredRanges = configuredCompounds.flatMap((compound) =>
        aliasMatches(tokens, compound).map((start) => [
          start,
          start + compound.length,
        ]),
      );
      const qualifierRanges = [...configuredRanges];
      let contextText = text;
      // Preserve character positions while hiding configured compounds from
      // the auxiliary foreign/particle extractors.
      if (configuredRanges.length > 0) {
        let tokenIndex = 0;
        for (const match of text.matchAll(/[\p{L}\p{N}\p{M}]+/gu)) {
          const count = tokenize(match[0]).length;
          if (
            count &&
            configuredRanges.some(
              ([from, to]) => tokenIndex < to && tokenIndex + count > from,
            )
          ) {
            const start = match.index;
            const end = start + match[0].length;
            contextText =
              contextText.slice(0, start) +
              ".".repeat(end - start) +
              contextText.slice(end);
          }
          tokenIndex += count;
        }
      }
      for (const [
        patternIndex,
        pattern,
      ] of UNKNOWN_CONTEXT_PATTERNS.entries()) {
        pattern.lastIndex = 0;
        for (const match of text.matchAll(pattern)) {
          if (match.groups?.afterParticle) continue;
          const [start, subjectEnd] =
            match.indices.groups?.subject ?? match.indices[1];
          const candidate = text.slice(start, subjectEnd);
          const directService =
            patternIndex !== 2 || /^[Aa]tención/u.test(match[0]);
          let offset = start;
          const parts = candidate.split(NAME_SPLIT);
          // A comma alone after a singular service phrase may introduce an
          // unrelated sentence fragment, not another person.
          const coordinated =
            /\s+(?:y|e)\s+/u.test(candidate) ||
            /\b(?:atendieron|asesoraron|ayudaron|han)\b/u.test(match[0]);
          for (const [partIndex, part] of parts.entries()) {
            const partStart = text.indexOf(part, offset);
            offset = partStart + part.length;
            const partFrom = tokenize(text.slice(0, partStart)).length;
            const partTo = tokenize(text.slice(0, offset)).length;
            if (
              configuredRanges.some(
                ([from, to]) =>
                  partFrom >= from && partFrom < to && partTo <= to,
              )
            ) {
              continue;
            }
            const person = knownEntityQualifier(part);
            if (person !== null) {
              const qualifierStart = partStart + person.length;
              qualifierRanges.push([
                tokenize(text.slice(0, qualifierStart)).length,
                tokenize(text.slice(0, offset)).length,
              ]);
              // Mask only the recognized qualifier in auxiliary context text.
              contextText =
                contextText.slice(0, qualifierStart) +
                " ".repeat(offset - qualifierStart) +
                contextText.slice(offset);
            }
            const name = person ?? part;
            const normalized = SpanishNameCatalog.normalize(name);
            if (
              partIndex > 0 &&
              !coordinated &&
              !CATALOG_ALIAS_SET.has(normalized)
            ) {
              continue;
            }
            if (
              directService &&
              normalizedContextName(name) &&
              INTERNATIONAL_BY_NAME.has(normalized)
            ) {
              serviceNames.add(normalized);
            }
            if (
              CATALOG_ALIAS_SET.has(normalized) ||
              /\b(?:de|del)\b/.test(normalized)
            ) {
              names.add(name);
              continue;
            }
            // Preserve ambiguous spans for overlap suppression; do not
            // promote generic words or arbitrary full names.
            const prefix = [];
            for (const word of name.split(/\s+/)) {
              if (!isPlausibleUnknownName(word)) {
                break;
              }
              prefix.push(word);
            }
            if (prefix.length > 0 && prefix.join(" ").length >= 2) {
              names.add(prefix.join(" "));
            }
          }
        }
      }
      // Lowercase homographs need a bounded, explicit service construction.
      // Do not admit arbitrary lowercase words or adjectival continuations.
      const lowercaseName =
        /\b(?:[Mm]e|[Nn]os)\s+atendi[oó]\s+([a-záéíóúñ]+)(?=\s*(?:[.!?;]|$))/gu;
      for (const match of text.matchAll(lowercaseName)) {
        const name = SpanishNameCatalog.normalize(match[1]);
        if (AMBIGUOUS_CATALOG_NAMES.has(name)) names.add(name);
      }
      const pluralList =
        /(?<![\p{L}\p{N}])(?:[Mm]e|[Nn]os)\s+(?:atendieron|asesoraron|ayudaron|han\s+(?:atendido|asesorado|ayudado))\s+([\p{L}]+(?:(?:\s*,\s*(?:(?:y|e)\s+)?|\s+(?:y|e)\s+)[\p{L}]+)+)(?=\s*(?:[.!?;]|$))/gu;
      for (const match of contextText.matchAll(pluralList)) {
        const parts = match[1]
          .split(NAME_SPLIT)
          .map((part) => SpanishNameCatalog.normalize(part));
        if (parts.every((part) => CATALOG_ALIAS_SET.has(part))) {
          for (const part of parts) names.add(part);
        }
      }
      return { names, serviceNames, qualifierRanges, contextText };
    }

    function withinUnknownCompound(name, compounds, tokens, occurrence) {
      const aliasTokens = tokenize(name);
      const ranges = [];
      for (const compound of compounds) {
        if (
          compound.length <= aliasTokens.length ||
          aliasMatches(compound, aliasTokens).length === 0
        ) {
          continue;
        }
        const starts = aliasMatches(tokens, compound);
        // Keep the existing conservative original/translation rule.
        if (starts.length === 0) return true;
        for (const start of starts) {
          ranges.push([start, start + compound.length]);
        }
      }
      const starts =
        occurrence === undefined
          ? aliasMatches(tokens, aliasTokens)
          : [occurrence];
      return (
        starts.length > 0 &&
        starts.every((start) =>
          ranges.some(
            ([from, to]) => from <= start && start + aliasTokens.length <= to,
          ),
        )
      );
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
      const configuredCompounds = [...existing]
        .map(tokenize)
        .filter((tokens) => tokens.length > 1);
      const usedIds = new Set(config.salespeople.map((person) => person.id));
      const evidence = new Map();
      const unknown = new Map();

      for (const [index, review] of (reviews ?? []).entries()) {
        const evidenceId = review.reviewId || `review-${index}`;
        const contexts = reviewTexts(review).map((text) => {
          const {
            names: strongNames,
            serviceNames,
            qualifierRanges,
            contextText,
          } = unknownContextNames(text, configuredCompounds);
          const foreignNames = foreignContextNames(contextText);
          const internationalNames = internationalContextNames(contextText);
          for (const name of serviceNames) internationalNames.add(name);
          const contextualNames = new Set([
            ...strongNames,
            ...foreignNames,
            ...spanishParticleCompounds(contextText),
            ...[...internationalNames].filter((name) =>
              /\b(?:de|del|da|di|du|des|do|dos|das|von|van|den|der|la|las|le|les|los|della|dello|delle)\b/.test(
                name,
              ),
            ),
          ]);
          return {
            text,
            strongNames,
            foreignNames,
            contextualNames,
            internationalNames,
            qualifierRanges,
          };
        });
        // An ambiguous identity in either version blocks automatic promotion
        // from the other version of the same review, not configured aliases.
        const compoundNames = contexts.flatMap(({ contextualNames }) =>
          [...contextualNames]
            .filter(
              (name) =>
                tokenize(name).length > 1 &&
                !CATALOG_ALIAS_SET.has(SpanishNameCatalog.normalize(name)),
            )
            .map(tokenize),
        );
        const internationalCompounds = [
          ...compoundNames,
          ...contexts.flatMap(({ internationalNames }) =>
            [...internationalNames]
              .filter((name) => tokenize(name).length > 1)
              .map(tokenize),
          ),
        ];
        for (const {
          text,
          strongNames,
          foreignNames,
          contextualNames,
          internationalNames,
          qualifierRanges,
        } of contexts) {
          const tokens = tokenize(text);
          for (const name of internationalNames) {
            const entry = INTERNATIONAL_BY_NAME.get(name);
            if (
              !entry ||
              withinUnknownCompound(name, internationalCompounds, tokens)
            ) {
              continue;
            }
            const item = evidence.get(entry.id) || {
              contextual: new Set(),
              entry,
              reviews: new Set(),
            };
            item.contextual.add(evidenceId);
            item.reviews.add(evidenceId);
            evidence.set(entry.id, item);
          }
          for (const match of catalogMatches(text, qualifierRanges)) {
            const explicitSpanishContext = [...strongNames].some(
              (name) => SpanishNameCatalog.normalize(name) === match.alias,
            );
            const explicitForeignContext = match.entry.aliases.some((alias) =>
              foreignNames.has(SpanishNameCatalog.normalize(alias)),
            );
            if (
              withinUnknownCompound(
                match.alias,
                compoundNames,
                tokens,
                match.start,
              ) ||
              (AMBIGUOUS_CATALOG_NAMES.has(match.alias) &&
                ![...contextualNames].some(
                  (name) => SpanishNameCatalog.normalize(name) === match.alias,
                ))
            ) {
              continue;
            }
            const item = evidence.get(match.entry.id) || {
              contextual: new Set(),
              entry: match.entry,
              reviews: new Set(),
            };
            item.reviews.add(evidenceId);
            if (
              match.contextual ||
              explicitSpanishContext ||
              explicitForeignContext
            ) {
              item.contextual.add(evidenceId);
            }
            evidence.set(match.entry.id, item);
          }
          for (const name of strongNames) {
            const normalized = SpanishNameCatalog.normalize(name);
            // A contextual multi-word span may contain a surname. Do not
            // persist it as a name, alias or ID unless it is a known compound.
            // Catalog matches inside the ambiguous span were suppressed above.
            if (
              withinUnknownCompound(name, compoundNames, tokens) ||
              (tokenize(name).length > 1 &&
                !LOCAL_GIVEN_COMPOUNDS.has(normalized))
            ) {
              continue;
            }
            if (!unknown.has(normalized)) {
              unknown.set(normalized, { name, reviews: new Set() });
            }
            unknown.get(normalized).reviews.add(evidenceId);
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

      for (const [normalized, item] of [...unknown.entries()].sort()) {
        if (existing.has(normalized) || isFallbackBlocked(normalized)) {
          continue;
        }
        const catalogAlias = CATALOG_ALIAS_SET.has(normalized);
        if (catalogAlias || INTERNATIONAL_NAMES.has(normalized)) {
          continue;
        }
        const baseId = SpanishNameCatalog.idFromName(normalized);
        const id = uniqueId(baseId, usedIds);
        usedIds.add(id);
        existing.add(normalized);
        additions.push({
          aliases: [item.name],
          id,
          name: item.name,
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
        const detectedIds = [
          ...new Set(
            reviewTexts(review).flatMap((text) =>
              CommercialCore.detectCommercials(text, index),
            ),
          ),
        ];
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
      const todayKey = localTodayKey(today);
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
      const previous = coverageUnverified ? null : previousRange(range);
      const previousReviews = previous
        ? (reviews ?? []).filter((review) => {
            const key = reviewDate(review);
            return Boolean(key && key >= previous.start && key <= previous.end);
          })
        : [];
      const previousSummary = previous
        ? summarize(previousReviews, normalizedConfig)
        : null;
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
