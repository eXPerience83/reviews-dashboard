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
      return normalizeAlias(value)
        .replace(/[^a-z0-9]+/g, " ")
        .trim()
        .split(/\s+/)
        .filter(Boolean);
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

    function addAlias(aliasToIds, aliasEntries, value, salespersonId) {
      const alias = normalizeAlias(value);
      if (!alias) {
        return;
      }
      let ids = aliasToIds.get(alias);
      if (!ids) {
        ids = new Set();
        aliasToIds.set(alias, ids);
        aliasEntries.push({
          alias,
          salesperson_id: salespersonId,
          tokens: tokenize(alias),
        });
      }
      ids.add(salespersonId);
    }

    function buildCommercialIndex(configOrSalespeople, goals) {
      const config = normalizeCommercialConfig(configOrSalespeople, goals);
      const byId = new Map(
        config.salespeople.map((person) => [person.id, person]),
      );
      const aliasToIds = new Map();
      const aliasEntries = [];

      for (const person of config.salespeople) {
        if (person.status !== "active") {
          continue;
        }
        for (const value of [
          person.id,
          person.name,
          ...(person.aliases ?? []),
        ]) {
          addAlias(aliasToIds, aliasEntries, value, person.id);
        }
      }

      for (const source of config.salespeople) {
        if (
          !source.merged_into ||
          byId.get(source.merged_into)?.status !== "active"
        ) {
          continue;
        }
        addAlias(aliasToIds, aliasEntries, source.id, source.merged_into);
        addAlias(aliasToIds, aliasEntries, source.name, source.merged_into);
      }

      // Ignored compounds still block shorter aliases inside their ranges,
      // but never resolve to an active commercial.
      const blockedAliases = new Set();
      for (const person of config.salespeople) {
        if (
          person.status !== "ignored" ||
          byId.get(person.merged_into)?.status === "active"
        ) {
          continue;
        }
        for (const value of [
          person.id,
          person.name,
          ...(person.aliases ?? []),
        ]) {
          const alias = normalizeAlias(value);
          const tokens = tokenize(alias);
          if (tokens.length > 1 && !blockedAliases.has(alias)) {
            blockedAliases.add(alias);
            aliasEntries.push({
              alias,
              blocked: true,
              salesperson_id: null,
              tokens,
            });
          }
        }
      }

      aliasEntries.sort(
        (left, right) =>
          right.tokens.length - left.tokens.length ||
          right.alias.length - left.alias.length,
      );

      return {
        aliasEntries,
        aliasToIds,
        byId,
        config,
      };
    }

    function resolveCommercialIdentity(value, configOrIndex, goals) {
      const index = configOrIndex?.aliasToIds
        ? configOrIndex
        : buildCommercialIndex(configOrIndex, goals);
      const ids = index.aliasToIds.get(normalizeAlias(value));
      return ids?.size === 1 ? Array.from(ids)[0] : null;
    }

    function findAliasMatches(tokens, index) {
      const matches = [];
      for (const entry of index.aliasEntries) {
        if (entry.tokens.length === 0 || entry.tokens.length > tokens.length) {
          continue;
        }
        const ids = index.aliasToIds.get(entry.alias);
        const unique = !entry.blocked && ids?.size === 1;
        const salespersonId = unique ? Array.from(ids)[0] : null;
        const lastStart = tokens.length - entry.tokens.length;
        for (let start = 0; start <= lastStart; start += 1) {
          const isMatch = entry.tokens.every(
            (token, offset) => tokens[start + offset] === token,
          );
          if (isMatch) {
            matches.push({
              alias: entry.alias,
              blocked: entry.blocked === true,
              end: start + entry.tokens.length,
              salesperson_id: salespersonId,
              start,
              tokens: entry.tokens,
              unique,
            });
          }
        }
      }
      return matches.sort(
        (left, right) =>
          left.start - right.start ||
          right.tokens.length - left.tokens.length ||
          (left.alias < right.alias ? -1 : left.alias > right.alias ? 1 : 0),
      );
    }

    function detectCommercials(text, configOrIndex, goals) {
      const index = configOrIndex?.aliasEntries
        ? configOrIndex
        : buildCommercialIndex(configOrIndex, goals);
      const matches = findAliasMatches(tokenize(text), index);
      const compoundRanges = matches.filter((match) => match.tokens.length > 1);
      const detected = [];
      for (const match of matches) {
        if (!match.unique) {
          continue;
        }
        if (
          compoundRanges.some(
            (range) =>
              (match.tokens.length === 1 ||
                (range.blocked && range.tokens.length > match.tokens.length)) &&
              range.start <= match.start &&
              range.end >= match.end,
          )
        ) {
          continue;
        }
        if (!detected.includes(match.salesperson_id)) {
          detected.push(match.salesperson_id);
        }
      }
      return detected;
    }

    return Object.freeze({
      applyCommercialMerges,
      buildCommercialIndex,
      detectCommercials,
      getRankingEligibleSalespeople,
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
