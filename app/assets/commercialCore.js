(function exposeCommercialCore(root, factory) {
  const core = factory(root?.ConfigCodec);
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./configCodec.js"));
  }
  if (root) {
    root.CommercialCore = core;
  }
})(
  typeof globalThis === "object" ? globalThis : this,
  function createCommercialCore(ConfigCodec) {
    const CORE_STORE_ID = "store-commercial-core";

    function requireCodec() {
      if (!ConfigCodec) {
        throw new Error("ConfigCodec no está disponible");
      }
      return ConfigCodec;
    }

    function isRecord(value) {
      return (
        value !== null && typeof value === "object" && !Array.isArray(value)
      );
    }

    function normalizeAlias(value) {
      return requireCodec().normalizeAlias(String(value ?? ""));
    }

    function normalizeSalespersonId(value) {
      return requireCodec().normalizeIdentifier(value);
    }

    function tokenize(value) {
      const text = String(value ?? "");
      const tokens = [];
      let end = 0;
      let sentence = 0;
      for (const match of text.matchAll(/[\p{L}\p{N}\p{M}]+/gu)) {
        const surface = match[0];
        const gap = text.slice(end, match.index);
        if (/[.!?;\r\n…]/u.test(gap)) sentence += 1;
        end = match.index + surface.length;
        tokens.push({ gap, key: normalizeAlias(surface), sentence, surface });
      }
      return tokens;
    }

    function indexAliases(entries) {
      const index = new Map();
      for (const entry of entries) {
        const first = entry.tokens[0];
        if (!first) continue;
        if (!index.has(first)) index.set(first, []);
        index.get(first).push(entry);
      }
      for (const entries of index.values()) {
        entries.sort(
          (left, right) =>
            right.tokens.length - left.tokens.length ||
            Number(Boolean(right.blocked)) - Number(Boolean(left.blocked)),
        );
      }
      return index;
    }

    function* aliasMatches(tokens, index) {
      for (const [start, token] of tokens.entries()) {
        for (const entry of index.get(token.key) ?? []) {
          const end = start + entry.tokens.length;
          if (end > tokens.length) continue;
          if (!entry.gaps && tokens[end - 1].sentence !== token.sentence)
            continue;
          if (
            entry.tokens.every(
              (key, offset) =>
                tokens[start + offset].key === key &&
                (!offset ||
                  (entry.gaps
                    ? tokens[start + offset].gap
                        .trim()
                        .replace(/\s+/gu, " ") === entry.gaps[offset] &&
                      (!/[\r\n]/u.test(tokens[start + offset].gap) ||
                        Boolean(entry.gaps[offset]))
                    : tokens[start + offset].sentence ===
                      tokens[start + offset - 1].sentence)),
            )
          ) {
            yield { ...entry, end, start };
          }
        }
      }
    }

    function aliasTokens(value) {
      return tokenize(value).map(({ key }) => key);
    }

    function configuredAlias(value) {
      const tokens = tokenize(value);
      return {
        gaps: tokens.map(({ gap }) => gap.trim().replace(/\s+/gu, " ")),
        tokens: tokens.map(({ key }) => key),
      };
    }

    function asConfigInput(configOrSalespeople, goals) {
      if (Array.isArray(configOrSalespeople)) {
        return {
          schema_version: requireCodec().SCHEMA_VERSION,
          config_type: requireCodec().CONFIG_TYPE,
          store: { id: CORE_STORE_ID },
          goals,
          salespeople: configOrSalespeople,
        };
      }
      if (!isRecord(configOrSalespeople)) {
        throw new TypeError(
          "La configuración comercial debe ser un objeto o una lista",
        );
      }
      if (
        configOrSalespeople.schema_version !== undefined ||
        configOrSalespeople.config_type !== undefined
      ) {
        return configOrSalespeople;
      }
      return {
        schema_version: requireCodec().SCHEMA_VERSION,
        config_type: requireCodec().CONFIG_TYPE,
        store: configOrSalespeople.store ?? { id: CORE_STORE_ID },
        goals: configOrSalespeople.goals ?? goals,
        salespeople: configOrSalespeople.salespeople,
      };
    }

    function normalizeCommercialConfig(configOrSalespeople, goals) {
      return requireCodec().parseConfig(
        asConfigInput(configOrSalespeople, goals),
      );
    }

    function validateSalespeople(salespeople, goals) {
      return normalizeCommercialConfig(salespeople, goals).salespeople;
    }

    function applyCommercialMerges(salespeople, goals) {
      return validateSalespeople(salespeople, goals);
    }

    function isRankingEligible(person) {
      return (
        person?.status === "active" &&
        person.show_in_ranking !== false &&
        !person.merged_into
      );
    }

    function getRankingEligibleSalespeople(configOrSalespeople, goals) {
      return normalizeCommercialConfig(
        configOrSalespeople,
        goals,
      ).salespeople.filter(isRankingEligible);
    }

    function resolveStoreGoal(goals = {}) {
      const value = goals?.store_reviews_per_month;
      return Number.isInteger(value) && value >= 0
        ? value
        : requireCodec().DEFAULT_STORE_GOAL;
    }

    function resolveSalespersonGoal(person, goals = {}) {
      if (!isRankingEligible(person)) {
        return null;
      }
      if (
        Number.isInteger(person.goal_reviews_per_month) &&
        person.goal_reviews_per_month >= 0
      ) {
        return person.goal_reviews_per_month;
      }
      const fallback = goals?.salesperson_default_reviews_per_month;
      return Number.isInteger(fallback) && fallback >= 0
        ? fallback
        : requireCodec().DEFAULT_SALESPERSON_GOAL;
    }

    function buildCommercialIndex(configOrSalespeople, goals) {
      const config = normalizeCommercialConfig(configOrSalespeople, goals);
      const byId = new Map(
        config.salespeople.map((person) => [person.id, person]),
      );
      const aliasToIds = new Map();
      const blockedAliases = new Set();

      for (const person of config.salespeople) {
        const target = byId.get(person.merged_into);
        const id =
          person.status === "active"
            ? person.id
            : target?.status === "active"
              ? target.id
              : null;
        // ConfigCodec already copies aliases of merged sources to the target.
        const aliases = id && target ? [] : (person.aliases ?? []);
        for (const value of [person.id, person.name, ...aliases]) {
          const alias = normalizeAlias(value);
          if (!id) {
            blockedAliases.add(alias);
            continue;
          }
          if (!aliasToIds.has(alias)) aliasToIds.set(alias, new Set());
          aliasToIds.get(alias).add(id);
        }
      }

      const entries = [];
      for (const [alias, ids] of aliasToIds) {
        entries.push({
          id: ids.size === 1 ? ids.values().next().value : null,
          ...configuredAlias(alias),
        });
      }
      for (const alias of blockedAliases) {
        entries.push({ blocked: true, ...configuredAlias(alias) });
      }
      return { aliases: indexAliases(entries), aliasToIds, byId, config };
    }

    function resolveCommercialIdentity(value, configOrIndex, goals) {
      const index = configOrIndex?.aliasToIds
        ? configOrIndex
        : buildCommercialIndex(configOrIndex, goals);
      const ids = index.aliasToIds.get(normalizeAlias(value));
      return ids?.size === 1 ? Array.from(ids)[0] : null;
    }

    function detectReviewCommercials(texts, index) {
      const versions = texts.map((text) => {
        const detected = new Set();
        const blocked = new Set();
        let compoundEnd = 0;
        let blockedEnd = 0;
        let blockedStart = 0;
        for (const match of aliasMatches(tokenize(text), index.aliases)) {
          if (match.blocked) {
            // An ignored compound only shadows strictly shorter occurrences.
            if (match.tokens.length > 1) {
              if (match.end > blockedEnd) {
                blockedStart = match.start;
                blockedEnd = match.end;
              }
              compoundEnd = Math.max(compoundEnd, match.end);
            }
            continue;
          }
          if (match.id) {
            if (
              match.end <= blockedEnd &&
              (match.start > blockedStart || match.end < blockedEnd)
            ) {
              blocked.add(match.id);
            } else if (match.tokens.length > 1 || match.end > compoundEnd) {
              detected.add(match.id);
            }
          }
          if (match.tokens.length > 1)
            compoundEnd = Math.max(compoundEnd, match.end);
        }
        return { blocked, detected };
      });
      // A short translation of an ignored compound cannot restore credit.
      // An independent occurrence in the version with the compound still can.
      return [
        ...new Set(versions.flatMap(({ detected }) => [...detected])),
      ].filter(
        (id) =>
          !versions.some(
            (version) => version.blocked.has(id) && !version.detected.has(id),
          ),
      );
    }

    function detectCommercials(text, configOrIndex, goals) {
      const index = configOrIndex?.aliases
        ? configOrIndex
        : buildCommercialIndex(configOrIndex, goals);
      return detectReviewCommercials([text], index);
    }

    return Object.freeze({
      aliasMatches,
      aliasTokens,
      applyCommercialMerges,
      buildCommercialIndex,
      detectCommercials,
      detectReviewCommercials,
      getRankingEligibleSalespeople,
      indexAliases,
      isRankingEligible,
      normalizeAlias,
      normalizeCommercialConfig,
      normalizeSalespersonId,
      resolveCommercialIdentity,
      resolveSalespersonGoal,
      resolveStoreGoal,
      tokenize,
      validateSalespeople,
    });
  },
);
