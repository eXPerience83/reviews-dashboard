(function exposeConfigCodec(root, factory) {
  const codec = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = codec;
  }
  if (root) {
    root.ConfigCodec = codec;
  }
})(
  typeof globalThis === "object" ? globalThis : this,
  function createConfigCodec() {
    const SCHEMA_VERSION = 1;
    const CONFIG_TYPE = "google_reviews_store_config";
    const DEFAULT_STORE_GOAL = 200;
    const DEFAULT_SALESPERSON_GOAL = 20;
    const VALID_STATUSES = new Set(["active", "ignored"]);
    const THEME_IDS = Object.freeze([
      "blue",
      "yellow",
      "green",
      "warm-orange",
      "violet",
    ]);
    const LOCALES = Object.freeze([
      "es-ES",
      "en",
      "fr-FR",
      "de-DE",
      "pt-PT",
      "it-IT",
      "ca-ES-valencia",
      "ca-ES",
      "eu-ES",
      "gl-ES",
    ]);

    const IMPORT_LIMITS = Object.freeze({
      reviewFileBytes: 32 * 1024 * 1024,
      reviewBatchBytes: 64 * 1024 * 1024,
      reviewFiles: 128,
      reviewRows: 50000,
      configBytes: 2 * 1024 * 1024,
      backupBytes: 96 * 1024 * 1024,
      dashboardBytes: 64 * 1024 * 1024,
      dashboardSources: 1024,
      dashboardReferences: 250000,
      configPeople: 1000,
      configAliases: 10000,
      configDepth: 32,
      configNodes: 100000,
    });
    const LIMIT_MESSAGES = Object.freeze({
      reviewFileBytes: "La captura supera 32 MiB.",
      reviewBatchBytes: "La selección de capturas supera 64 MiB.",
      reviewFiles: "La selección supera 128 archivos de reseñas.",
      reviewRows: "La selección supera 50000 filas de reseñas.",
      configBytes: "La configuración supera 2 MiB.",
      backupBytes: "La copia completa supera 96 MiB.",
      dashboardBytes: "El historial del dashboard supera 64 MiB.",
      dashboardSources: "El historial supera 1024 fuentes.",
      dashboardReferences: "El historial supera 250000 referencias a capturas.",
      configPeople: "La configuración supera 1000 comerciales.",
      configAliases: "La configuración supera 10000 aliases.",
      configDepth: "La configuración supera 32 niveles de profundidad.",
      configNodes: "La configuración supera 100000 elementos.",
    });

    function assertImportLimit(kind, amount) {
      if (amount > IMPORT_LIMITS[kind]) {
        throw new Error(LIMIT_MESSAGES[kind]);
      }
    }

    // Count UTF-8 bytes without allocating a second encoded copy.
    function importTextBytes(text, kind) {
      if (typeof text !== "string") return 0;
      assertImportLimit(kind, text.length);
      let bytes = 0;
      for (const character of text) {
        const code = character.codePointAt(0);
        bytes += code < 128 ? 1 : code < 2048 ? 2 : code < 65536 ? 3 : 4;
        if (bytes > IMPORT_LIMITS[kind]) assertImportLimit(kind, bytes);
      }
      return bytes;
    }

    function assertReviewFileBatch(files) {
      assertImportLimit("reviewFiles", files.length);
      let total = 0;
      for (const file of files) {
        const size =
          typeof file.text === "string"
            ? importTextBytes(file.text, "reviewFileBytes")
            : file.size;
        if (Number.isFinite(size)) {
          assertImportLimit("reviewFileBytes", size);
          total += size;
          assertImportLimit("reviewBatchBytes", total);
        }
      }
    }

    async function readImportFile(file, kind) {
      assertImportLimit(kind, file.size);
      const text = await file.text();
      importTextBytes(text, kind);
      return text;
    }

    function normalizeLocale(value) {
      return LOCALES.includes(value) ? value : "es-ES";
    }

    function normalizeThemeId(value) {
      return THEME_IDS.includes(value) ? value : "blue";
    }

    // Only bounded PNG data URLs are portable. The browser must still decode
    // and normalize uploaded raster images before displaying or saving them.
    const LOGO_MAX_BYTES = 512 * 1024;
    const LOGO_MAX_DIMENSION = 512;
    const LOGO_UPLOAD_MAX_BYTES = 2 * 1024 * 1024;
    const LOGO_UPLOAD_MAX_DIMENSION = 2048;
    const LOGO_PREFIX = "data:image/png;base64,";

    function normalizeLogoDataUrl(value) {
      if (
        typeof value !== "string" ||
        !value.startsWith(LOGO_PREFIX) ||
        value.length > LOGO_PREFIX.length + Math.ceil(LOGO_MAX_BYTES / 3) * 4
      ) {
        return undefined;
      }
      const encoded = value.slice(LOGO_PREFIX.length);
      let decoded;
      try {
        decoded = atob(encoded);
      } catch {
        return undefined;
      }
      if (
        decoded.length < 45 ||
        decoded.length > LOGO_MAX_BYTES ||
        btoa(decoded) !== encoded ||
        !decoded.startsWith("\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR") ||
        !decoded.endsWith("\x00\x00\x00\x00IEND\xaeB\x60\x82")
      ) {
        return undefined;
      }
      const bytes = Uint8Array.from(decoded, (char) => char.charCodeAt(0));
      const view = new DataView(bytes.buffer);
      const width = view.getUint32(16);
      const height = view.getUint32(20);
      if (
        width < 1 ||
        height < 1 ||
        width > LOGO_MAX_DIMENSION ||
        height > LOGO_MAX_DIMENSION
      ) {
        return undefined;
      }
      return value;
    }

    function logoRasterInfo(bytes) {
      if (!(bytes instanceof Uint8Array) || bytes.length < 24) {
        return undefined;
      }
      const view = new DataView(
        bytes.buffer,
        bytes.byteOffset,
        bytes.byteLength,
      );
      // PNG signature and the mandatory first IHDR chunk.
      if (
        view.getUint32(0) === 0x89504e47 &&
        view.getUint32(4) === 0x0d0a1a0a &&
        view.getUint32(8) === 13 &&
        view.getUint32(12) === 0x49484452
      ) {
        return {
          type: "image/png",
          width: view.getUint32(16),
          height: view.getUint32(20),
        };
      }
      // Walk JPEG segments, never entropy-coded data. Accept ordinary
      // baseline and progressive JPEG only, not arbitrary image formats.
      if (view.getUint16(0) !== 0xffd8) return undefined;
      let offset = 2;
      while (offset + 3 < bytes.length) {
        if (bytes[offset++] !== 0xff) return undefined;
        while (offset < bytes.length && bytes[offset] === 0xff) offset++;
        const marker = bytes[offset++];
        if (
          marker === undefined ||
          marker === 0xd9 ||
          marker === 0xda ||
          offset + 2 > bytes.length
        ) {
          return undefined;
        }
        const length = view.getUint16(offset);
        if (length < 2 || offset + length > bytes.length) return undefined;
        if (marker === 0xc0 || marker === 0xc2) {
          if (length < 8) return undefined;
          return {
            type: "image/jpeg",
            width: view.getUint16(offset + 5),
            height: view.getUint16(offset + 3),
          };
        }
        offset += length;
      }
      return undefined;
    }

    function logoFits(info, maximum) {
      return (
        info &&
        info.width > 0 &&
        info.height > 0 &&
        info.width <= maximum &&
        info.height <= maximum
      );
    }

    async function decodeLogoRaster(bytes, maximum) {
      const info = logoRasterInfo(bytes);
      if (!logoFits(info, maximum)) {
        throw new Error("Imagen de logotipo no válida o demasiado grande.");
      }
      const bitmap = await createImageBitmap(
        new Blob([bytes], { type: info.type }),
      );
      try {
        if (!logoFits(bitmap, maximum)) {
          throw new Error("Dimensiones de logotipo no válidas.");
        }
        const scale = Math.min(
          1,
          LOGO_MAX_DIMENSION / Math.max(bitmap.width, bitmap.height),
        );
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const context = canvas.getContext("2d");
        if (!context) throw new Error("No se pudo preparar el logotipo.");
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        return canvas;
      } finally {
        bitmap.close();
      }
    }

    async function normalizeLogoFile(file) {
      if (
        !file ||
        !Number.isSafeInteger(file.size) ||
        file.size < 24 ||
        file.size > LOGO_UPLOAD_MAX_BYTES
      ) {
        throw new Error("Archivo de logotipo no válido o demasiado grande.");
      }
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (bytes.length !== file.size) {
        throw new Error("Archivo de logotipo incompleto.");
      }
      const info = logoRasterInfo(bytes);
      if (
        !logoFits(info, LOGO_UPLOAD_MAX_DIMENSION) ||
        (file.type && file.type !== info.type)
      ) {
        throw new Error("El logotipo debe ser una imagen PNG o JPEG válida.");
      }
      let canvas = await decodeLogoRaster(bytes, LOGO_UPLOAD_MAX_DIMENSION);
      // A complex PNG can exceed the storage budget even at 512 pixels.
      // Reduce both dimensions proportionally rather than crop or stretch.
      for (;;) {
        const url = normalizeLogoDataUrl(canvas.toDataURL("image/png"));
        if (url !== undefined) return url;
        if (canvas.width === 1 && canvas.height === 1) {
          throw new Error("No se pudo normalizar el logotipo.");
        }
        const smaller = document.createElement("canvas");
        smaller.width = Math.max(1, Math.round(canvas.width / 2));
        smaller.height = Math.max(1, Math.round(canvas.height / 2));
        const context = smaller.getContext("2d");
        if (!context) throw new Error("No se pudo preparar el logotipo.");
        context.drawImage(canvas, 0, 0, smaller.width, smaller.height);
        canvas = smaller;
      }
    }

    async function decodeLogoDataUrl(value) {
      const url = normalizeLogoDataUrl(value);
      if (url === undefined) return null;
      try {
        const bytes = Uint8Array.from(
          atob(url.slice(LOGO_PREFIX.length)),
          (char) => char.charCodeAt(0),
        );
        return await decodeLogoRaster(bytes, LOGO_MAX_DIMENSION);
      } catch {
        return null;
      }
    }

    class ConfigValidationError extends Error {
      constructor(message, diagnosticContext = null) {
        super(message);
        this.name = "ConfigValidationError";
        this.diagnosticContext = diagnosticContext;
      }
    }

    function fail(path, message) {
      throw new ConfigValidationError(`${path}: ${message}`, {
        kind: "config",
        path,
        detail: message,
      });
    }

    function isRecord(value) {
      return (
        value !== null && typeof value === "object" && !Array.isArray(value)
      );
    }

    function requireRecord(value, path) {
      if (!isRecord(value)) {
        fail(path, "debe ser un objeto");
      }
      return value;
    }

    function requireText(value, path) {
      if (typeof value !== "string" || value.trim() === "") {
        fail(path, "debe ser un texto no vacío");
      }
      return value.trim();
    }

    function optionalText(value, path) {
      if (value === undefined) {
        return undefined;
      }
      return requireText(value, path);
    }

    function goal(value, fallback, path) {
      if (value === undefined) {
        return fallback;
      }
      if (!Number.isInteger(value) || value < 0) {
        fail(path, "debe ser un entero mayor o igual que cero");
      }
      return value;
    }

    function normalizeIdentifier(value) {
      return String(value ?? "")
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
    }

    const MADRID_DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Madrid",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });

    function madridDateKey(date) {
      const { year, month, day } = Object.fromEntries(
        MADRID_DATE_FORMAT.formatToParts(date).map(({ type, value }) => [
          type,
          value,
        ]),
      );
      return `${year.padStart(4, "0")}-${month}-${day}`;
    }

    function publicationDateKey(value) {
      if (typeof value !== "string") {
        return null;
      }
      const source = value.trim();
      const match = source.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (!match) {
        return null;
      }
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);
      const date = new Date(Date.UTC(year, month - 1, day));
      if (
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day
      ) {
        return null;
      }
      if (
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})$/i.test(
          source,
        )
      ) {
        const instant = Date.parse(source);
        return Number.isFinite(instant) ? madridDateKey(instant) : null;
      }
      return `${match[1]}-${match[2]}-${match[3]}`;
    }

    function reviewDateKey(review) {
      return (
        publicationDateKey(review?.publishedAtDate) ||
        publicationDateKey(review?.publishAt)
      );
    }

    function normalizeAlias(value) {
      return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("es")
        .trim()
        .replace(/\s+/g, " ");
    }

    function normalizeAliases(value, path) {
      if (value === undefined) {
        return [];
      }
      if (!Array.isArray(value)) {
        fail(path, "debe ser una lista de textos");
      }

      const aliases = [];
      const seen = new Set();
      for (let index = 0; index < value.length; index += 1) {
        const alias = requireText(value[index], `${path}[${index}]`);
        const key = normalizeAlias(alias);
        if (!seen.has(key)) {
          seen.add(key);
          aliases.push(alias);
        }
      }
      return aliases;
    }

    function addUniqueAliases(target, additions) {
      const seen = new Set(target.map(normalizeAlias));
      for (const alias of additions) {
        const key = normalizeAlias(alias);
        if (!seen.has(key)) {
          seen.add(key);
          target.push(alias);
        }
      }
    }

    function assertConfigStructure(input) {
      let nodes = 0;
      function visit(value, depth) {
        assertImportLimit("configDepth", depth);
        nodes += 1;
        assertImportLimit("configNodes", nodes);
        if (value !== null && typeof value === "object") {
          for (const key of Object.keys(value)) {
            visit(value[key], depth + 1);
          }
        }
      }
      visit(input, 0);
    }

    function assertPeopleLimits(people) {
      assertImportLimit("configPeople", people.length);
      let aliases = 0;
      for (const person of people) {
        if (Array.isArray(person?.aliases)) {
          aliases += person.aliases.length;
          assertImportLimit("configAliases", aliases);
        }
      }
    }

    function stableCopy(value) {
      if (Array.isArray(value)) {
        return value.map(stableCopy);
      }
      if (!isRecord(value)) {
        return value;
      }
      return Object.fromEntries(
        Object.keys(value)
          .sort()
          .map((key) => [key, stableCopy(value[key])]),
      );
    }

    function parseInput(input) {
      if (typeof input !== "string") {
        return requireRecord(input, "config");
      }
      importTextBytes(input, "configBytes");
      try {
        return requireRecord(JSON.parse(input), "config");
      } catch (error) {
        if (error instanceof ConfigValidationError) {
          throw error;
        }
        throw new ConfigValidationError(`JSON no válido: ${error.message}`, {
          kind: "configJson",
          detail: error.message,
        });
      }
    }

    // Explicit stable identifier conflicts take precedence over any match.
    function sameStoreIdentity(left, right, requireStable = false) {
      if (!left || !right) {
        return false;
      }
      let shared = false;
      let leftStable = false;
      let rightStable = false;
      for (const key of ["placeId", "cid"]) {
        const a = String(left[key] ?? "").trim();
        const b = String(right[key] ?? "").trim();
        leftStable ||= Boolean(a);
        rightStable ||= Boolean(b);
        if (a && b) {
          if (a !== b) {
            return false;
          }
          shared = true;
        }
      }
      if (shared) {
        return true;
      }
      if (
        (leftStable && rightStable) ||
        (requireStable && (leftStable || rightStable))
      ) {
        return false;
      }
      const id = normalizeIdentifier(left.id);
      return Boolean(id && id === normalizeIdentifier(right.id));
    }

    function normalizeStore(value) {
      const store = requireRecord(value, "store");
      const normalized = { id: requireText(store.id, "store.id") };
      for (const key of ["placeId", "cid", "title", "address"]) {
        const text = optionalText(store[key], `store.${key}`);
        if (text !== undefined) {
          normalized[key] = text;
        }
      }
      return normalized;
    }

    function normalizeGoals(value) {
      const goals = value === undefined ? {} : requireRecord(value, "goals");
      return {
        store_reviews_per_month: goal(
          goals.store_reviews_per_month,
          DEFAULT_STORE_GOAL,
          "goals.store_reviews_per_month",
        ),
        salesperson_default_reviews_per_month: goal(
          goals.salesperson_default_reviews_per_month,
          DEFAULT_SALESPERSON_GOAL,
          "goals.salesperson_default_reviews_per_month",
        ),
      };
    }

    function normalizeSalesperson(value, index, defaultGoal) {
      const path = `salespeople[${index}]`;
      const person = requireRecord(value, path);
      const status = requireText(person.status, `${path}.status`);
      if (!VALID_STATUSES.has(status)) {
        fail(`${path}.status`, `estado no válido: ${status}`);
      }

      const normalized = {
        id: requireText(person.id, `${path}.id`),
        name: requireText(person.name, `${path}.name`),
        status,
      };
      const aliases = normalizeAliases(person.aliases, `${path}.aliases`);
      if (aliases.length > 0) {
        normalized.aliases = aliases;
      }

      if (status === "active") {
        if (
          person.show_in_ranking !== undefined &&
          typeof person.show_in_ranking !== "boolean"
        ) {
          fail(`${path}.show_in_ranking`, "debe ser true o false");
        }
        normalized.show_in_ranking = person.show_in_ranking ?? true;
        normalized.goal_reviews_per_month = goal(
          person.goal_reviews_per_month,
          defaultGoal,
          `${path}.goal_reviews_per_month`,
        );
        if (person.merged_into !== undefined) {
          fail(
            `${path}.merged_into`,
            "solo se permite en comerciales ignorados",
          );
        }
        return normalized;
      }

      if (person.show_in_ranking !== undefined) {
        fail(
          `${path}.show_in_ranking`,
          "no se permite en comerciales ignorados",
        );
      }
      if (person.goal_reviews_per_month !== undefined) {
        fail(
          `${path}.goal_reviews_per_month`,
          "no se permite en comerciales ignorados",
        );
      }
      const mergedInto = optionalText(
        person.merged_into,
        `${path}.merged_into`,
      );
      if (mergedInto !== undefined) {
        normalized.merged_into = mergedInto;
      }
      return normalized;
    }

    function validateMerges(salespeople) {
      const byId = new Map(salespeople.map((person) => [person.id, person]));

      for (const source of salespeople) {
        if (source.merged_into === source.id) {
          fail(
            `salespeople.${source.id}.merged_into`,
            "no puede apuntar al propio comercial",
          );
        }
      }

      for (const source of salespeople) {
        const visited = new Set();
        let current = source;
        while (current?.merged_into) {
          if (visited.has(current.id)) {
            fail(
              `salespeople.${source.id}.merged_into`,
              "se ha detectado un ciclo de fusiones",
            );
          }
          visited.add(current.id);
          current = byId.get(current.merged_into);
        }
      }

      for (const source of salespeople) {
        if (!source.merged_into) {
          continue;
        }
        const target = byId.get(source.merged_into);
        if (!target) {
          fail(
            `salespeople.${source.id}.merged_into`,
            "el comercial destino no existe",
          );
        }
        // An existing group may be ignored as a whole. New merges still
        // require an active target in DashboardConfig; chains remain invalid.
        if (target.merged_into) {
          fail(
            `salespeople.${source.id}.merged_into`,
            "el comercial destino no puede estar fusionado",
          );
        }
      }
    }

    function applyMerges(salespeople) {
      const byId = new Map(salespeople.map((person) => [person.id, person]));
      for (const source of salespeople) {
        if (!source.merged_into) {
          continue;
        }
        const target = byId.get(source.merged_into);
        target.aliases ??= [];
        addUniqueAliases(target.aliases, [
          ...(source.aliases ?? []),
          source.name,
        ]);
        delete source.aliases;
      }
    }

    function orderSalesperson(person) {
      const ordered = {
        id: person.id,
        name: person.name,
        status: person.status,
      };
      if (person.aliases !== undefined) {
        ordered.aliases = person.aliases;
      }
      if (person.status === "active") {
        ordered.show_in_ranking = person.show_in_ranking;
        ordered.goal_reviews_per_month = person.goal_reviews_per_month;
      } else if (person.merged_into !== undefined) {
        ordered.merged_into = person.merged_into;
      }
      return ordered;
    }

    function normalizeAcquisition(value) {
      const preferences = requireRecord(value, "acquisition");
      const { days, maxReviews, budget } = preferences;
      if (
        !Number.isInteger(days) ||
        days < 1 ||
        days > 365 ||
        !Number.isInteger(maxReviews) ||
        maxReviews < 1 ||
        maxReviews > 5000 ||
        !Number.isFinite(budget) ||
        budget < 0.01 ||
        budget > 10
      ) {
        fail("acquisition", "periodo, máximo o presupuesto no válido");
      }
      return { days, maxReviews, budget };
    }

    function validateAndNormalizeConfig(input) {
      const config = parseInput(input);
      assertConfigStructure(config);
      if (config.schema_version !== SCHEMA_VERSION) {
        fail("schema_version", `debe ser ${SCHEMA_VERSION}`);
      }
      if (config.config_type !== CONFIG_TYPE) {
        fail("config_type", `debe ser ${CONFIG_TYPE}`);
      }

      const store = normalizeStore(config.store);
      const goals = normalizeGoals(config.goals);
      if (!Array.isArray(config.salespeople)) {
        fail("salespeople", "debe ser una lista");
      }
      assertPeopleLimits(config.salespeople);
      const salespeople = config.salespeople.map((person, index) =>
        normalizeSalesperson(
          person,
          index,
          goals.salesperson_default_reviews_per_month,
        ),
      );
      const ids = new Set();
      for (const person of salespeople) {
        if (ids.has(person.id)) {
          fail("salespeople", `id duplicado: ${person.id}`);
        }
        ids.add(person.id);
      }

      validateMerges(salespeople);
      applyMerges(salespeople);
      assertPeopleLimits(salespeople);
      const orderedSalespeople = salespeople.map(orderSalesperson);

      const normalized = {
        schema_version: SCHEMA_VERSION,
        config_type: CONFIG_TYPE,
        store,
        goals,
        salespeople: orderedSalespeople,
      };
      if (config.ui_locale !== undefined) {
        normalized.ui_locale = normalizeLocale(config.ui_locale);
      }
      if (config.theme_id !== undefined) {
        normalized.theme_id = normalizeThemeId(config.theme_id);
      }
      const logo = normalizeLogoDataUrl(config.logo_data_url);
      if (logo !== undefined) {
        normalized.logo_data_url = logo;
      }
      if (config.acquisition !== undefined) {
        normalized.acquisition = normalizeAcquisition(config.acquisition);
      }
      if (config.metadata !== undefined) {
        normalized.metadata = stableCopy(
          requireRecord(config.metadata, "metadata"),
        );
      }
      // Export uses the same representation and must remain importable.
      importTextBytes(
        JSON.stringify(normalized, null, 2) + "\n",
        "configBytes",
      );
      return normalized;
    }

    function parseConfig(input) {
      return validateAndNormalizeConfig(input);
    }

    function exportConfig(input) {
      return `${JSON.stringify(validateAndNormalizeConfig(input), null, 2)}\n`;
    }

    return Object.freeze({
      CONFIG_TYPE,
      ConfigValidationError,
      IMPORT_LIMITS,
      assertImportLimit,
      assertReviewFileBatch,
      importTextBytes,
      readImportFile,
      DEFAULT_SALESPERSON_GOAL,
      DEFAULT_STORE_GOAL,
      SCHEMA_VERSION,
      THEME_IDS,
      LOCALES,
      normalizeLocale,
      exportConfig,
      normalizeThemeId,
      normalizeLogoDataUrl,
      logoRasterInfo,
      normalizeLogoFile,
      decodeLogoDataUrl,
      LOGO_UPLOAD_MAX_BYTES,
      LOGO_UPLOAD_MAX_DIMENSION,
      LOGO_MAX_BYTES,
      LOGO_MAX_DIMENSION,
      normalizeAlias,
      normalizeIdentifier,
      madridDateKey,
      reviewDateKey,
      parseConfig,
      sameStoreIdentity,
      validateAndNormalizeConfig,
    });
  },
);
