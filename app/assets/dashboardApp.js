(function exposeDashboardApp(root, factory) {
  const app = factory(
    root?.ConfigCodec,
    root?.DashboardConfig,
    root?.DashboardAnalytics,
    root?.ReleaseMetadata,
    root?.StoreGenerator,
    root?.ApifyReviewImporter,
    root?.ApifyProvider,
    root?.DashboardI18n,
  );
  if (typeof module === "object" && module.exports) {
    module.exports = factory(
      require("./configCodec.js"),
      require("./dashboardConfig.js"),
      require("./dashboardAnalytics.js"),
      require("./releaseMetadata.js"),
      require("./storeGenerator.js"),
      require("./apifyReviewImporter.js"),
      require("./apifyProvider.js"),
      require("./dashboardI18n.js"),
    );
  }
  if (root) {
    root.DashboardApp = app;
  }
})(
  typeof globalThis === "object" ? globalThis : this,
  function createDashboardApp(
    ConfigCodec,
    DashboardConfig,
    DashboardAnalytics,
    ReleaseMetadata,
    StoreGenerator,
    ApifyReviewImporter,
    ApifyProvider,
    DashboardI18n,
  ) {
    // Decorative tokens only. Semantic KPI and alert colors stay fixed.
    const THEMES = Object.freeze({
      blue: Object.freeze({
        accent: "#60a5fa",
        gradient: "#bfdbfe",
        ink: "#172554",
        soft: "#dbeafe",
        text: "#1e40af",
        stars: "#1d4ed8",
        period: "#eff6ff",
        periodText: "#1e40af",
        highlight: "#f0f7ff",
      }),
      yellow: Object.freeze({
        accent: "#eab308",
        gradient: "#fef08a",
        ink: "#422006",
        soft: "#fef3c7",
        text: "#713f12",
        stars: "#854d0e",
        period: "#fef9c3",
        periodText: "#713f12",
        highlight: "#fffceb",
      }),
      green: Object.freeze({
        accent: "#4ade80",
        gradient: "#bbf7d0",
        ink: "#052e16",
        soft: "#dcfce7",
        text: "#166534",
        stars: "#166534",
        period: "#f0fdf4",
        periodText: "#166534",
        highlight: "#f2fcf5",
      }),
      "warm-orange": Object.freeze({
        accent: "#fb923c",
        gradient: "#fed7aa",
        ink: "#431407",
        soft: "#ffedd5",
        text: "#9a3412",
        stars: "#9a3412",
        period: "#fff7ed",
        periodText: "#9a3412",
        highlight: "#fff7ed",
      }),
      violet: Object.freeze({
        accent: "#c4b5fd",
        gradient: "#ddd6fe",
        ink: "#2e1065",
        soft: "#ede9fe",
        text: "#5b21b6",
        stars: "#6d28d9",
        period: "#f5f3ff",
        periodText: "#5b21b6",
        highlight: "#f5f3ff",
      }),
    });

    function themePalette(id) {
      return THEMES[ConfigCodec.normalizeThemeId(id)];
    }

    function applyTheme(root, id) {
      const palette = themePalette(id);
      for (const [key, value] of Object.entries(palette)) {
        root.style.setProperty("--theme-" + key, value);
      }
      return palette;
    }

    function requireDependencies() {
      if (
        !ConfigCodec ||
        !DashboardConfig ||
        !DashboardAnalytics ||
        !ReleaseMetadata ||
        !StoreGenerator ||
        !ApifyReviewImporter ||
        !ApifyProvider ||
        !DashboardI18n
      ) {
        throw new Error("El dashboard no contiene todos sus módulos internos");
      }
    }

    function escapeHtml(value) {
      return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
    }

    function reviewGoogleLinkMarkup(review, store, locale = "es-ES") {
      const tr = (key) => escapeHtml(DashboardI18n.t(locale, key));
      const url = StoreGenerator.googleReviewUrl(review, store);
      if (!url) {
        return `<div class="small muted">${tr("review.noLink")}</div>`;
      }
      return `<div class="small"><a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" title="${tr("review.linkTitle")}">${tr("review.link")}</a></div>`;
    }

    function number(value, digits = 0, locale = "es-ES") {
      if (value === null || value === undefined || !Number.isFinite(value)) {
        return "—";
      }
      return new Intl.NumberFormat(DashboardI18n.formatLocale(locale), {
        maximumFractionDigits: digits,
        minimumFractionDigits: digits,
      }).format(value);
    }

    function stars(value, locale = "es-ES") {
      return value === null ? "—" : `${number(value, 2, locale)}★`;
    }

    function starsLabel(value) {
      if (!Number.isInteger(value) || value < 1 || value > 5) {
        return "—";
      }
      return `${value}★`;
    }

    function invalidPublicationDateWarning(count, locale = "es-ES") {
      const validCount = Number.isInteger(count) && count > 0 ? count : 0;
      if (!validCount) {
        return "";
      }
      return DashboardI18n.t(
        locale,
        validCount === 1 ? "coverage.invalidOne" : "coverage.invalidMany",
        { count: number(validCount, 0, locale) },
      );
    }

    function displayDate(value, locale = "es-ES") {
      if (!value) {
        return DashboardI18n.t(locale, "review.noDate");
      }
      if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return value;
      }
      const date = new Date(value + "T00:00:00Z");
      if (
        !Number.isFinite(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value
      ) {
        return value;
      }
      return new Intl.DateTimeFormat(DashboardI18n.formatLocale(locale), {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "UTC",
      }).format(date);
    }

    function captureBadgesForDisplay(payload, locale = "es-ES") {
      const tr = (key, parameters) => DashboardI18n.t(locale, key, parameters);
      const capture = payload.capture;
      const summary = payload.consolidation_summary;
      const captureLabel =
        capture?.consolidation_mode === "consolidated"
          ? tr(
              capture.capture_count === 1
                ? "jpg.consolidatedOne"
                : "jpg.consolidated",
              { count: number(capture.capture_count, 0, locale) },
            )
          : capture?.source_file_name || tr("capture.local");
      const raw =
        capture?.capture_finished_at ||
        (capture?.coverage_unverified ? "" : capture?.sort_timestamp) ||
        "";
      let snapshotLabel = tr("jpg.snapshotMissing");
      if (raw) {
        const date = new Date(raw);
        if (Number.isFinite(date.getTime())) {
          snapshotLabel = tr("jpg.snapshot", {
            date: date.toLocaleString(DashboardI18n.formatLocale(locale), {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }),
          });
        }
      }
      const sourceLabel = summary
        ? tr(
            summary.current_review_count === 1
              ? "jpg.observedOne"
              : "jpg.observed",
            {
              count: number(summary.current_review_count, 0, locale),
              audit: number(
                summary.needs_review_count + summary.possible_disappeared_count,
                0,
                locale,
              ),
            },
          )
        : tr(
            payload.reviews.length === 1 ? "jpg.importedOne" : "jpg.imported",
            { count: number(payload.reviews.length, 0, locale) },
          );
      return { captureLabel, snapshotLabel, sourceLabel };
    }

    function auditMessageForDisplay(value, locale = "es-ES") {
      if (typeof value !== "string" || !value || locale === "es-ES") {
        return value;
      }
      const key = DashboardI18n.keys.find(
        (key) =>
          key.startsWith("audit.") && DashboardI18n.t("es-ES", key) === value,
      );
      if (key) {
        return DashboardI18n.t(locale, key);
      }
      const counts =
        /^(\d+) reseñas previas comparables; (\d+) posibles ausencias en esta actualización\. Cobertura no verificada\.$/.exec(
          value,
        );
      if (!counts) {
        return value;
      }
      const evaluated = Number(counts[1]);
      const flagged = Number(counts[2]);
      if (
        !Number.isSafeInteger(evaluated) ||
        !Number.isSafeInteger(flagged) ||
        flagged > evaluated
      ) {
        return value;
      }
      return DashboardI18n.t(locale, "audit.counts", {
        evaluated: number(evaluated, 0, locale),
        flagged: number(flagged, 0, locale),
      });
    }

    function omittedReviewIdCount(payload) {
      // The applied source list includes historical imports and does not
      // grow when a known source is replayed.
      const sourceCount = (payload.source_files || []).reduce(
        (total, source) => total + (source.missing_review_id_count || 0),
        0,
      );
      return Math.max(
        payload.capture?.missing_review_id_count || 0,
        sourceCount,
      );
    }

    function updatePreviewForDisplay(staged, locale = "es-ES") {
      const tr = (key, parameters) => DashboardI18n.t(locale, key, parameters);
      const format = (value) => number(value, 0, locale);
      const counts = staged.counts;
      const warning = staged.missingIdCount
        ? " " + tr("identity.omitted", { count: format(staged.missingIdCount) })
        : "";
      if (staged.previewKind === "history") {
        return (
          tr("update.historyPreview", {
            count: format(counts.files),
            added: format(counts.added),
            updated: format(counts.updated),
            repeated: format(counts.repeated),
          }) + warning
        );
      }
      return (
        tr("update.preview", {
          added: format(counts.added),
          changed: format(counts.changed),
          repeated: format(counts.repeated),
          retained: format(counts.retained),
          flagged: format(counts.flagged),
          diagnostic: auditMessageForDisplay(
            staged.payload.capture.absence_evaluation,
            locale,
          ),
          date: staged.previewDate || tr("update.unknownDate"),
        }) + warning
      );
    }

    function coverageNoticeForDisplay(analysis, locale) {
      if (analysis.coverage?.unverified) {
        return DashboardI18n.t(locale, "jpg.unverified");
      }
      return analysis.coverage?.covered === false
        ? DashboardI18n.t(locale, "coverage.partial")
        : "";
    }

    function comparisonNoticeForDisplay(analysis, locale = "es-ES") {
      const coverage = coverageNoticeForDisplay(analysis, locale);
      if (analysis.period.id === "all") return coverage;
      if (!analysis.previous?.available) {
        return [DashboardI18n.t(locale, "comparison.noneDetail"), coverage]
          .filter(Boolean)
          .join(" ");
      }
      return coverage ? DashboardI18n.t(locale, "comparison.unverified") : "";
    }

    function comparisonForDisplay(analysis, locale = "es-ES") {
      const tr = (key, parameters) => DashboardI18n.t(locale, key, parameters);
      const previous = analysis.previous;
      if (!previous?.available) {
        return {
          title: tr("comparison.none"),
          detail: tr("comparison.noneDetail"),
        };
      }
      let period = previous.label;
      if (analysis.period.id === DashboardAnalytics.DEFAULT_PERIOD_ID) {
        period = tr("comparison.last30");
      } else if (/^\d{4}-\d{2}-01$/.test(analysis.period.start || "")) {
        const start = new Date(analysis.period.start + "T00:00:00Z");
        start.setUTCMonth(start.getUTCMonth() - 1);
        period = DashboardI18n.periodLabel(locale, {
          id: "month:" + start.toISOString().slice(0, 7),
        });
      }
      const delta = (value, digits = 0) =>
        Number.isFinite(value)
          ? (value >= 0 ? "+" : "") + number(value, digits, locale)
          : "—";
      const detail = tr(
        previous.total === 1 ? "comparison.detailOne" : "comparison.detail",
        {
          count: number(previous.total, 0, locale),
          delta: delta(previous.total_delta),
          average: stars(previous.average_stars, locale),
          averageDelta:
            previous.average_stars_delta === null
              ? "—"
              : delta(previous.average_stars_delta, 2) + "★",
        },
      );
      return {
        title: tr("comparison.title", { period }),
        detail: [
          detail,
          comparisonNoticeForDisplay(analysis, locale),
          analysis.period.partial ? tr("comparison.partialMonth") : "",
        ]
          .filter(Boolean)
          .join(" "),
      };
    }

    function safeFilePart(value) {
      return (
        String(value ?? "")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()
          .replace(/[^a-z0-9_-]+/g, "-")
          .replace(/-+/g, "-")
          .replace(/^-|-$/g, "") || "sin-id"
      );
    }

    function rankingImageFileName(storeId, periodId) {
      return `ranking_tienda_${safeFilePart(storeId)}_${safeFilePart(periodId)}.jpg`;
    }

    function googleStoreMetrics(store) {
      return {
        total_reviews: store?.reviewsCount ?? store?.totalReviewsGoogle ?? null,
        total_score: store?.totalScore ?? store?.totalScoreGoogle ?? null,
      };
    }

    function reviewMatchesFilter(review, filter) {
      switch (filter) {
        case "all":
          return true;
        case "computable":
          return review.computable === true;
        case "excluded_all":
          return (
            review.computable === false ||
            ["multiple", "outside_ranking"].includes(review.classification)
          );
        case "excluded_edited":
          return review.computable === false && Boolean(review.is_edited);
        case "excluded_other":
          return review.computable === false && !review.is_edited;
        case "historical":
          return Boolean(review.historical_only);
        case "low":
          return review.computable === true && review.stars <= 3;
        case "audit":
          return (
            Boolean(review.absence_review_capture_id) ||
            ["needs_review", "possible_disappeared"].includes(
              review.classification,
            )
          );
        default:
          return review.classification === filter;
      }
    }

    function summaryMetricsForDisplay(analysis, store, locale = "es-ES") {
      const tr = (key, parameters) => DashboardI18n.t(locale, key, parameters);
      const count = (filter) =>
        analysis.classified_reviews.filter((review) =>
          reviewMatchesFilter(review, filter),
        ).length;
      const exclusions = count("excluded_all");
      const reviewAuditCount = count("audit");
      const goalHint =
        analysis.store_goal === null
          ? tr("kpi.noGoal")
          : `${number(analysis.store_goal_percentage, 1, locale)}% · ${tr(`rank.band.${DashboardAnalytics.goalBand(analysis.store_goal_percentage)}`)} · ${number(analysis.store_goal, 0, locale)}`;
      const google = googleStoreMetrics(store);
      return [
        {
          label: tr("kpi.googleTotal"),
          value:
            google.total_reviews !== null
              ? number(google.total_reviews, 0, locale)
              : "—",
          hint: tr(
            google.total_reviews !== null
              ? "kpi.listing"
              : "kpi.googleUnavailable",
          ),
          className: google.total_reviews !== null ? "accent" : "",
        },
        {
          label: tr("kpi.googleScore"),
          value:
            google.total_score !== null
              ? stars(google.total_score, locale)
              : "—",
          hint: tr(
            google.total_score !== null
              ? "kpi.listing"
              : "kpi.googleUnavailable",
          ),
          className: "",
        },
        {
          label: tr("kpi.periodReviews"),
          value: number(analysis.total, 0, locale),
          hint: DashboardI18n.periodLabel(locale, analysis.period),
          className: google.total_reviews === null ? "accent" : "",
          filter: "computable",
        },
        {
          label: tr("kpi.periodRating"),
          value: stars(analysis.average_stars, locale),
          hint: analysis.coverage?.unverified
            ? tr("kpi.observed")
            : tr("kpi.allPeriod"),
          className: "",
        },
        {
          label: tr("kpi.storeGoal"),
          value:
            analysis.store_goal === null
              ? "—"
              : `${number(analysis.total, 0, locale)}/${number(analysis.store_goal, 0, locale)}`,
          hint: goalHint,
          className:
            analysis.store_goal === null
              ? ""
              : DashboardAnalytics.goalBand(analysis.store_goal_percentage),
        },
        {
          label: tr("identified"),
          value: number(count("identified"), 0, locale),
          hint: tr("kpi.one"),
          className: "",
          filter: "identified",
        },
        {
          label: tr("unidentified"),
          value: number(count("unidentified"), 0, locale),
          hint: tr("kpi.noName"),
          className: "",
          filter: "unidentified",
        },
        {
          label: tr("kpi.exclusions"),
          value: number(exclusions, 0, locale),
          hint: tr("kpi.exclusionsHint"),
          className: exclusions ? "warn" : "good",
          filter: "excluded_all",
        },
        {
          label: tr("kpi.low"),
          value: number(analysis.low_star_count, 0, locale),
          hint: tr("kpi.session"),
          className: analysis.low_star_count ? "danger" : "good",
          filter: "low",
        },
        {
          label: tr("kpi.audit"),
          value: number(reviewAuditCount, 0, locale),
          hint: tr("kpi.missing", {
            count: number(analysis.possible_disappeared_count, 0, locale),
          }),
          className: reviewAuditCount ? "warn" : "good",
          filter: "audit",
        },
      ];
    }

    function summaryRowSizes(count) {
      return Array.from({ length: Math.ceil(count / 5) }, (_, index) =>
        Math.min(5, count - index * 5),
      );
    }

    function summaryRows(cards) {
      let offset = 0;
      return summaryRowSizes(cards.length).map((size) => {
        const row = cards.slice(offset, offset + size);
        offset += size;
        return row;
      });
    }

    function rankingLegendItems(locale = "es-ES") {
      return [
        {
          band: "danger",
          label: DashboardI18n.t(locale, "rank.band.danger"),
          range: "<50%",
        },
        {
          band: "warn",
          label: DashboardI18n.t(locale, "rank.band.warn"),
          range: "50–79%",
        },
        {
          band: "near",
          label: DashboardI18n.t(locale, "rank.band.near"),
          range: "80–99%",
        },
        {
          band: "good",
          label: DashboardI18n.t(locale, "rank.band.good"),
          range: "100–119%",
        },
        {
          band: "excellent",
          label: DashboardI18n.t(locale, "rank.band.excellent"),
          range: "≥120%",
        },
      ];
    }

    function rankingImageLayout(rankingCount, summaryCount) {
      const canvasWidth = 1536;
      const margin = 48;
      const chipGap = 12;
      const chipWidth = (canvasWidth - margin * 2 - chipGap) / 2;
      const chipHeight = 36;
      const chips = Array.from({ length: 4 }, (_, index) => ({
        x: margin + (index % 2) * (chipWidth + chipGap),
        y: 211 + Math.floor(index / 2) * (chipHeight + 6),
        width: chipWidth,
        height: chipHeight,
      }));
      const headerHeight = 300;
      const periodY = 320;
      const periodHeight = 78;
      const summaryTitleY = 440;
      const kpiY = 466;
      const kpiRowSizes = summaryRowSizes(summaryCount);
      const kpiGap = 14;
      const kpiHeight = 132;
      const kpiRows = kpiRowSizes.length;
      const rankingTitleY =
        kpiY + kpiRows * kpiHeight + (kpiRows - 1) * kpiGap + 58;
      const columnHeaderY = rankingTitleY + 46;
      const columnHeaderHeight = 38;
      const rowHeight = 74;
      const visibleRows = Math.max(1, Math.min(rankingCount, 10));
      const tableBottom =
        columnHeaderY + columnHeaderHeight + visibleRows * rowHeight;
      const legendY = tableBottom + 42;
      const footerY = legendY + 126;
      const canvasHeight = footerY + 92;
      return {
        canvasWidth,
        canvasHeight,
        margin,
        headerHeight,
        chips,
        periodY,
        periodHeight,
        summaryTitleY,
        kpiY,
        kpiRowSizes,
        kpiGap,
        kpiHeight,
        kpiRows,
        rankingTitleY,
        columnHeaderY,
        columnHeaderHeight,
        rowHeight,
        tableBottom,
        legendY,
        footerY,
      };
    }

    function sortedConfigPeopleForDisplay(salespeople) {
      return [...salespeople].sort((a, b) => {
        const rankA =
          a.status === "active"
            ? a.show_in_ranking === false
              ? 1
              : 0
            : a.status === "ignored"
              ? a.merged_into
                ? 3
                : 2
              : 4;
        const rankB =
          b.status === "active"
            ? b.show_in_ranking === false
              ? 1
              : 0
            : b.status === "ignored"
              ? b.merged_into
                ? 3
                : 2
              : 4;
        if (rankA !== rankB) {
          return rankA - rankB;
        }
        const nameCompare = (a.name || a.id || "").localeCompare(
          b.name || b.id || "",
          "es",
          { sensitivity: "base" },
        );
        if (nameCompare !== 0) {
          return nameCompare;
        }
        return (a.id || "").localeCompare(b.id || "", "es", {
          sensitivity: "base",
        });
      });
    }

    // Encode identifiers without collisions or reliance on CSS escaping.
    function controlPrefix(kind, id) {
      const encoded = Array.from(String(id), (char) =>
        char.codePointAt(0).toString(16),
      ).join("-");
      return `${kind}-${encoded}`;
    }

    function reviewAssignmentMarkup(review, salespeople, locale = "es-ES") {
      const tr = (key) => escapeHtml(DashboardI18n.t(locale, key));
      if (!review.computable) {
        return "—";
      }
      const options = salespeople
        .filter((person) => person.status === "active")
        .map(
          (person) =>
            `<option value="${escapeHtml(person.id)}">${escapeHtml(person.name)}</option>`,
        )
        .join("");
      const prefix = controlPrefix("review", review.reviewId);
      return `<details class="review-correction" data-review-key="${prefix}"><summary id="${prefix}-summary">${tr("review.correct")}</summary><div class="assignment"><label for="${prefix}-person">${tr("review.existing")}</label><select id="${prefix}-person" name="${prefix}-person" data-assign-person><option value="">${tr("review.existing")}…</option>${options}</select><label for="${prefix}-alias">${tr("review.exactAlias")}</label><input id="${prefix}-alias" name="${prefix}-alias" data-assign-alias placeholder="${tr("review.exactAlias")}"><button id="${prefix}-assign" class="btn small-btn" data-action="assign-alias" type="button">${tr("review.addAlias")}</button><label for="${prefix}-new">${tr("dash.newStaff")}</label><input id="${prefix}-new" name="${prefix}-new" data-new-person placeholder="${tr("dash.newStaff")}"><button id="${prefix}-create" class="btn small-btn primary" data-action="create-from-review" type="button">${tr("review.create")}</button></div></details>`;
    }

    async function start(payload, runtimeSources) {
      requireDependencies();
      const initialSession = DashboardConfig.createSession(payload);
      const initialLogo = initialSession.config.logo_data_url
        ? await ConfigCodec.decodeLogoDataUrl(initialSession.config.logo_data_url)
        : null;
      let logoInvalid = Boolean(
        initialSession.config.logo_data_url && !initialLogo,
      );
      if (logoInvalid) delete initialSession.config.logo_data_url;
      const initialEnrichment = DashboardAnalytics.enrichConfigWithFallback(
        payload.reviews.filter((review) => !review.audit_status),
        initialSession.config,
      );
      const state = {
        analysis: null,
        autoDetectedIds: new Set(initialEnrichment.added_ids),
        config: initialEnrichment.config,
        payload,
        personMap: new Map(),
        periodId: DashboardAnalytics.DEFAULT_PERIOD_ID,
        reviewFilter: "all",
        search: "",
      };

      const reviewDrafts = new Map();
      const byId = (id) => document.getElementById(id);
      const tr = (key, parameters) =>
        DashboardI18n.t(state.config.ui_locale, key, parameters);
      const htmlTr = (key, parameters) => escapeHtml(tr(key, parameters));
      const formatNumber = (value, digits = 0) =>
        number(value, digits, state.config.ui_locale);
      let savedConfig = JSON.stringify(initialSession.config);
      let requestedConfig = null;
      let draftDirty = false;
      let importingConfig = false;
      let logoLoading = false;
      let logoDraft = state.config.logo_data_url;
      let logoDraftCanvas = initialLogo;
      let appliedLogo = initialLogo;
      let readingUpdate = false;
      let stagedUpdate = null;
      let updateFeedback = null;
      let rankingFeedback = null;
      let dataRevision = 0;
      let savedRevision = 0;
      let requestedRevision = null;
      let apiBusy = false;
      let apiCancelling = false;
      let apiAttempted = false;
      let apiUnresolved = false;
      let apiContext = null;
      let apiFeedback = null;
      let apiClient = null;
      let apiCancelRequested = false;

      function renderLogo() {
        const preview = byId("logo-preview");
        preview.hidden = !logoDraftCanvas;
        preview.width = logoDraftCanvas?.width || 1;
        preview.height = logoDraftCanvas?.height || 1;
        if (logoDraftCanvas) {
          preview.getContext("2d").drawImage(logoDraftCanvas, 0, 0);
        }
        const brand = byId("brand-logo");
        brand.hidden = !appliedLogo;
        byId("brand-mark").hidden = Boolean(appliedLogo);
        if (appliedLogo) {
          const scale = Math.min(
            140 / appliedLogo.width,
            42 / appliedLogo.height,
          );
          brand.width = Math.max(1, Math.round(appliedLogo.width * scale));
          brand.height = Math.max(1, Math.round(appliedLogo.height * scale));
          brand
            .getContext("2d")
            .drawImage(appliedLogo, 0, 0, brand.width, brand.height);
        } else {
          brand.width = 1;
          brand.height = 1;
        }
        byId("logo-status").textContent = logoInvalid
          ? tr("logo.invalid")
          : "";
        updateLogoControls();
      }

      function updateLogoControls() {
        const busy =
          logoLoading ||
          readingUpdate ||
          importingConfig ||
          logoLoading ||
          apiBusy ||
          apiCancelling ||
          Boolean(stagedUpdate);
        byId("logo-file").disabled = busy;
        byId("logo-remove").disabled = busy || !logoDraftCanvas;
      }

      function applyLogoConfig(config, canvas = logoDraftCanvas) {
        logoDraft = config.logo_data_url;
        appliedLogo = logoDraft ? canvas : null;
        logoDraftCanvas = appliedLogo;
      }

      async function changeLogo(file) {
        if (!file || byId("logo-file").disabled) return;
        logoLoading = true;
        logoInvalid = false;
        updateControls();
        try {
          const value = await ConfigCodec.normalizeLogoFile(file);
          const canvas = await ConfigCodec.decodeLogoDataUrl(value);
          if (!canvas) throw new Error("Invalid logo");
          logoDraft = value;
          logoDraftCanvas = canvas;
          markDraftDirty();
        } catch {
          logoInvalid = true;
        } finally {
          logoLoading = false;
          renderLogo();
          updateControls();
        }
      }

      function removeLogo() {
        if (byId("logo-remove").disabled) return;
        logoDraft = undefined;
        logoDraftCanvas = null;
        logoInvalid = false;
        markDraftDirty();
        renderLogo();
      }

      function renderReleaseInfo() {
        const info = DashboardI18n.releaseInfo(
          state.config.ui_locale,
          ReleaseMetadata.METADATA,
          ReleaseMetadata.formatFingerprint(),
        );
        byId("release-footer").textContent = info.footer;
        byId("build-badge").textContent = ReleaseMetadata.formatBuildLabel();
        byId("info-version").textContent = ReleaseMetadata.formatBuildLabel();
        byId("info-channel").textContent = info.channel;
        byId("info-fingerprint").textContent = info.fingerprint;
        const changes = byId("info-changes");
        changes.replaceChildren();
        for (const change of info.changes) {
          const item = document.createElement("li");
          item.textContent = change;
          changes.append(item);
        }
      }

      function renderRankingFeedback() {
        byId("ranking-status").textContent = rankingFeedback
          ? rankingFeedback()
          : "";
      }

      function setRankingFeedback(render) {
        rankingFeedback = render;
        renderRankingFeedback();
      }

      function personMap() {
        return state.personMap;
      }

      function personNames(ids) {
        const people = personMap();
        return ids.length
          ? ids.map((id) => people.get(id)?.name || id).join(", ")
          : "Sin identificar";
      }

      function setStatus(message, error = false) {
        for (const id of ["config-status", "review-status"]) {
          const element = byId(id);
          element.textContent = message;
          element.classList.toggle("error", error);
        }
      }

      function hasUnsavedChanges() {
        return (
          draftDirty ||
          dataRevision !== savedRevision ||
          JSON.stringify(state.config) !== savedConfig
        );
      }

      function updateSaveStatus() {
        byId("dashboard-save-status").textContent = hasUnsavedChanges()
          ? tr("status.unsaved")
          : tr("status.saved");
        byId("dashboard-save-confirm").hidden = requestedConfig === null;
      }

      function markDraftDirty() {
        draftDirty = true;
        requestedConfig = null;
        updateSaveStatus();
      }

      function saveDashboard() {
        if (
          importingConfig ||
          logoLoading ||
          readingUpdate ||
          stagedUpdate ||
          apiBusy ||
          apiCancelling
        ) {
          byId("dashboard-save-status").textContent = tr(
            "status.savePendingUpdate",
          );
          return;
        }
        const status = byId("dashboard-save-status");
        if (
          byId("new-person-name").value.trim() ||
          byId("new-person-aliases").value.trim()
        ) {
          status.textContent = tr("status.savePendingPerson");
          return;
        }
        if (!commitConfig(collectConfigDraft(), "")) {
          status.textContent = tr("status.saveInvalid");
          return;
        }
        try {
          const html = StoreGenerator.buildDashboardHtml(
            { ...payload, config: state.config },
            runtimeSources,
          );
          const blob = new Blob([html], { type: "text/html;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const link = byId("dashboard-save-link");
          link.href = url;
          link.download = StoreGenerator.dashboardFileName(payload.store.id);
          link.click();
          window.setTimeout(() => URL.revokeObjectURL(url), 1000);
          requestedConfig = JSON.stringify(state.config);
          requestedRevision = dataRevision;
          status.textContent = tr("status.saveRequested");
          byId("dashboard-save-confirm").hidden = false;
        } catch (error) {
          status.textContent = tr("status.saveError", {
            detail: diagnostic(error),
          });
        }
      }

      function confirmSavedDashboard() {
        if (
          requestedConfig === null ||
          draftDirty ||
          dataRevision !== requestedRevision ||
          JSON.stringify(state.config) !== requestedConfig
        ) {
          return;
        }
        savedConfig = requestedConfig;
        savedRevision = requestedRevision;
        requestedConfig = null;
        updateSaveStatus();
      }

      function confirmBlockedAliases(aliases) {
        const blocked = aliases.filter(DashboardAnalytics.isFallbackBlocked);
        if (!blocked.length) {
          return true;
        }
        return window.confirm(
          tr("status.aliasConfirm", { alias: blocked.join(", ") }),
        );
      }

      function renderPeriods() {
        const select = byId("period-select");
        const periods = DashboardAnalytics.availablePeriods(payload.reviews);
        select.replaceChildren();
        for (const period of periods) {
          const option = document.createElement("option");
          option.value = period.id;
          option.textContent = DashboardI18n.periodLabel(
            state.config.ui_locale,
            period,
          );
          select.append(option);
        }
        if (!periods.some((period) => period.id === state.periodId)) {
          state.periodId = DashboardAnalytics.DEFAULT_PERIOD_ID;
        }
        select.value = state.periodId;
      }

      function summaryCard(card) {
        const content = `<span class="kpi-label">${escapeHtml(card.label)}</span><strong>${escapeHtml(card.value)}</strong><span class="kpi-hint">${escapeHtml(card.hint)}</span>`;
        const body = card.filter
          ? `<button class="kpi-link" type="button" data-review-filter="${escapeHtml(card.filter)}">${content}</button>`
          : content;
        return `<article class="kpi ${card.className}">${body}</article>`;
      }

      function renderSummary() {
        const analysis = state.analysis;
        const cards = summaryMetricsForDisplay(
          analysis,
          payload.store,
          state.config.ui_locale,
        );
        byId("summary-grid").innerHTML = summaryRows(cards)
          .map(
            (row) =>
              `<div class="summary-row" style="--summary-columns:${row.length}">${row
                .map(summaryCard)
                .join("")}</div>`,
          )
          .join("");

        const coverage = analysis.coverage;
        const coverageNotice = byId("coverage-notice");
        const invalidDateWarning = invalidPublicationDateWarning(
          analysis.invalid_date_count,
          state.config.ui_locale,
        );
        coverageNotice.className = `notice ${coverage.covered && !invalidDateWarning ? "good" : "warn"}`;
        const coverageMessage = coverage.covered
          ? `<strong>${htmlTr("coverage.good")}</strong> ${htmlTr("coverage.goodDetail", { date: displayDate(coverage.data_start, state.config.ui_locale) })}`
          : `<strong>${htmlTr("coverage.partial")}</strong> ${htmlTr("coverage.partialDetail", { date: displayDate(coverage.recommended_start, state.config.ui_locale) })}`;
        coverageNotice.innerHTML = invalidDateWarning
          ? `${coverageMessage}<br><strong>${htmlTr("coverage.invalidTitle")}:</strong> ${escapeHtml(invalidDateWarning)}`
          : coverageMessage;

        if (payload.capture?.coverage_unverified) {
          coverageNotice.className = "notice warn";
          coverageNotice.textContent = tr("coverage.unverified");
          if (invalidDateWarning) {
            coverageNotice.textContent += " " + invalidDateWarning;
          }
        }
        const omittedIds = omittedReviewIdCount(payload);
        const legacyIds = payload.reviews.filter(
          (review) =>
            !review.reviewId || review.reviewIdSource === "local_hash",
        ).length;
        for (const [count, key] of [
          [omittedIds, "identity.omitted"],
          [legacyIds, "identity.legacy"],
        ]) {
          if (count) {
            coverageNotice.className = "notice warn";
            coverageNotice.textContent +=
              " " +
              tr(key, { count: number(count, 0, state.config.ui_locale) });
          }
        }
        const comparison = comparisonForDisplay(
          analysis,
          state.config.ui_locale,
        );
        byId("comparison-note").innerHTML = comparison.title
          ? `<strong>${escapeHtml(comparison.title)}:</strong> ${escapeHtml(comparison.detail)}`
          : escapeHtml(comparison.detail);

        const distribution = [5, 4, 3, 2, 1].map((rating) => {
          const count = analysis.classified_reviews.filter(
            (review) => review.computable && review.stars === rating,
          ).length;
          const percentage = analysis.total
            ? (count / analysis.total) * 100
            : 0;
          return `<div class="distribution-row"><span>${rating}★</span><div class="bar"><span style="width:${percentage}%"></span></div><strong>${formatNumber(count)}</strong></div>`;
        });
        byId("distribution").innerHTML = distribution.join("");
      }

      function goalPill(row) {
        const band = DashboardAnalytics.goalBand(row.goal_percentage);
        const label = htmlTr(`rank.band.${band}`);
        return `<span class="pill ${band}">${formatNumber(row.goal_percentage, 1)}% · ${label}</span>`;
      }

      function renderRanking() {
        const rows = state.analysis.ranking.map(
          (row, index) => `<tr>
            <td><strong>#${index + 1}</strong></td>
            <td><strong>${escapeHtml(row.name)}</strong><div class="small muted">${escapeHtml(row.id)}</div></td>
            <td><strong>${formatNumber(row.count)}</strong></td>
            <td>${formatNumber(row.previous_count)}</td>
            <td>${row.count_delta === null ? "—" : `${row.count_delta >= 0 ? "+" : ""}${formatNumber(row.count_delta)}`}</td>
            <td>${stars(row.average_stars, state.config.ui_locale)}</td>
            <td>${formatNumber(row.low_star_count)}</td>
            <td>${formatNumber(row.goal)}</td>
            <td>${goalPill(row)}</td>
          </tr>`,
        );
        byId("ranking-table").innerHTML =
          `<thead><tr><th>#</th><th>${htmlTr("rank.person")}</th><th>${htmlTr("reviews")}</th><th>${htmlTr("rank.previous")}</th><th>${htmlTr("rank.trend")}</th><th>${htmlTr("rank.average")}</th><th>≤3★</th><th>${htmlTr("rank.goal")}</th><th>${htmlTr("rank.status")}</th></tr></thead><tbody>${rows.join("") || `<tr><td colspan="9" class="empty">${htmlTr("rank.emptyHelp")}</td></tr>`}</tbody>`;
        const legend = rankingLegendItems(state.config.ui_locale)
          .map(
            (item) =>
              `<span class="pill ${item.band}">${escapeHtml(item.label)}</span> ${escapeHtml(item.range)}`,
          )
          .join(" · ");
        const comparisonNotice = comparisonNoticeForDisplay(
          state.analysis,
          state.config.ui_locale,
        );
        byId("ranking-legend").innerHTML =
          `<span>${htmlTr("rank.legend")}: ${legend}</span>${comparisonNotice ? `<br><span>${escapeHtml(comparisonNotice)}</span>` : ""}`;
      }

      function classificationLabel(review) {
        const labels = {
          excluded: "review.excluded",
          identified: "review.identified",
          multiple: "multiple",
          needs_review: "review.check",
          outside_ranking: "outside",
          possible_disappeared: "review.missing",
          unidentified: "unidentified",
        };
        const people = review.detected_ids.length
          ? personNames(review.detected_ids)
          : tr("unidentified");
        const className =
          review.classification === "identified"
            ? "green"
            : ["unidentified", "excluded", "needs_review"].includes(
                  review.classification,
                )
              ? "amber"
              : "black";
        const reason = review.exclusion_reason
          ? `<div class="small muted">${escapeHtml(auditMessageForDisplay(review.exclusion_reason, state.config.ui_locale))}</div>`
          : "";
        const absence = review.absence_review_message
          ? `<div class="small muted"><span class="pill amber">${htmlTr("review.check")}</span> ${escapeHtml(auditMessageForDisplay(review.absence_review_message, state.config.ui_locale))}</div>`
          : "";
        const historical = review.historical_only
          ? `<div class="small muted">${htmlTr("review.historical")}</div>`
          : "";
        return `<span class="pill ${className}">${htmlTr(labels[review.classification])}</span><div class="small">${escapeHtml(people)}</div>${reason}${absence}${historical}`;
      }

      function filteredReviews() {
        const query = state.search.trim().toLocaleLowerCase("es");
        return state.analysis.classified_reviews.filter((review) => {
          if (!reviewMatchesFilter(review, state.reviewFilter)) {
            return false;
          }
          if (!query) {
            return true;
          }
          return [
            review.text,
            review.textTranslated,
            personNames(review.detected_ids),
            review.date,
          ].some((value) =>
            String(value ?? "")
              .toLocaleLowerCase("es")
              .includes(query),
          );
        });
      }

      // Keep transient correction inputs across filtering and re-rendering.
      // They are not exported or committed until the user applies an action.
      function rememberReviewDrafts(table) {
        for (const row of table.querySelectorAll("[data-review-key]")) {
          const draft = {
            open: row.open,
            person: row.querySelector("[data-assign-person]").value,
            alias: row.querySelector("[data-assign-alias]").value,
            name: row.querySelector("[data-new-person]").value,
          };
          if (draft.open || draft.person || draft.alias || draft.name) {
            reviewDrafts.set(row.dataset.reviewKey, draft);
          } else {
            reviewDrafts.delete(row.dataset.reviewKey);
          }
        }
      }

      function restoreReviewDrafts(table) {
        for (const row of table.querySelectorAll("[data-review-key]")) {
          const draft = reviewDrafts.get(row.dataset.reviewKey);
          if (!draft) continue;
          row.open = draft.open;
          const person = row.querySelector("[data-assign-person]");
          person.value = draft.person;
          if (!person.value) person.value = "";
          row.querySelector("[data-assign-alias]").value = draft.alias;
          row.querySelector("[data-new-person]").value = draft.name;
        }
      }

      function renderReviews() {
        const table = byId("reviews-table");
        const focused = table.contains(document.activeElement)
          ? document.activeElement.id
          : "";
        rememberReviewDrafts(table);
        const rows = filteredReviews().map(
          (review) => `<tr>
            <td>${escapeHtml(displayDate(review.date, state.config.ui_locale))}</td>
            <td><span class="stars">${starsLabel(review.stars)}</span></td>
            <td>${classificationLabel(review)}</td>
            <td class="review-text">${escapeHtml(review.text || review.textTranslated || tr("review.noText"))}${reviewGoogleLinkMarkup(review, payload.store, state.config.ui_locale)}</td>
            <td>${reviewAssignmentMarkup(review, state.config.salespeople, state.config.ui_locale)}</td>
          </tr>`,
        );
        table.innerHTML = `<thead><tr><th>${htmlTr("review.date")}</th><th>${htmlTr("review.score")}</th><th>${htmlTr("review.assignment")}</th><th>${htmlTr("review.text")}</th><th>${htmlTr("review.correct")}</th></tr></thead><tbody>${rows.join("") || `<tr><td colspan="5" class="empty">${htmlTr("review.empty")}</td></tr>`}</tbody>`;
        restoreReviewDrafts(table);
        if (focused) {
          (byId(focused) || byId("review-filter")).focus({
            preventScroll: true,
          });
        }
        const pending = state.analysis.classified_reviews.filter(
          (review) => review.absence_review_capture_id,
        ).length;
        byId("review-result-count").textContent = tr("review.results", {
          count: formatNumber(rows.length),
          pending: formatNumber(pending),
        });
      }

      function renderAlerts() {
        const analysis = state.analysis;
        const unidentified = analysis.classified_reviews.filter(
          (review) => review.classification === "unidentified",
        ).length;
        const multiple = analysis.classified_reviews.filter(
          (review) => review.classification === "multiple",
        ).length;
        const provisional = analysis.classified_reviews.filter(
          (review) => review.absence_review_capture_id,
        ).length;
        const belowGoal = analysis.ranking.filter(
          (row) => row.count < row.goal,
        );
        byId("alerts-summary").innerHTML = [
          `<div class="notice ${analysis.low_star_count ? "bad" : "good"}"><strong>${htmlTr("alert.low")}:</strong> ${formatNumber(analysis.low_star_count)}</div>`,
          `<div class="notice ${unidentified ? "warn" : "good"}"><strong>${htmlTr("unidentified")}:</strong> ${formatNumber(unidentified)}</div>`,
          `<div class="notice ${multiple ? "warn" : "good"}"><strong>${htmlTr("multiple")}:</strong> ${formatNumber(multiple)}</div>`,
          `<div class="notice ${analysis.excluded_count ? "warn" : "good"}"><strong>${htmlTr("excluded")}:</strong> ${formatNumber(analysis.excluded_count)}</div>`,
          `<div class="notice ${analysis.possible_disappeared_count + analysis.needs_review_count ? "warn" : "good"}"><strong>${htmlTr("dash.audit")}:</strong> ${formatNumber(analysis.needs_review_count + analysis.possible_disappeared_count)}</div>`,
          `<div class="notice ${provisional ? "warn" : ""}"><strong>${htmlTr("alert.provisional")}:</strong> ${formatNumber(provisional)}<div class="small">${escapeHtml(auditMessageForDisplay(payload.capture?.absence_evaluation, state.config.ui_locale) || tr("alert.noEvaluation"))}</div></div>`,
          `<div class="notice ${belowGoal.length ? "warn" : "good"}"><strong>${htmlTr("alert.belowGoal")}:</strong> ${belowGoal.length ? belowGoal.map((row) => escapeHtml(row.name)).join(", ") : htmlTr("alert.none")}</div>`,
        ].join("");
        const lowRows = analysis.classified_reviews
          .filter((review) => review.computable && review.stars <= 3)
          .map(
            (review) =>
              `<tr><td>${escapeHtml(displayDate(review.date, state.config.ui_locale))}</td><td><span class="stars">${starsLabel(review.stars)}</span></td><td>${classificationLabel(review)}</td><td class="review-text">${escapeHtml(review.text || review.textTranslated || tr("review.noText"))}${reviewGoogleLinkMarkup(review, payload.store, state.config.ui_locale)}</td></tr>`,
          );
        byId("low-stars-table").innerHTML =
          `<thead><tr><th>${htmlTr("review.date")}</th><th>${htmlTr("review.score")}</th><th>${htmlTr("review.assignment")}</th><th>${htmlTr("review.text")}</th></tr></thead><tbody>${lowRows.join("") || `<tr><td colspan="4" class="empty">${htmlTr("alert.empty")}</td></tr>`}</tbody>`;
      }

      function aliasesText(person) {
        return (person.aliases ?? []).join(", ");
      }

      function renderConfig() {
        const table = byId("config-table");
        const focused = table.contains(document.activeElement)
          ? document.activeElement
          : null;
        const focusId = focused?.id;
        const focusedPerson =
          focused?.closest("tr[data-person]")?.dataset.person;
        byId("locale-select").value = ConfigCodec.normalizeLocale(
          state.config.ui_locale,
        );
        byId("theme-select").value = ConfigCodec.normalizeThemeId(
          state.config.theme_id,
        );
        byId("store-goal").value = state.config.goals.store_reviews_per_month;
        byId("default-person-goal").value =
          state.config.goals.salesperson_default_reviews_per_month;
        const activeTargets = state.config.salespeople.filter(
          (person) => person.status === "active",
        );
        const rows = sortedConfigPeopleForDisplay(state.config.salespeople).map(
          (person) => {
            const prefix = controlPrefix("person", person.id);
            const active = person.status === "active";
            const merged = Boolean(person.merged_into);
            const targets = activeTargets
              .filter((target) => target.id !== person.id)
              .map(
                (target) =>
                  `<option value="${escapeHtml(target.id)}">${escapeHtml(target.name)}</option>`,
              )
              .join("");
            const statePill = merged
              ? `<span class="pill black">${htmlTr("config.merged", { id: person.merged_into })}</span>`
              : active
                ? `<span class="pill green">${htmlTr(person.show_in_ranking === false ? "outside" : "config.ranked")}</span>`
                : `<span class="pill amber">${htmlTr("config.ignored")}</span>`;
            const detected = state.autoDetectedIds.has(person.id)
              ? `<span class="pill detected">${htmlTr("config.detected")}</span>`
              : "";
            return `<tr data-person="${escapeHtml(person.id)}">
            <td><input id="${prefix}-name" name="${prefix}-name" data-field="name" value="${escapeHtml(person.name)}" aria-label="${htmlTr("config.nameOf", { name: person.name })}"><div class="small muted">${escapeHtml(person.id)} ${detected}</div></td>
            <td>${statePill}</td>
            <td><input id="${prefix}-aliases" name="${prefix}-aliases" data-field="aliases" value="${escapeHtml(aliasesText(person))}" aria-label="${htmlTr("config.aliasesOf", { name: person.name })}" ${merged ? "disabled" : ""}></td>
             <td>${active ? `<label class="check"><input id="${prefix}-ranking" name="${prefix}-ranking" data-field="ranking" type="checkbox" ${person.show_in_ranking === false ? "" : "checked"}> ${htmlTr("config.include")}</label>` : "—"}</td>
            <td>${active ? `<input id="${prefix}-goal" name="${prefix}-goal" data-field="goal" type="number" min="0" value="${person.goal_reviews_per_month}" aria-label="${htmlTr("config.goalOf", { name: person.name })}">` : "—"}</td>
            <td class="row-actions">
              ${active ? `<button class="btn small-btn danger" id="${prefix}-ignore-person" data-action="ignore-person" type="button">${htmlTr("config.ignore")}</button>` : !merged ? `<button class="btn small-btn" id="${prefix}-reactivate-person" data-action="reactivate-person" type="button">${htmlTr("config.reactivate")}</button>` : ""}
              ${active && targets ? `<select id="${prefix}-merge-target" name="${prefix}-merge-target" data-field="merge-target" aria-label="${htmlTr("config.mergeOf", { name: person.name })}"><option value="">${htmlTr("config.mergeInto")}</option>${targets}</select><button class="btn small-btn danger" id="${prefix}-merge-person" data-action="merge-person" type="button">${htmlTr("config.merge")}</button>` : ""}
            </td>
          </tr>`;
          },
        );
        table.innerHTML = `<thead><tr><th>${htmlTr("rank.person")}</th><th>${htmlTr("rank.status")}</th><th>${htmlTr("config.aliases")}</th><th>${htmlTr("ranking")}</th><th>${htmlTr("rank.goal")}</th><th>${htmlTr("config.actions")}</th></tr></thead><tbody>${rows.join("") || `<tr><td colspan="6" class="empty">${htmlTr("config.empty")}</td></tr>`}</tbody>`;
        if (focusedPerson) {
          const target =
            byId(focusId) ||
            byId(`${controlPrefix("person", focusedPerson)}-name`) ||
            byId("apply-config");
          target.focus({ preventScroll: true });
        }
        byId("config-count").textContent = tr(
          state.config.salespeople.length === 1
            ? "config.countOne"
            : "config.count",
          { count: formatNumber(state.config.salespeople.length) },
        );
      }

      function recompute() {
        applyTheme(document.documentElement, state.config.theme_id);
        DashboardI18n.applyStatic(document, state.config.ui_locale);
        renderReleaseInfo();
        renderLogo();
        renderRankingFeedback();
        renderCaptureBadges();
        renderUpdateFeedback();
        renderApiFeedback();
        renderPeriods();
        state.personMap = new Map(
          state.config.salespeople.map((person) => [person.id, person]),
        );
        state.analysis = DashboardAnalytics.analyze({
          config: state.config,
          coverageUnverified: payload.capture?.coverage_unverified === true,
          periodId: state.periodId,
          reviews: payload.reviews,
        });
        renderSummary();
        renderRanking();
        renderReviews();
        renderAlerts();
        renderConfig();
      }

      function collectConfigDraft() {
        const readGoal = (input) =>
          input.value.trim() === "" ? Number.NaN : Number(input.value);
        const rows = document.querySelectorAll("tr[data-person]");
        const personMap = new Map();
        for (const row of rows) {
          const id = row.dataset.person;
          personMap.set(id, {
            name: row.querySelector('[data-field="name"]'),
            aliases: row.querySelector('[data-field="aliases"]'),
            goal: row.querySelector('[data-field="goal"]'),
            ranking: row.querySelector('[data-field="ranking"]'),
          });
        }
        return {
          ...state.config,
          logo_data_url: logoDraft,
          ...(state.config.ui_locale !== undefined ||
          byId("locale-select").value !== "es-ES"
            ? { ui_locale: byId("locale-select").value }
            : {}),
          ...(state.config.theme_id !== undefined ||
          byId("theme-select").value !== "blue"
            ? { theme_id: byId("theme-select").value }
            : {}),
          goals: {
            salesperson_default_reviews_per_month: readGoal(
              byId("default-person-goal"),
            ),
            store_reviews_per_month: readGoal(byId("store-goal")),
          },
          salespeople: state.config.salespeople.map((person) => {
            const fields = personMap.get(person.id);
            if (!fields) {
              return { ...person };
            }
            const updated = { ...person };
            if (fields.name) {
              updated.name = fields.name.value.trim();
            }
            if (fields.aliases && !fields.aliases.disabled) {
              updated.aliases = fields.aliases.value
                .split(",")
                .map((alias) => alias.trim())
                .filter(Boolean);
            }
            if (person.status === "active") {
              if (fields.ranking) {
                updated.show_in_ranking = fields.ranking.checked;
              }
              if (fields.goal) {
                updated.goal_reviews_per_month = readGoal(fields.goal);
              }
            }
            return updated;
          }),
        };
      }

      function commitConfig(draft, messageKey, parameters = {}) {
        if (logoLoading) return false;
        try {
          const config = ConfigCodec.parseConfig(draft);
          StoreGenerator.assertPayloadLimits({ ...payload, config });
          state.config = config;
          applyLogoConfig(config);
          draftDirty = false;
          requestedConfig = null;
          updateSaveStatus();
          setStatus(messageKey ? tr(messageKey, parameters) : "");
          recompute();
          return true;
        } catch (error) {
          setStatus(
            tr("status.applyError", { detail: diagnostic(error) }),
            true,
          );
          return false;
        }
      }

      function applyAllChanges() {
        commitConfig(collectConfigDraft(), "status.applied");
      }

      function rowForButton(button) {
        return button.closest("tr[data-person]");
      }

      function handlePersonAction(button) {
        const row = rowForButton(button);
        const personId = row?.dataset.person;
        const action = button.dataset.action;
        const mergeTarget =
          action === "merge-person"
            ? row.querySelector('[data-field="merge-target"]').value
            : null;
        if (!row || !personId) {
          return;
        }
        if (action === "merge-person" && !mergeTarget) {
          setStatus(tr("status.mergeTarget"), true);
          return;
        }
        if (!commitConfig(collectConfigDraft(), "")) {
          return;
        }
        const person = state.config.salespeople.find(
          (item) => item.id === personId,
        );
        if (!person) {
          return;
        }
        if (action === "ignore-person") {
          commitConfig(
            DashboardConfig.ignoreSalesperson(state.config, personId),
            "status.ignored",
            { name: person.name },
          );
        } else if (action === "reactivate-person") {
          commitConfig(
            DashboardConfig.reactivateSalesperson(state.config, personId),
            "status.reactivated",
            { name: person.name },
          );
        } else if (action === "merge-person") {
          commitConfig(
            DashboardConfig.mergeSalesperson(
              state.config,
              personId,
              mergeTarget,
            ),
            "status.merged",
            { name: person.name, target: mergeTarget },
          );
        }
      }

      function addPerson() {
        const nameInput = byId("new-person-name");
        const aliasesInput = byId("new-person-aliases");
        const name = nameInput.value.trim();
        if (!name) {
          setStatus(tr("status.personRequired"), true);
          return;
        }
        const aliases = aliasesInput.value
          .split(",")
          .map((alias) => alias.trim())
          .filter(Boolean);
        if (
          !aliases.some(
            (alias) =>
              ConfigCodec.normalizeAlias(alias) ===
              ConfigCodec.normalizeAlias(name),
          )
        ) {
          aliases.unshift(name);
        }
        if (!confirmBlockedAliases(aliases)) {
          setStatus(tr("status.aliasBlocked"), true);
          return;
        }
        try {
          const draft = ConfigCodec.parseConfig(collectConfigDraft());
          if (
            commitConfig(
              DashboardConfig.createSalespersonFromAlias(draft, {
                aliases,
                name,
              }),
              "status.personAdded",
              { name },
            )
          ) {
            nameInput.value = "";
            aliasesInput.value = "";
          }
        } catch (error) {
          setStatus(diagnostic(error), true);
        }
      }

      function finishReviewAssignment(reviewKey) {
        reviewDrafts.delete(reviewKey);
        const summary = byId(`${reviewKey}-summary`);
        if (!summary) {
          byId("review-filter").focus({ preventScroll: true });
          return;
        }
        const row = summary.parentElement;
        row.querySelector("[data-assign-person]").value = "";
        row.querySelector("[data-assign-alias]").value = "";
        row.querySelector("[data-new-person]").value = "";
        row.open = false;
        summary.focus({ preventScroll: true });
      }

      function handleReviewAssignment(button) {
        const container = button.closest("[data-review-key]");
        if (!container) {
          return;
        }
        const alias = container
          .querySelector("[data-assign-alias]")
          .value.trim();
        try {
          const draft = ConfigCodec.parseConfig(collectConfigDraft());
          if (button.dataset.action === "assign-alias") {
            const personId = container.querySelector(
              "[data-assign-person]",
            ).value;
            if (!personId || !alias) {
              throw new Error(tr("status.aliasRequired"));
            }
            if (!confirmBlockedAliases([alias])) {
              throw new Error(tr("status.aliasBlocked"));
            }
            if (
              commitConfig(
                DashboardConfig.addAliasToSalesperson(draft, personId, alias),
                "status.aliasAdded",
                { alias },
              )
            ) {
              finishReviewAssignment(container.dataset.reviewKey);
            }
          } else if (button.dataset.action === "create-from-review") {
            const name = container
              .querySelector("[data-new-person]")
              .value.trim();
            if (!name) {
              throw new Error(tr("status.personRequired"));
            }
            const aliases = alias ? [alias] : [name];
            if (!confirmBlockedAliases([name, ...aliases])) {
              throw new Error(tr("status.aliasBlocked"));
            }
            if (
              commitConfig(
                DashboardConfig.createSalespersonFromAlias(draft, {
                  aliases,
                  name,
                }),
                "status.personFromReview",
                { name },
              )
            ) {
              finishReviewAssignment(container.dataset.reviewKey);
            }
          }
        } catch (error) {
          setStatus(diagnostic(error), true);
        }
      }

      function drawRankingImage() {
        const summaryCards = summaryMetricsForDisplay(
          state.analysis,
          payload.store,
          state.config.ui_locale,
        );
        const rows = state.analysis.ranking.slice(0, 10);
        const layout = rankingImageLayout(rows.length, summaryCards.length);
        const canvas = document.createElement("canvas");
        canvas.width = layout.canvasWidth;
        canvas.height = layout.canvasHeight;
        const context = canvas.getContext("2d");
        if (!context) {
          throw new Error("Chrome no ha podido crear el lienzo del ranking");
        }
        const theme = themePalette(state.config.theme_id);
        const colors = {
          accent: theme.accent,
          black: "#111111",
          white: "#ffffff",
          gray: "#667085",
          headerMuted: "#c6c8ce",
          dark: "#111111",
          chip: "#292929",
          bg: "#f4f6f9",
          tableHeaderBg: "#f8f9fb",
          line: "#e2e7ef",
          footerText: "#475467",
          green: "#0b6b35",
          red: "#a32626",
        };
        const pillColors = {
          danger: { bg: "#ffe1df", text: "#a32626" },
          warn: { bg: "#ffead5", text: "#8a4b00" },
          near: { bg: "#fff4ad", text: "#745c00" },
          good: { bg: "#e6f6ec", text: "#176b3a" },
          excellent: { bg: "#cdeed9", text: "#0b5b2d" },
        };
        const kpiColors = {
          danger: "#fff1f0",
          warn: "#fff8e8",
          near: "#fffbdc",
          good: "#edf9f1",
          excellent: "#dff5e7",
        };

        function roundRect(ctx, x, y, width, height, radius) {
          ctx.beginPath();
          ctx.moveTo(x + radius, y);
          ctx.lineTo(x + width - radius, y);
          ctx.arcTo(x + width, y, x + width, y + radius, radius);
          ctx.lineTo(x + width, y + height - radius);
          ctx.arcTo(
            x + width,
            y + height,
            x + width - radius,
            y + height,
            radius,
          );
          ctx.lineTo(x + radius, y + height);
          ctx.arcTo(x, y + height, x, y + height - radius, radius);
          ctx.lineTo(x, y + radius);
          ctx.arcTo(x, y, x + radius, y, radius);
          ctx.closePath();
        }

        function ellipsize(text, maxWidth) {
          const value = String(text ?? "");
          if (context.measureText(value).width <= maxWidth) return value;
          let shortened = value;
          while (
            shortened.length > 1 &&
            context.measureText(`${shortened}…`).width > maxWidth
          ) {
            shortened = shortened.slice(0, -1);
          }
          return `${shortened}…`;
        }

        function drawChip(text, slot) {
          const { x, y, height } = slot;
          context.font = "15px Arial";
          const paddingX = 16;
          const width = Math.min(
            context.measureText(text).width + paddingX * 2,
            slot.width,
          );
          context.fillStyle = colors.chip;
          roundRect(context, x, y, width, height, 18);
          context.fill();
          context.fillStyle = colors.white;
          context.fillText(
            ellipsize(text, width - paddingX * 2),
            x + paddingX,
            y + 24,
          );
        }

        function drawKpiCard(card, column, row) {
          const innerWidth = canvas.width - layout.margin * 2;
          const itemsInRow = layout.kpiRowSizes[row];
          const columnWidth =
            (innerWidth - (itemsInRow - 1) * layout.kpiGap) / itemsInRow;
          const x = layout.margin + column * (columnWidth + layout.kpiGap);
          const y = layout.kpiY + row * (layout.kpiHeight + layout.kpiGap);

          if (card.className === "accent") {
            const gradient = context.createLinearGradient(
              x,
              y,
              x + columnWidth,
              y + layout.kpiHeight,
            );
            gradient.addColorStop(0, colors.accent);
            gradient.addColorStop(1, theme.gradient);
            context.fillStyle = gradient;
          } else {
            context.fillStyle = kpiColors[card.className] || colors.white;
          }
          roundRect(context, x, y, columnWidth, layout.kpiHeight, 16);
          context.fill();
          context.strokeStyle =
            card.className === "accent" ? colors.accent : colors.line;
          context.lineWidth = 1;
          context.stroke();

          context.fillStyle =
            card.className === "accent" ? theme.ink : colors.gray;
          context.font = "14px Arial";
          context.fillText(
            ellipsize(card.label, columnWidth - 32),
            x + 16,
            y + 28,
          );
          context.fillStyle = colors.black;
          context.font = "700 30px Arial";
          context.fillText(
            ellipsize(card.value, columnWidth - 32),
            x + 16,
            y + 67,
          );
          context.fillStyle =
            card.className === "accent" ? theme.ink : colors.gray;
          context.font = "13px Arial";
          const hint = String(card.hint || "");
          const words = hint.split(/\s+/);
          const lines = [];
          let line = "";
          for (const word of words) {
            const candidate = line ? line + " " + word : word;
            if (context.measureText(candidate).width <= columnWidth - 32) {
              line = candidate;
            } else {
              if (line) lines.push(line);
              line = word;
              if (lines.length === 1) break;
            }
          }
          if (line && lines.length < 2) lines.push(line);
          lines.slice(0, 2).forEach((hintLine, lineIndex) => {
            context.fillText(
              ellipsize(hintLine, columnWidth - 32),
              x + 16,
              y + 96 + lineIndex * 17,
            );
          });
        }

        context.fillStyle = colors.bg;
        context.fillRect(0, 0, canvas.width, canvas.height);

        // Dashboard-style dark header.
        context.fillStyle = colors.dark;
        context.fillRect(0, 0, canvas.width, layout.headerHeight);
        let brandTextX = 112;
        if (appliedLogo) {
          const scale = Math.min(
            132 / appliedLogo.width,
            38 / appliedLogo.height,
          );
          const width = Math.max(1, Math.round(appliedLogo.width * scale));
          const height = Math.max(1, Math.round(appliedLogo.height * scale));
          context.fillStyle = colors.white;
          roundRect(context, 48, 32, width + 8, 46, 6);
          context.fill();
          context.drawImage(appliedLogo, 52, 55 - height / 2, width, height);
          brandTextX = 48 + width + 26;
        } else {
          context.fillStyle = colors.accent;
          roundRect(context, 48, 32, 46, 46, 8);
          context.fill();
          context.fillStyle = colors.black;
          context.font = "700 28px Arial";
          context.fillText("+", 62, 65);
        }
        context.fillStyle = colors.white;
        context.font = "700 18px Arial";
        context.fillText(tr("dash.brand"), brandTextX, 62);

        context.font = "700 50px Arial";
        context.fillText(
          ellipsize(payload.store.title || payload.store.id, canvas.width - 96),
          48,
          139,
        );
        context.fillStyle = colors.headerMuted;
        context.font = "17px Arial";
        context.fillText(
          ellipsize(
            payload.store.address || `ID: ${payload.store.id}`,
            canvas.width - 96,
          ),
          48,
          178,
        );

        const snapshotRaw =
          payload.capture?.capture_finished_at ||
          (payload.capture?.coverage_unverified
            ? ""
            : payload.capture?.sort_timestamp) ||
          "";
        let snapshotLabel = tr("jpg.snapshotMissing");
        if (snapshotRaw) {
          const snapshotDate = new Date(snapshotRaw);
          if (!Number.isNaN(snapshotDate.getTime())) {
            snapshotLabel = tr("jpg.snapshot", {
              date: snapshotDate.toLocaleString(
                DashboardI18n.formatLocale(state.config.ui_locale),
                {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                },
              ),
            });
          }
        }
        const captureLabel =
          payload.capture?.consolidation_mode === "consolidated"
            ? tr(
                payload.capture.capture_count === 1
                  ? "jpg.consolidatedOne"
                  : "jpg.consolidated",
                { count: formatNumber(payload.capture.capture_count) },
              )
            : tr("jpg.localSource");
        const sourceLabel = payload.consolidation_summary
          ? tr(
              payload.consolidation_summary.current_review_count === 1
                ? "jpg.observedOne"
                : "jpg.observed",
              {
                count: formatNumber(
                  payload.consolidation_summary.current_review_count,
                ),
                audit: formatNumber(
                  payload.consolidation_summary.needs_review_count +
                    payload.consolidation_summary.possible_disappeared_count,
                ),
              },
            )
          : tr(
              payload.reviews.length === 1 ? "jpg.importedOne" : "jpg.imported",
              { count: formatNumber(payload.reviews.length) },
            );
        const chipLabels = [
          captureLabel,
          snapshotLabel,
          sourceLabel,
          coverageNoticeForDisplay(state.analysis, state.config.ui_locale) ||
            tr("jpg.localSession"),
        ];
        chipLabels.forEach((chipLabel, index) => {
          drawChip(chipLabel, layout.chips[index]);
        });

        // Static report context: readable as a report, not a fake control.
        context.fillStyle = colors.white;
        roundRect(
          context,
          layout.margin,
          layout.periodY,
          canvas.width - layout.margin * 2,
          layout.periodHeight,
          18,
        );
        context.fill();
        context.strokeStyle = colors.line;
        context.stroke();
        context.fillStyle = colors.black;
        context.font = "700 18px Arial";
        context.fillText(
          tr("period.report"),
          layout.margin + 20,
          layout.periodY + 48,
          168,
        );

        context.fillStyle = theme.period;
        roundRect(
          context,
          layout.margin + 208,
          layout.periodY + 15,
          300,
          48,
          24,
        );
        context.fill();
        context.fillStyle = theme.periodText;
        context.font = "700 16px Arial";
        context.fillText(
          ellipsize(
            DashboardI18n.periodLabel(
              state.config.ui_locale,
              state.analysis.period,
            ),
            260,
          ),
          layout.margin + 228,
          layout.periodY + 46,
        );
        context.fillStyle = colors.gray;
        context.font = "14px Arial";
        context.fillText(
          state.analysis.period.id === "all"
            ? tr("period.goals")
            : !state.analysis.previous?.available
              ? tr("jpg.noComparison")
              : comparisonNoticeForDisplay(
                  state.analysis,
                  state.config.ui_locale,
                ) || tr("period.goals"),
          canvas.width - layout.margin - 340,
          layout.periodY + 47,
          340,
        );

        context.fillStyle = colors.black;
        context.font = "700 20px Arial";
        context.fillText(
          tr("jpg.summary"),
          layout.margin,
          layout.summaryTitleY,
        );

        summaryRows(summaryCards).forEach((row, rowIndex) => {
          row.forEach((card, column) => {
            drawKpiCard(card, column, rowIndex);
          });
        });

        context.fillStyle = colors.accent;
        roundRect(context, layout.margin, layout.rankingTitleY - 25, 6, 32, 3);
        context.fill();
        context.fillStyle = colors.black;
        context.font = "700 24px Arial";
        context.fillText(
          tr("dash.ranking"),
          layout.margin + 18,
          layout.rankingTitleY,
        );
        context.fillStyle = colors.gray;
        context.font = "14px Arial";
        const rankingMeta =
          state.analysis.ranking.length > rows.length
            ? tr("rank.top", {
                shown: formatNumber(rows.length),
                total: formatNumber(state.analysis.ranking.length),
              })
            : tr(
                state.analysis.ranking.length === 1
                  ? "rank.countOne"
                  : "rank.count",
                { count: formatNumber(state.analysis.ranking.length) },
              );
        context.fillText(
          rankingMeta,
          layout.margin + 18,
          layout.rankingTitleY + 24,
        );

        const tableX = layout.margin;
        const tableWidth = canvas.width - layout.margin * 2;
        context.fillStyle = colors.tableHeaderBg;
        context.fillRect(
          tableX,
          layout.columnHeaderY,
          tableWidth,
          layout.columnHeaderHeight,
        );
        context.font = "700 14px Arial";
        context.fillStyle = colors.gray;
        const col = {
          rank: tableX + 12,
          name: tableX + 76,
          count: tableX + 520,
          previous: tableX + 660,
          delta: tableX + 790,
          average: tableX + 920,
          low: tableX + 1060,
          goal: tableX + 1160,
          status: tableX + 1260,
        };
        context.fillText("#", col.rank, layout.columnHeaderY + 25);
        context.fillText(
          tr("rank.person"),
          col.name,
          layout.columnHeaderY + 25,
        );
        context.fillText(tr("reviews"), col.count, layout.columnHeaderY + 25);
        context.fillText(
          tr("rank.previous"),
          col.previous,
          layout.columnHeaderY + 25,
        );
        context.fillText(
          tr("rank.trend"),
          col.delta,
          layout.columnHeaderY + 25,
        );
        context.fillText(
          tr("rank.average"),
          col.average,
          layout.columnHeaderY + 25,
        );
        context.fillText("≤3★", col.low, layout.columnHeaderY + 25);
        context.fillText(tr("rank.goal"), col.goal, layout.columnHeaderY + 25);
        context.fillText(
          tr("rank.status"),
          col.status,
          layout.columnHeaderY + 25,
        );

        let y = layout.columnHeaderY + layout.columnHeaderHeight;
        rows.forEach((row, index) => {
          context.fillStyle =
            index === 0
              ? theme.highlight
              : index % 2 === 0
                ? colors.white
                : "#fafbfc";
          context.fillRect(tableX, y, tableWidth, layout.rowHeight);
          context.strokeStyle = colors.line;
          context.lineWidth = 0.5;
          context.beginPath();
          context.moveTo(tableX, y + layout.rowHeight);
          context.lineTo(tableX + tableWidth, y + layout.rowHeight);
          context.stroke();
          const rowMidY = y + 45;

          context.fillStyle = theme.text;
          context.font = "700 20px Arial";
          context.fillText(`#${index + 1}`, col.rank, rowMidY);
          context.fillStyle = colors.black;
          context.font = "700 20px Arial";
          context.fillText(
            ellipsize(row.name, col.count - col.name - 30),
            col.name,
            rowMidY - 4,
          );
          context.fillStyle = colors.gray;
          context.font = "13px Arial";
          context.fillText(
            ellipsize(row.id, col.count - col.name - 30),
            col.name,
            rowMidY + 18,
          );
          context.fillStyle = colors.black;
          context.font = "700 22px Arial";
          context.fillText(formatNumber(row.count), col.count + 10, rowMidY);
          context.fillStyle = colors.gray;
          context.font = "18px Arial";
          context.fillText(
            formatNumber(row.previous_count),
            col.previous + 10,
            rowMidY,
          );
          context.fillStyle =
            row.count_delta > 0
              ? colors.green
              : row.count_delta < 0
                ? colors.red
                : colors.gray;
          context.fillText(
            row.count_delta === null
              ? "—"
              : `${row.count_delta >= 0 ? "+" : ""}${formatNumber(row.count_delta)}`,
            col.delta + 10,
            rowMidY,
          );
          context.fillStyle = colors.black;
          context.fillText(
            row.average_stars === null
              ? "—"
              : `${formatNumber(row.average_stars, 2)}★`,
            col.average + 8,
            rowMidY,
          );
          context.fillStyle = colors.gray;
          context.fillText(
            formatNumber(row.low_star_count ?? 0),
            col.low + 10,
            rowMidY,
          );
          context.fillText(formatNumber(row.goal), col.goal + 10, rowMidY);

          const band = DashboardAnalytics.goalBand(row.goal_percentage);
          const label = tr(`rank.band.${band}`);
          const pill = pillColors[band] || pillColors.danger;
          const pillX = col.status - 4;
          const pillW = 176;
          const pillH = 32;
          context.fillStyle = pill.bg;
          roundRect(context, pillX, y + 20, pillW, pillH, 16);
          context.fill();
          context.fillStyle = pill.text;
          context.font = "700 14px Arial";
          const pillText = `${formatNumber(row.goal_percentage, 1)}% · ${label}`;
          const pillTextWidth = Math.min(
            context.measureText(pillText).width,
            pillW - 16,
          );
          context.fillText(
            pillText,
            pillX + (pillW - pillTextWidth) / 2,
            y + 41,
            pillW - 16,
          );
          y += layout.rowHeight;
        });

        if (!rows.length) {
          context.fillStyle = colors.white;
          context.fillRect(tableX, y, tableWidth, layout.rowHeight);
          context.fillStyle = colors.gray;
          context.font = "20px Arial";
          context.fillText(tr("rank.empty"), tableX + 16, y + 46);
        }

        // Same traffic-light legend shown below the HTML ranking.
        context.fillStyle = colors.black;
        context.font = "700 19px Arial";
        context.fillText(tr("rank.legendTitle"), layout.margin, layout.legendY);
        context.fillStyle = colors.gray;
        context.font = "14px Arial";
        context.fillText(
          tr("rank.legendNote"),
          layout.margin,
          layout.legendY + 24,
        );
        let legendX = layout.margin;
        const legendPillY = layout.legendY + 42;
        for (const item of rankingLegendItems(state.config.ui_locale)) {
          const itemColors = pillColors[item.band];
          const pillText = `${item.label}  ${item.range}`;
          context.font = "700 15px Arial";
          const pillWidth = context.measureText(pillText).width + 28;
          context.fillStyle = itemColors.bg;
          roundRect(context, legendX, legendPillY, pillWidth, 34, 17);
          context.fill();
          context.fillStyle = itemColors.text;
          context.fillText(pillText, legendX + 14, legendPillY + 22);
          legendX += pillWidth + 12;
        }

        context.fillStyle = colors.footerText;
        context.font = "14px Arial";
        context.fillText(tr("jpg.storeOnly"), layout.margin, layout.footerY);
        context.font = "700 15px Arial";
        context.fillText(
          DashboardI18n.releaseFooter(
            state.config.ui_locale,
            ReleaseMetadata.METADATA,
          ),
          layout.margin,
          layout.footerY + 28,
        );
        return canvas;
      }

      function downloadRankingJpeg() {
        try {
          const canvas = drawRankingImage();
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                setRankingFeedback(() => tr("jpg.downloadError"));
                return;
              }
              const objectUrl = URL.createObjectURL(blob);
              const link = byId("ranking-download");
              link.href = objectUrl;
              link.download = rankingImageFileName(
                payload.store.id,
                state.periodId,
              );
              link.click();
              const name = link.download;
              setRankingFeedback(() => tr("gen.downloaded", { name }));
              window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
            },
            "image/jpeg",
            0.92,
          );
        } catch (error) {
          setRankingFeedback(() => diagnostic(error));
        }
      }

      function exportConfig() {
        if (!commitConfig(collectConfigDraft(), "")) {
          return;
        }
        try {
          const text = DashboardConfig.exportConfigText(state.config);
          const blob = new Blob([text], {
            type: "application/json;charset=utf-8",
          });
          const objectUrl = URL.createObjectURL(blob);
          const link = byId("config-download");
          link.href = objectUrl;
          link.download = DashboardConfig.configFileName(payload.store.id);
          link.click();
          setStatus(tr("status.configExported", { file: link.download }));
          window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
        } catch (error) {
          setStatus(
            tr("status.configExportError", {
              detail: diagnostic(error),
            }),
            true,
          );
        }
      }

      async function importConfig(file) {
        if (
          !file ||
          importingConfig ||
          logoLoading ||
          readingUpdate ||
          stagedUpdate ||
          apiBusy ||
          apiCancelling
        ) {
          return;
        }
        importingConfig = true;
        byId("dashboard-save").disabled = true;
        byId("config-import").disabled = true;
        updateControls();
        try {
          const imported = DashboardConfig.parseForStore(
            await ConfigCodec.readImportFile(file, "configBytes"),
            payload.store,
          );
          const importedLogo = await ConfigCodec.decodeLogoDataUrl(
            imported.logo_data_url,
          );
          const invalidLogo = Boolean(
            imported.logo_data_url && !importedLogo,
          );
          if (invalidLogo) delete imported.logo_data_url;
          const enriched = DashboardAnalytics.enrichConfigWithFallback(
            payload.reviews.filter((review) => !review.audit_status),
            imported,
          );
          if (
            hasUnsavedChanges() &&
            !window.confirm(tr("status.configReplace"))
          ) {
            return;
          }
          StoreGenerator.assertPayloadLimits({
            ...payload,
            config: enriched.config,
          });
          state.config = enriched.config;
          applyLogoConfig(enriched.config, importedLogo);
          logoInvalid = invalidLogo;
          fillApiPreferences();
          draftDirty = false;
          requestedConfig = null;
          updateSaveStatus();
          state.autoDetectedIds = new Set(enriched.added_ids);
          setStatus(
            enriched.added_ids.length
              ? tr("status.configImportedDetected", {
                  count: formatNumber(enriched.added_ids.length),
                })
              : tr("status.configImported", { file: file.name }),
          );
          recompute();
        } catch (error) {
          setStatus(
            tr("status.configImportError", {
              detail: diagnostic(error),
            }),
            true,
          );
        } finally {
          importingConfig = false;
          byId("dashboard-save").disabled = false;
          byId("config-import").disabled = false;
          updateControls();
        }
      }

      function apiTarget() {
        const placeId = payload.store.placeId;
        if (
          typeof placeId === "string" &&
          /^(?:ChIJ|GhIJ)[A-Za-z0-9_-]{10,240}$/.test(placeId)
        ) {
          return placeId;
        }
        const cid = payload.store.cid;
        return typeof cid === "string" && /^\d+$/.test(cid)
          ? "https://www.google.com/maps?cid=" + cid
          : "";
      }

      function fillApiPreferences() {
        const prefs = state.config.acquisition;
        byId("api-target").value = apiTarget();
        if (!apiTarget()) {
          setApiFeedback(() => tr("api.unavailable"));
        }
        byId("api-days").value = prefs?.days ?? 90;
        byId("api-max").value = prefs?.maxReviews ?? 600;
        byId("api-budget").value = prefs?.budget ?? 0.75;
        byId("api-consent").checked = false;
      }

      function renderUpdateFeedback() {
        if (updateFeedback) {
          const parameters = { ...updateFeedback.parameters };
          if (Object.hasOwn(parameters, "detail")) {
            parameters.detail = diagnostic(parameters.detail);
          }
          byId("update-status").textContent = tr(
            updateFeedback.key,
            parameters,
          );
        }
        if (stagedUpdate) {
          byId("update-preview").textContent = updatePreviewForDisplay(
            stagedUpdate,
            state.config.ui_locale,
          );
        }
      }

      function setUpdateFeedback(key, parameters = {}) {
        updateFeedback = { key, parameters };
        renderUpdateFeedback();
      }

      function stageFile(file, preferences = null) {
        const captures = ApifyReviewImporter.importReviewFile(file);
        if (captures.length !== 1) {
          throw new Error(tr("update.oneStore"));
        }
        const candidate = StoreGenerator.stageIncrementalReviewUpdate(
          payload,
          captures[0],
        );
        if (candidate.replay) {
          byId("update-preview").hidden = true;
          setUpdateFeedback("update.replay");
          return;
        }
        stagedUpdate = {
          ...candidate,
          preferences,
          previewKind: "incremental",
          missingIdCount: captures[0].missing_review_id_count || 0,
          previewDate: captures[0].capture_finished_at,
        };
        byId("update-preview").hidden = false;
        setUpdateFeedback("update.pending");
      }

      function renderApiFeedback() {
        byId("api-status").textContent = apiFeedback ? apiFeedback() : "";
      }

      function diagnostic(message) {
        return DashboardI18n.diagnostic(state.config.ui_locale, message);
      }

      function setApiFeedback(render) {
        apiFeedback = render;
        renderApiFeedback();
      }

      async function acquireApi(resume) {
        if (
          apiBusy ||
          apiCancelling ||
          readingUpdate ||
          importingConfig ||
          logoLoading ||
          stagedUpdate ||
          (!resume && (apiAttempted || apiUnresolved))
        ) {
          return;
        }
        const status = byId("api-status");
        const progress = byId("api-progress");
        progress.removeAttribute("value");
        progress.hidden = false;
        setApiFeedback(() => tr(resume ? "api.checkRun" : "api.preflight"));
        apiBusy = true;
        apiCancelRequested = false;
        updateControls();
        try {
          const target = apiTarget();
          if (!target) {
            throw new Error(tr("api.targetMissing"));
          }
          apiClient = ApifyProvider.createClient(byId("api-token").value);
          byId("api-token").value = "";
          let id = byId("api-run").value.trim();
          let recovery = null;
          if (resume) {
            recovery = ApifyProvider.prepareRecovery(
              apiContext,
              id,
              apiUnresolved,
              apiAttempted,
              () => window.confirm(tr("api.confirmRecovery")),
            );
            if (!recovery) return;
          } else {
            const preferences = {
              days: Number(byId("api-days").value),
              maxReviews: Number(byId("api-max").value),
              budget: Number(byId("api-budget").value),
            };
            const options = {
              ...preferences,
              target,
              consent: byId("api-consent").checked,
            };
            ApifyProvider.createInput(options);
            if (!options.consent) {
              throw new Error(tr("api.consentRequired"));
            }
            ConfigCodec.parseConfig(collectConfigDraft());
            byId("api-run").value = "";
            setApiFeedback(() => tr("api.starting"));
            const started = await apiClient.start(
              options,
              (runId) => {
                apiContext.id = runId;
                apiContext.verified = true;
                byId("api-run").value = runId;
                updateControls();
              },
              (context) => {
                apiAttempted = true;
                apiUnresolved = true;
                apiContext = { ...context, id: null, preferences };
                updateControls();
              },
            );
            id = started.id;
          }
          const context = recovery || apiContext;
          apiUnresolved = true;
          const file = await apiClient.collect(id, {
            input: context.input,
            budget: context.budget,
            expectedAccountId: context.accountId,
            onProgress: (event) => {
              apiFeedback = () =>
                DashboardI18n.apiProgressMessage(state.config.ui_locale, event);
              ApifyProvider.renderProgress(
                progress,
                status,
                event,
                apiFeedback,
              );
            },
            onStatus: (value, terminal) => {
              if (!recovery || recovery.verified) {
                apiUnresolved = !terminal;
              }
              setApiFeedback(
                () =>
                  tr("api.runStatus", { status: value }) +
                  (resume && !terminal ? tr("api.cancelRemote") : ""),
              );
              updateControls();
            },
          });
          if (apiCancelRequested) {
            setApiFeedback(() => tr("api.cancelledResults"));
            return;
          }
          progress.removeAttribute("value");
          setApiFeedback(() => tr("api.validateUpdate"));
          stageFile(file, context.preferences);
          apiContext = { ...context, verified: true };
          apiUnresolved = false;
          setApiFeedback(() =>
            DashboardI18n.apiUpdateResult(state.config.ui_locale, file),
          );
        } catch (error) {
          if (apiClient?.hasUnresolvedRun?.()) apiUnresolved = true;
          setApiFeedback(() =>
            tr("api.keepRun", { detail: diagnostic(error) }),
          );
        } finally {
          apiBusy = false;
          apiClient = null;
          progress.hidden = true;
          progress.removeAttribute("value");
          byId("api-token").value = "";
          byId("api-consent").checked = false;
          updateControls();
        }
      }

      async function cancelApi() {
        if (
          !apiClient?.canCancel() ||
          apiCancelling ||
          !window.confirm(tr("api.confirmCancel"))
        ) {
          return;
        }
        apiCancelling = true;
        apiCancelRequested = true;
        updateControls();
        try {
          await apiClient.cancel();
          setApiFeedback(() => tr("api.cancelRequested"));
        } catch (error) {
          setApiFeedback(() => diagnostic(error));
        } finally {
          apiCancelling = false;
          updateControls();
        }
      }

      function updateControls() {
        const busy =
          readingUpdate ||
          importingConfig ||
          logoLoading ||
          apiBusy ||
          apiCancelling;
        updateLogoControls();
        byId("update-file").disabled = busy || Boolean(stagedUpdate);
        byId("history-files").disabled = busy || Boolean(stagedUpdate);
        byId("backup-export").disabled = busy || Boolean(stagedUpdate);
        byId("update-apply").disabled = !stagedUpdate || busy;
        byId("update-discard").disabled = !stagedUpdate || busy;
        byId("update-confirm-actions").hidden = !stagedUpdate;
        byId("config-import").disabled = busy || Boolean(stagedUpdate);
        for (const id of ["token", "days", "max", "budget", "consent", "run"]) {
          byId("api-" + id).disabled = busy || Boolean(stagedUpdate);
        }
        byId("api-start").disabled =
          busy ||
          Boolean(stagedUpdate) ||
          apiAttempted ||
          apiUnresolved ||
          !apiTarget();
        byId("api-resume").disabled =
          busy || Boolean(stagedUpdate) || !apiTarget();
        byId("api-cancel").disabled =
          !apiBusy || apiCancelling || !apiClient?.canCancel();
      }

      function discardUpdate() {
        stagedUpdate = null;
        byId("update-preview").hidden = true;
        setUpdateFeedback("update.discarded");
        setApiFeedback(null);
        updateControls();
      }

      async function readUpdate(file) {
        if (
          !file ||
          readingUpdate ||
          importingConfig ||
          logoLoading ||
          apiBusy ||
          apiCancelling ||
          stagedUpdate
        ) {
          return;
        }
        stagedUpdate = null;
        byId("update-preview").hidden = true;
        readingUpdate = true;
        updateControls();
        setUpdateFeedback("update.reading");
        try {
          stageFile({
            name: file.name,
            lastModified: file.lastModified,
            text: await ConfigCodec.readImportFile(file, "reviewFileBytes"),
          });
        } catch (error) {
          setUpdateFeedback("update.importError", { detail: error });
        } finally {
          readingUpdate = false;
          updateControls();
        }
      }

      async function readHistory(files) {
        if (
          !files.length ||
          readingUpdate ||
          importingConfig ||
          logoLoading ||
          apiBusy ||
          apiCancelling ||
          stagedUpdate
        ) {
          return;
        }
        readingUpdate = true;
        updateControls();
        setUpdateFeedback("update.historyReading");
        try {
          ConfigCodec.assertReviewFileBatch(files);
          const captures = [];
          let remaining = ConfigCodec.IMPORT_LIMITS.reviewRows;
          let totalBytes = 0;
          for (const file of files) {
            const text = await ConfigCodec.readImportFile(
              file,
              "reviewFileBytes",
            );
            totalBytes += ConfigCodec.importTextBytes(text, "reviewFileBytes");
            ConfigCodec.assertImportLimit("reviewBatchBytes", totalBytes);
            const imported = ApifyReviewImporter.importReviewFile(
              { name: file.name, lastModified: file.lastModified, text },
              remaining,
            );
            if (imported.length !== 1) {
              throw new Error(tr("update.historyOneStore"));
            }
            remaining -= imported[0].input_row_count;
            captures.push(imported[0]);
          }
          const candidate = StoreGenerator.stageHistoricalReviewImport(
            payload,
            captures,
          );
          stagedUpdate = {
            ...candidate,
            preferences: null,
            previewKind: "history",
            missingIdCount: candidate.missingIdCount,
          };
          byId("update-preview").hidden = false;
          setUpdateFeedback("update.historyPending");
        } catch (error) {
          setUpdateFeedback("update.historyError", { detail: error });
        } finally {
          readingUpdate = false;
          updateControls();
        }
      }

      function applyUpdate() {
        if (
          !stagedUpdate ||
          readingUpdate ||
          importingConfig ||
          logoLoading ||
          apiBusy ||
          apiCancelling
        ) {
          return;
        }
        if (
          byId("new-person-name").value.trim() ||
          byId("new-person-aliases").value.trim()
        ) {
          setUpdateFeedback("update.personPending");
          return;
        }
        try {
          const config = ConfigCodec.parseConfig({
            ...collectConfigDraft(),
            ...(stagedUpdate.preferences
              ? { acquisition: stagedUpdate.preferences }
              : {}),
          });
          const next = stagedUpdate.payload;
          if (
            !next.capture.capture_finished_at &&
            !window.confirm(tr("update.confirmUnknownDate"))
          ) {
            return;
          }
          const enriched = DashboardAnalytics.enrichConfigWithFallback(
            next.reviews.filter((review) => !review.audit_status),
            config,
          );
          // Validate before committing either data or commercial configuration.
          StoreGenerator.assertPayloadLimits({
            ...next,
            config: enriched.config,
          });
          DashboardAnalytics.analyze({
            config: enriched.config,
            coverageUnverified: next.capture.coverage_unverified === true,
            periodId: state.periodId,
            reviews: next.reviews,
          });
          Object.assign(payload, next);
          state.config = enriched.config;
          applyLogoConfig(enriched.config);
          fillApiPreferences();
          state.autoDetectedIds = new Set([
            ...state.autoDetectedIds,
            ...enriched.added_ids,
          ]);
          dataRevision += 1;
          draftDirty = false;
          requestedConfig = null;
          stagedUpdate = null;
          byId("update-preview").hidden = true;
          recompute();
          updateSaveStatus();
          setUpdateFeedback("update.applied");
          setApiFeedback(null);
        } catch (error) {
          setUpdateFeedback("status.applyError", { detail: error });
        } finally {
          updateControls();
        }
      }

      function exportReviews() {
        try {
          const text = StoreGenerator.exportCurrentReviews(payload);
          if (!text) {
            throw new Error(tr("update.noReviews"));
          }
          const blob = new Blob([text + "\n"], {
            type: "application/x-ndjson;charset=utf-8",
          });
          const url = URL.createObjectURL(blob);
          const link = byId("reviews-download");
          link.href = url;
          const id = StoreGenerator.safeStoreId(payload.store.id);
          const date = new Date().toISOString().slice(0, 10);
          link.download = `resenas_${id}_${date}.jsonl`;
          link.click();
          window.setTimeout(() => URL.revokeObjectURL(url), 1000);
          setUpdateFeedback("update.jsonlRequested");
        } catch (error) {
          setUpdateFeedback("update.exportError", { detail: error });
        }
      }

      function exportBackup() {
        if (
          readingUpdate ||
          importingConfig ||
          logoLoading ||
          apiBusy ||
          apiCancelling ||
          stagedUpdate
        ) {
          return;
        }
        if (
          byId("new-person-name").value.trim() ||
          byId("new-person-aliases").value.trim()
        ) {
          setUpdateFeedback("update.backupPendingPerson");
          return;
        }
        if (!commitConfig(collectConfigDraft(), "")) {
          setUpdateFeedback("update.backupInvalid");
          return;
        }
        try {
          const text = StoreGenerator.exportDashboardBackup({
            ...payload,
            config: state.config,
          });
          const blob = new Blob([text], {
            type: "application/json;charset=utf-8",
          });
          const url = URL.createObjectURL(blob);
          const link = byId("backup-download");
          const id = StoreGenerator.safeStoreId(payload.store.id);
          const date = new Date().toISOString().slice(0, 10);
          link.href = url;
          link.download = `copia_dashboard_${id}_${date}.json`;
          link.click();
          window.setTimeout(() => URL.revokeObjectURL(url), 1000);
          setUpdateFeedback("update.backupRequested");
        } catch (error) {
          setUpdateFeedback("update.backupError", { detail: error });
        }
      }

      function openTab(tabId) {
        for (const button of document.querySelectorAll("[data-tab]")) {
          const selected = button.dataset.tab === tabId;
          button.classList.toggle("active", selected);
          button.setAttribute("aria-selected", String(selected));
        }
        for (const panel of document.querySelectorAll("[data-panel]")) {
          panel.hidden = panel.dataset.panel !== tabId;
        }
      }

      byId("period-select").addEventListener("change", (event) => {
        const nextPeriod = event.target.value;
        if (draftDirty && !commitConfig(collectConfigDraft(), "")) {
          event.target.value = state.periodId;
          return;
        }
        state.periodId = nextPeriod;
        recompute();
      });
      byId("summary-grid").addEventListener("click", (event) => {
        const button = event.target.closest("button[data-review-filter]");
        if (!button) return;
        const filter = byId("review-filter");
        filter.value = button.dataset.reviewFilter;
        if (!filter.value) return;
        state.reviewFilter = filter.value;
        state.search = "";
        byId("review-search").value = "";
        renderReviews();
        openTab("reviews");
        filter.focus();
      });
      byId("review-filter").addEventListener("change", (event) => {
        state.reviewFilter = event.target.value;
        renderReviews();
      });
      byId("review-search").addEventListener("input", (event) => {
        state.search = event.target.value;
        renderReviews();
      });
      byId("api-start").addEventListener("click", () => acquireApi(false));
      byId("api-resume").addEventListener("click", () => acquireApi(true));
      byId("api-cancel").addEventListener("click", cancelApi);
      for (const id of ["token", "days", "max", "budget"]) {
        byId("api-" + id).addEventListener("input", () => {
          byId("api-consent").checked = false;
        });
      }
      byId("update-file").addEventListener("change", async (event) => {
        await readUpdate(event.target.files?.[0]);
        event.target.value = "";
      });
      byId("history-files").addEventListener("change", async (event) => {
        await readHistory(Array.from(event.target.files || []));
        event.target.value = "";
      });
      byId("update-apply").addEventListener("click", applyUpdate);
      byId("update-discard").addEventListener("click", discardUpdate);
      byId("reviews-export").addEventListener("click", exportReviews);
      byId("backup-export").addEventListener("click", exportBackup);
      byId("dashboard-save").addEventListener("click", saveDashboard);
      byId("dashboard-save-confirm").addEventListener(
        "click",
        confirmSavedDashboard,
      );
      byId("config-table").addEventListener("input", (event) => {
        if (
          event.target.matches("[data-field]:not([data-field=merge-target])")
        ) {
          markDraftDirty();
        }
      });
      byId("locale-select").addEventListener("change", markDraftDirty);
      byId("theme-select").addEventListener("change", markDraftDirty);
      byId("logo-file").addEventListener("change", async (event) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        await changeLogo(file);
      });
      byId("logo-remove").addEventListener("click", removeLogo);
      byId("store-goal").addEventListener("input", markDraftDirty);
      byId("default-person-goal").addEventListener("input", markDraftDirty);
      window.addEventListener("beforeunload", (event) => {
        if (
          hasUnsavedChanges() ||
          importingConfig ||
          logoLoading ||
          readingUpdate ||
          apiBusy ||
          apiCancelling ||
          apiUnresolved ||
          stagedUpdate ||
          byId("new-person-name").value.trim() ||
          byId("new-person-aliases").value.trim()
        ) {
          event.preventDefault();
          event.returnValue = "";
        }
      });
      byId("add-person").addEventListener("click", addPerson);
      byId("apply-config").addEventListener("click", applyAllChanges);
      byId("ranking-export").addEventListener("click", downloadRankingJpeg);
      byId("config-export").addEventListener("click", exportConfig);
      byId("config-import").addEventListener("change", async (event) => {
        await importConfig(event.target.files?.[0]);
        event.target.value = "";
      });
      byId("config-table").addEventListener("click", (event) => {
        const button = event.target.closest("button[data-action]");
        if (button) {
          handlePersonAction(button);
        }
      });
      byId("reviews-table").addEventListener("click", (event) => {
        const button = event.target.closest(
          'button[data-action="assign-alias"], button[data-action="create-from-review"]',
        );
        if (button) {
          handleReviewAssignment(button);
        }
      });
      byId("footer-about").addEventListener("click", () => {
        openTab("info");
        document.querySelector('[data-tab="info"]').focus();
      });
      byId("tabs").addEventListener("click", (event) => {
        const button = event.target.closest("button[data-tab]");
        if (button) {
          openTab(button.dataset.tab);
        }
      });

      function renderCaptureBadges() {
        byId("store-title").textContent =
          payload.store.title || payload.store.id;
        byId("store-address").textContent =
          payload.store.address || `ID: ${payload.store.id}`;
        const labels = captureBadgesForDisplay(payload, state.config.ui_locale);
        byId("capture-badge").textContent = labels.captureLabel;
        byId("snapshot-badge").textContent = labels.snapshotLabel;
        byId("source-badge").textContent = labels.sourceLabel;
      }
      fillApiPreferences();
      updateControls();
      recompute();
      openTab("summary");
      updateSaveStatus();
      if (initialEnrichment.added_ids.length) {
        setStatus(
          tr("status.detected", {
            count: formatNumber(initialEnrichment.added_ids.length),
          }),
        );
      }
    }

    return Object.freeze({
      applyTheme,
      themePalette,
      escapeHtml,
      googleStoreMetrics,
      auditMessageForDisplay,
      captureBadgesForDisplay,
      comparisonForDisplay,
      comparisonNoticeForDisplay,
      displayDate,
      invalidPublicationDateWarning,
      omittedReviewIdCount,
      rankingImageFileName,
      rankingImageLayout,
      rankingLegendItems,
      reviewAssignmentMarkup,
      reviewGoogleLinkMarkup,
      reviewMatchesFilter,
      summaryMetricsForDisplay,
      sortedConfigPeopleForDisplay,
      starsLabel,
      updatePreviewForDisplay,
      start,
    });
  },
);
