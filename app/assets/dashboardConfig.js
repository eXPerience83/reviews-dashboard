(function exposeDashboardConfig(root, factory) {
  const dashboardConfig = factory(root?.ConfigCodec);
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./configCodec.js"));
  }
  if (root) {
    root.DashboardConfig = dashboardConfig;
  }
})(
  typeof globalThis === "object" ? globalThis : this,
  function createDashboardConfig(ConfigCodec) {
    const CONFIG_FILE_PREFIX = "config_tienda_";

    function requireCodec() {
      if (!ConfigCodec) {
        throw new Error("ConfigCodec no está disponible");
      }
      return ConfigCodec;
    }

    function normalizedId(value) {
      return String(value ?? "")
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
    }

    function storeMatches(configStore, dashboardStore) {
      return requireCodec().sameStoreIdentity(configStore, dashboardStore);
    }

    function parseForStore(input, dashboardStore) {
      const config = requireCodec().parseConfig(input);
      if (!storeMatches(config.store, dashboardStore)) {
        throw new Error(
          "La configuración cargada parece ser de otra tienda. Elige la configuración correspondiente a este dashboard.",
        );
      }
      return config;
    }

    function createSession(payload) {
      if (!payload?.store || !payload?.config) {
        throw new Error("El dashboard no contiene tienda y configuración");
      }
      return {
        config: parseForStore(payload.config, payload.store),
        store: payload.store,
      };
    }

    function exportConfigText(config, exportedAt = new Date().toISOString()) {
      const normalized = requireCodec().parseConfig(config);
      return requireCodec().exportConfig({
        ...normalized,
        metadata: {
          ...(normalized.metadata ?? {}),
          app_version: normalized.metadata?.app_version ?? null,
          exported_at: exportedAt,
          exported_from: "dashboard_tienda.html",
        },
      });
    }

    function configFileName(storeId) {
      const id = normalizedId(storeId);
      if (!id) {
        throw new Error("store.id no es válido para el nombre de archivo");
      }
      return `${CONFIG_FILE_PREFIX}${id}.json`;
    }

    function updateSalesperson(config, personId, patch) {
      const normalized = requireCodec().parseConfig(config);
      let found = false;
      const salespeople = normalized.salespeople.map((person) => {
        if (person.id !== personId) {
          return person;
        }
        found = true;
        return { ...person, ...patch };
      });
      if (!found) {
        throw new Error(`No existe el comercial ${personId}`);
      }
      return requireCodec().parseConfig({ ...normalized, salespeople });
    }

    function replaceSalesperson(config, personId, replacement) {
      const normalized = requireCodec().parseConfig(config);
      return requireCodec().parseConfig({
        ...normalized,
        salespeople: normalized.salespeople.map((person) =>
          person.id === personId ? replacement : person,
        ),
      });
    }

    function addAliasToSalesperson(config, personId, alias) {
      const value = String(alias ?? "").trim();
      if (!value) {
        throw new Error("El alias no puede estar vacío");
      }
      const normalized = requireCodec().parseConfig(config);
      const person = normalized.salespeople.find(
        (item) => item.id === personId,
      );
      if (person?.status !== "active") {
        throw new Error("El alias sólo puede añadirse a un comercial activo");
      }
      const aliases = [...(person.aliases ?? [])];
      if (
        !aliases.some(
          (current) =>
            requireCodec().normalizeAlias(current) ===
            requireCodec().normalizeAlias(value),
        )
      ) {
        aliases.push(value);
      }
      return updateSalesperson(normalized, personId, { aliases });
    }

    function uniquePersonId(config, name) {
      const base = normalizedId(name);
      if (!base) {
        throw new Error("El nombre no permite crear un identificador válido");
      }
      const ids = new Set(config.salespeople.map((person) => person.id));
      let id = base;
      let suffix = 2;
      while (ids.has(id)) {
        id = `${base}-${suffix}`;
        suffix += 1;
      }
      return id;
    }

    function createSalespersonFromAlias(config, { aliases = [], name }) {
      const normalized = requireCodec().parseConfig(config);
      const cleanName = String(name ?? "").trim();
      if (!cleanName) {
        throw new Error("El nombre del comercial no puede estar vacío");
      }
      const values = [cleanName, ...aliases]
        .map((alias) => String(alias ?? "").trim())
        .filter(Boolean);
      return requireCodec().parseConfig({
        ...normalized,
        salespeople: [
          ...normalized.salespeople,
          {
            aliases: values,
            id: uniquePersonId(normalized, cleanName),
            name: cleanName,
            show_in_ranking: true,
            status: "active",
          },
        ],
      });
    }

    function ignoreSalesperson(config, personId) {
      const normalized = requireCodec().parseConfig(config);
      const person = normalized.salespeople.find(
        (item) => item.id === personId,
      );
      if (person?.status !== "active") {
        throw new Error("Sólo puede ignorarse un comercial activo");
      }
      const { goal_reviews_per_month, show_in_ranking, ...ignored } = person;
      return replaceSalesperson(normalized, personId, {
        ...ignored,
        status: "ignored",
      });
    }

    function reactivateSalesperson(config, personId) {
      const normalized = requireCodec().parseConfig(config);
      const person = normalized.salespeople.find(
        (item) => item.id === personId,
      );
      if (person?.status !== "ignored" || person.merged_into) {
        throw new Error(
          "Sólo puede reactivarse un comercial ignorado no fusionado",
        );
      }
      const { merged_into, ...active } = person;
      return replaceSalesperson(normalized, personId, {
        ...active,
        goal_reviews_per_month:
          normalized.goals.salesperson_default_reviews_per_month,
        show_in_ranking: true,
        status: "active",
      });
    }

    function mergeSalesperson(config, sourceId, targetId) {
      if (sourceId === targetId) {
        throw new Error("Un comercial no puede fusionarse consigo mismo");
      }
      const normalized = requireCodec().parseConfig(config);
      const source = normalized.salespeople.find(
        (item) => item.id === sourceId,
      );
      const target = normalized.salespeople.find(
        (item) => item.id === targetId,
      );
      if (source?.status !== "active") {
        throw new Error("El comercial origen debe estar activo");
      }
      if (target?.status !== "active") {
        throw new Error("El comercial destino debe estar activo");
      }
      const { goal_reviews_per_month, show_in_ranking, ...ignored } = source;
      return replaceSalesperson(normalized, sourceId, {
        ...ignored,
        merged_into: targetId,
        status: "ignored",
      });
    }

    function updateGoals(config, goals) {
      const normalized = requireCodec().parseConfig(config);
      return requireCodec().parseConfig({ ...normalized, goals });
    }

    return Object.freeze({
      configFileName,
      addAliasToSalesperson,
      createSalespersonFromAlias,
      createSession,
      exportConfigText,
      ignoreSalesperson,
      mergeSalesperson,
      normalizedId,
      parseForStore,
      reactivateSalesperson,
      storeMatches,
      updateGoals,
      updateSalesperson,
    });
  },
);
