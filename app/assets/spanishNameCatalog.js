(function exposeSpanishNameCatalog(root, factory) {
  const catalog = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = catalog;
  }
  if (root) {
    root.SpanishNameCatalog = catalog;
  }
})(
  typeof globalThis === "object" ? globalThis : this,
  function createSpanishNameCatalog() {
    // Datos de nombres de pila: INE, Censos anuales de población, 01/01/2025.
    // CC BY 4.0; selección y normalización. Véase docs/NAME_CATALOG_SOURCES.md.
    // Esta licencia de datos no está limitada por la licencia del software.
    const INE_GIVEN_NAMES = [
      "alberto",
      "alejandro",
      "alex",
      "alexandra",
      "alfonso",
      "alfredo",
      "alicia",
      "ana",
      "andrea",
      "angel",
      "angela",
      "antonio",
      "beatriz",
      "belen",
      "borja",
      "carla",
      "carlos",
      "carmen",
      "carolina",
      "cesar",
      "clara",
      "cristina",
      "daniel",
      "david",
      "diana",
      "diego",
      "dolores",
      "edgar",
      "eduardo",
      "elena",
      "emilio",
      "enrique",
      "esther",
      "eva",
      "fernando",
      "francisco",
      "francisco javier",
      "gabriel",
      "gonzalo",
      "guillermo",
      "hector",
      "hugo",
      "ignacio",
      "ines",
      "irene",
      "isabel",
      "ivan",
      "jaime",
      "javier",
      "jesus",
      "joaquin",
      "jorge",
      "jose",
      "jose antonio",
      "jose luis",
      "jose manuel",
      "jose maria",
      "juan",
      "juan antonio",
      "juan carlos",
      "juan manuel",
      "julia",
      "julio",
      "laura",
      "leonardo",
      "lorena",
      "lorenzo",
      "lucia",
      "luis",
      "manuel",
      "mar",
      "marcos",
      "maria",
      "maria jose",
      "marisol",
      "marta",
      "mercedes",
      "miguel",
      "miguel angel",
      "natalia",
      "nerea",
      "noelia",
      "nuria",
      "oscar",
      "pablo",
      "paloma",
      "patricia",
      "paula",
      "pedro",
      "rafael",
      "ramon",
      "raul",
      "rebeca",
      "ricardo",
      "roberto",
      "rocio",
      "rosa",
      "ruben",
      "salvador",
      "sandra",
      "sara",
      "sergio",
      "silvia",
      "sonia",
      "susana",
      "teresa",
      "tomas",
      "valentina",
      "vicente",
      "victor",
      "victoria",
      "ximena",
      "yaiza",
    ];

    // Compuesto de uso común, documentado aparte; no atribuido al fichero INE.
    const LOCAL_GIVEN_NAMES = ["maria del mar"];

    // Relaciones lingüísticas revisadas localmente, no estadísticas del INE.
    const PROBABLE_ALIASES = Object.freeze({
      dolores: ["lola"],
      francisco: ["fran", "paco"],
      ignacio: ["nacho"],
      jose: ["pepe"],
      manuel: ["manu", "manolo"],
    });

    // BerlinOnline GmbH, auf Basis von Daten des Berliner Landesamtes für
    // Bürger- und Ordnungsangelegenheiten (LABO), Berlin 2023.
    // Source: https://github.com/berlin/haeufige-vornamen-berlin (data).
    // CC BY 3.0 DE; selection and normalization, see NAME_CATALOG_SOURCES.md.
    // Keep the source list separate from the Spanish catalog and software license.
    const BERLIN_GIVEN_NAMES = [
      "adam",
      "alexander",
      "ali",
      "alma",
      "amalia",
      "anna",
      "anton",
      "ben",
      "charlotte",
      "clara",
      "david",
      "elias",
      "elisa",
      "ella",
      "emil",
      "emilia",
      "emilio",
      "emily",
      "emma",
      "eva",
      "felix",
      "finn",
      "hamza",
      "hannah",
      "helena",
      "henry",
      "ida",
      "jakob",
      "jonas",
      "lea",
      "lena",
      "leo",
      "leon",
      "leonie",
      "levi",
      "lia",
      "liam",
      "lina",
      "lio",
      "louis",
      "luca",
      "lukas",
      "luna",
      "malia",
      "malik",
      "maria",
      "marie",
      "mia",
      "mila",
      "milan",
      "mira",
      "noah",
      "nora",
      "olivia",
      "oskar",
      "paul",
      "sofia",
      "sophia",
      "theo",
      "theodor",
    ];
    // Conservative initial exclusions: common words, homographs and place names.
    const INTERNATIONAL_BLOCKLIST = new Set([
      "ali",
      "alma",
      "ben",
      "ella",
      "ida",
      "lea",
      "lena",
      "leo",
      "leon",
      "lia",
      "luna",
      "mia",
      "milan",
      "mira",
    ]);

    function normalize(value) {
      return String(value ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim()
        .replace(/\s+/g, " ");
    }

    function idFromName(value) {
      return String(value ?? "")
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
    }

    function displayName(value) {
      return normalize(value)
        .split(" ")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
    }

    const givenNames = [...INE_GIVEN_NAMES, ...LOCAL_GIVEN_NAMES].sort();
    const entries = givenNames.map((name) => {
      const aliases = [name, ...(PROBABLE_ALIASES[name] ?? [])];
      return Object.freeze({
        aliases: Object.freeze(aliases),
        id: idFromName(name),
        name: displayName(name),
      });
    });

    const existingAliases = new Set(entries.flatMap((entry) => entry.aliases));
    const internationalEntries = BERLIN_GIVEN_NAMES.filter(
      (name) =>
        !existingAliases.has(name) && !INTERNATIONAL_BLOCKLIST.has(name),
    ).map((name) =>
      Object.freeze({
        aliases: Object.freeze([name]),
        id: idFromName(name),
        name: displayName(name),
      }),
    );

    return Object.freeze({
      entries: Object.freeze(entries),
      internationalEntries: Object.freeze(internationalEntries),
      internationalNames: Object.freeze(BERLIN_GIVEN_NAMES),
      idFromName,
      normalize,
    });
  },
);
