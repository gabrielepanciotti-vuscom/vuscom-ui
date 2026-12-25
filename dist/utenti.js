// src/utenti/GestioneUtenti.jsx
import { useCallback as useCallback8, useEffect as useEffect15, useMemo as useMemo2, useState as useState22 } from "react";
import { AlertCircle as AlertCircle2, Search as Search2, UserPlus, Users } from "lucide-react";

// src/utenti/TabellaUtenti.jsx
import { KeyRound, Network, Pencil, Send, RotateCcw, Trash2, UserMinus, UserX } from "lucide-react";

// src/utenti/BadgePortale.jsx
import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

// src/utenti/ruoli.js
var RUOLI = ["viewer", "operator", "manager", "admin", "superadmin", "supplier"];
var LIVELLO = { viewer: 1, operator: 2, manager: 3, admin: 4, superadmin: 5, supplier: 1 };
var SCALA_INTERNA = ["viewer", "operator", "manager", "admin", "superadmin"];
var RUOLI_LATERALI = ["supplier"];
var ETICHETTE_RUOLO = { supplier: "Fornitore" };
function eLaterale(ruolo) {
  return RUOLI_LATERALI.includes(ruolo);
}
function etichettaRuolo(ruolo) {
  return ETICHETTE_RUOLO[ruolo] || ruolo;
}
var ETICHETTE_PORTALE = {
  offerte: "Hub Offerte",
  cruscotto: "Cruscotto",
  outbound: "Campagne"
};
function livello(ruolo) {
  return LIVELLO[ruolo] || 0;
}
function ruoliAssegnabili(ruoloAttore) {
  const lv = livello(ruoloAttore);
  if (lv >= LIVELLO.superadmin) return [...RUOLI];
  const tetto = Math.min(lv, LIVELLO.admin);
  return RUOLI.filter((r2) => livello(r2) <= tetto && (!eLaterale(r2) || lv >= LIVELLO.admin));
}
function etichettaPortale(portale) {
  return ETICHETTE_PORTALE[portale] || portale;
}

// src/utenti/BadgePortale.jsx
import { jsx, jsxs } from "react/jsx-runtime";
var RUOLO_COLORE = {
  superadmin: "bg-slate-800 text-white ring-slate-800 dark:bg-white dark:text-slate-900 dark:ring-white",
  admin: "bg-brand-50 text-brand-700 ring-brand-200 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30",
  manager: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30",
  operator: "bg-cyan-50 text-cyan-700 ring-cyan-200 dark:bg-cyan-500/10 dark:text-cyan-300 dark:ring-cyan-500/30",
  viewer: "bg-slate-100 text-slate-600 ring-slate-200 dark:bg-white/[0.06] dark:text-slate-300 dark:ring-white/10"
};
var pillola = "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset";
function BadgeRuolo({ ruolo }) {
  if (!ruolo) return /* @__PURE__ */ jsx("span", { className: "text-slate-500 dark:text-slate-400", children: "\u2014" });
  return /* @__PURE__ */ jsx("span", { className: `${pillola} capitalize ${RUOLO_COLORE[ruolo] || RUOLO_COLORE.viewer}`, children: etichettaRuolo(ruolo) });
}
function BadgePortale({ portale, ruolo }) {
  return /* @__PURE__ */ jsxs("span", { className: `${pillola} ${RUOLO_COLORE[ruolo] || RUOLO_COLORE.viewer}`, children: [
    etichettaPortale(portale),
    ruolo && /* @__PURE__ */ jsxs("span", { children: [
      "\xB7 ",
      etichettaRuolo(ruolo)
    ] })
  ] });
}
function ElencoPortali({ portali }) {
  if (!portali?.length) return /* @__PURE__ */ jsx("span", { className: "text-slate-500 dark:text-slate-400", children: "\u2014" });
  return /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-1", children: portali.map((p) => /* @__PURE__ */ jsx(BadgePortale, { portale: p.portale, ruolo: p.ruolo }, p.portale)) });
}
function AltriPortali({ portali }) {
  const [aperto, setAperto] = useState(false);
  if (!portali?.length) return /* @__PURE__ */ jsx("span", { className: "text-slate-500 dark:text-slate-400", children: "\u2014" });
  const Freccia = aperto ? ChevronDown : ChevronRight;
  return /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-start gap-1", children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        "aria-expanded": aperto,
        onClick: () => setAperto((a) => !a),
        className: "inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-inset ring-slate-200 hover:bg-slate-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:bg-white/[0.06] dark:text-slate-300 dark:ring-white/10 dark:hover:bg-white/10",
        children: [
          /* @__PURE__ */ jsx(Freccia, { className: "h-3 w-3", "aria-hidden": "true" }),
          portali.length === 1 ? "1 portale" : `${portali.length} portali`
        ]
      }
    ),
    aperto && /* @__PURE__ */ jsx(ElencoPortali, { portali })
  ] });
}

// src/utenti/origine.js
var nomeArea = (o) => o.area_nome || o.area;
function testoOrigine(o, esteso = false) {
  if (!o) return "";
  if (o.fonte === "manual") return o.a_mano === "none" ? "nessun accesso, a mano" : "a mano";
  if (o.fonte === "mapped") {
    if (!o.area) return esteso ? `da ruolo generale ${o.da}` : "da ruolo generale";
    return esteso ? `da ${o.da} in ${nomeArea(o)}` : `da ${nomeArea(o)}`;
  }
  return "nessuna regola";
}
function testoRegola(o, ruolo, nomePortale) {
  if (o?.fonte !== "mapped") return "";
  const area = o.regola_area ? o.regola_area === o.area ? nomeArea(o) : o.regola_area : "qualunque area";
  return `regola di ${nomePortale}: ${o.da} \xB7 ${area} \u2192 ${ruolo}`;
}

// src/utenti/stili.js
var base = "inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px] font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/60 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]";
var BOTTONE = {
  primario: `${base} bg-brand-600 text-white shadow-sm hover:bg-brand-700`,
  secondario: `${base} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]`,
  pericolo: `${base} bg-red-600 text-white shadow-sm hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-400`
};
var ICONA_AZIONE = "inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/60 dark:text-slate-500 dark:hover:bg-white/[0.06] dark:hover:text-slate-200";
var INPUT = "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-800 placeholder:text-slate-400 transition-colors focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-white/10 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-brand-400";
var ETICHETTA = "mb-1 block text-[12px] font-medium text-slate-600 dark:text-slate-300";

// src/utenti/formato.js
function messaggioErrore(err) {
  const detail = err?.body?.detail;
  if (typeof detail === "string") return detail;
  if (detail && typeof detail.messaggio === "string") return detail.messaggio;
  if (Array.isArray(detail) && detail.length) {
    return detail.map((d) => d?.msg || String(d)).join("; ");
  }
  return err?.message || "Errore imprevisto";
}
function nomeCompleto(utente) {
  const n = [utente?.nome, utente?.cognome].filter(Boolean).join(" ");
  return n || "\u2014";
}
function testoONull(valore) {
  const v = (valore || "").trim();
  return v || null;
}
function vuoto(valore) {
  return !(valore || "").trim();
}
function testoEsitoAccesso({ email_inviata, utente }) {
  if (email_inviata)
    return `Accesso concesso. Email inviata a ${utente?.email}.`;
  return "Accesso concesso. Email non inviata.";
}

// src/atoms/DataOra.jsx
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
var VUOTO = /* @__PURE__ */ jsx2("span", { className: "text-muted-foreground", children: "\u2014" });
function DataOra({ value, soloData = false }) {
  if (!value) return VUOTO;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return VUOTO;
  return /* @__PURE__ */ jsxs2("span", { className: "inline-block whitespace-nowrap tabular-nums leading-tight", children: [
    /* @__PURE__ */ jsx2("span", { className: "block", children: d.toLocaleDateString("it-IT") }),
    !soloData && /* @__PURE__ */ jsx2("span", { className: "block text-xs text-muted-foreground", children: d.toLocaleTimeString("it-IT", {
      hour: "2-digit",
      minute: "2-digit"
    }) })
  ] });
}

// src/molecules/TopScrollX.jsx
import { useEffect, useRef, useState as useState2 } from "react";

// ../vuscom-ui-1481/node_modules/clsx/dist/clsx.mjs
function r(e) {
  var t, f, n = "";
  if ("string" == typeof e || "number" == typeof e) n += e;
  else if ("object" == typeof e) if (Array.isArray(e)) {
    var o = e.length;
    for (t = 0; t < o; t++) e[t] && (f = r(e[t])) && (n && (n += " "), n += f);
  } else for (f in e) e[f] && (n && (n += " "), n += f);
  return n;
}
function clsx() {
  for (var e, t, f = 0, n = "", o = arguments.length; f < o; f++) (e = arguments[f]) && (t = r(e)) && (n && (n += " "), n += t);
  return n;
}

// ../vuscom-ui-1481/node_modules/tailwind-merge/dist/bundle-mjs.mjs
var CLASS_PART_SEPARATOR = "-";
var createClassGroupUtils = (config) => {
  const classMap = createClassMap(config);
  const {
    conflictingClassGroups,
    conflictingClassGroupModifiers
  } = config;
  const getClassGroupId = (className) => {
    const classParts = className.split(CLASS_PART_SEPARATOR);
    if (classParts[0] === "" && classParts.length !== 1) {
      classParts.shift();
    }
    return getGroupRecursive(classParts, classMap) || getGroupIdForArbitraryProperty(className);
  };
  const getConflictingClassGroupIds = (classGroupId, hasPostfixModifier) => {
    const conflicts = conflictingClassGroups[classGroupId] || [];
    if (hasPostfixModifier && conflictingClassGroupModifiers[classGroupId]) {
      return [...conflicts, ...conflictingClassGroupModifiers[classGroupId]];
    }
    return conflicts;
  };
  return {
    getClassGroupId,
    getConflictingClassGroupIds
  };
};
var getGroupRecursive = (classParts, classPartObject) => {
  if (classParts.length === 0) {
    return classPartObject.classGroupId;
  }
  const currentClassPart = classParts[0];
  const nextClassPartObject = classPartObject.nextPart.get(currentClassPart);
  const classGroupFromNextClassPart = nextClassPartObject ? getGroupRecursive(classParts.slice(1), nextClassPartObject) : void 0;
  if (classGroupFromNextClassPart) {
    return classGroupFromNextClassPart;
  }
  if (classPartObject.validators.length === 0) {
    return void 0;
  }
  const classRest = classParts.join(CLASS_PART_SEPARATOR);
  return classPartObject.validators.find(({
    validator
  }) => validator(classRest))?.classGroupId;
};
var arbitraryPropertyRegex = /^\[(.+)\]$/;
var getGroupIdForArbitraryProperty = (className) => {
  if (arbitraryPropertyRegex.test(className)) {
    const arbitraryPropertyClassName = arbitraryPropertyRegex.exec(className)[1];
    const property = arbitraryPropertyClassName?.substring(0, arbitraryPropertyClassName.indexOf(":"));
    if (property) {
      return "arbitrary.." + property;
    }
  }
};
var createClassMap = (config) => {
  const {
    theme,
    prefix
  } = config;
  const classMap = {
    nextPart: /* @__PURE__ */ new Map(),
    validators: []
  };
  const prefixedClassGroupEntries = getPrefixedClassGroupEntries(Object.entries(config.classGroups), prefix);
  prefixedClassGroupEntries.forEach(([classGroupId, classGroup]) => {
    processClassesRecursively(classGroup, classMap, classGroupId, theme);
  });
  return classMap;
};
var processClassesRecursively = (classGroup, classPartObject, classGroupId, theme) => {
  classGroup.forEach((classDefinition) => {
    if (typeof classDefinition === "string") {
      const classPartObjectToEdit = classDefinition === "" ? classPartObject : getPart(classPartObject, classDefinition);
      classPartObjectToEdit.classGroupId = classGroupId;
      return;
    }
    if (typeof classDefinition === "function") {
      if (isThemeGetter(classDefinition)) {
        processClassesRecursively(classDefinition(theme), classPartObject, classGroupId, theme);
        return;
      }
      classPartObject.validators.push({
        validator: classDefinition,
        classGroupId
      });
      return;
    }
    Object.entries(classDefinition).forEach(([key, classGroup2]) => {
      processClassesRecursively(classGroup2, getPart(classPartObject, key), classGroupId, theme);
    });
  });
};
var getPart = (classPartObject, path) => {
  let currentClassPartObject = classPartObject;
  path.split(CLASS_PART_SEPARATOR).forEach((pathPart) => {
    if (!currentClassPartObject.nextPart.has(pathPart)) {
      currentClassPartObject.nextPart.set(pathPart, {
        nextPart: /* @__PURE__ */ new Map(),
        validators: []
      });
    }
    currentClassPartObject = currentClassPartObject.nextPart.get(pathPart);
  });
  return currentClassPartObject;
};
var isThemeGetter = (func) => func.isThemeGetter;
var getPrefixedClassGroupEntries = (classGroupEntries, prefix) => {
  if (!prefix) {
    return classGroupEntries;
  }
  return classGroupEntries.map(([classGroupId, classGroup]) => {
    const prefixedClassGroup = classGroup.map((classDefinition) => {
      if (typeof classDefinition === "string") {
        return prefix + classDefinition;
      }
      if (typeof classDefinition === "object") {
        return Object.fromEntries(Object.entries(classDefinition).map(([key, value]) => [prefix + key, value]));
      }
      return classDefinition;
    });
    return [classGroupId, prefixedClassGroup];
  });
};
var createLruCache = (maxCacheSize) => {
  if (maxCacheSize < 1) {
    return {
      get: () => void 0,
      set: () => {
      }
    };
  }
  let cacheSize = 0;
  let cache = /* @__PURE__ */ new Map();
  let previousCache = /* @__PURE__ */ new Map();
  const update = (key, value) => {
    cache.set(key, value);
    cacheSize++;
    if (cacheSize > maxCacheSize) {
      cacheSize = 0;
      previousCache = cache;
      cache = /* @__PURE__ */ new Map();
    }
  };
  return {
    get(key) {
      let value = cache.get(key);
      if (value !== void 0) {
        return value;
      }
      if ((value = previousCache.get(key)) !== void 0) {
        update(key, value);
        return value;
      }
    },
    set(key, value) {
      if (cache.has(key)) {
        cache.set(key, value);
      } else {
        update(key, value);
      }
    }
  };
};
var IMPORTANT_MODIFIER = "!";
var createParseClassName = (config) => {
  const {
    separator,
    experimentalParseClassName
  } = config;
  const isSeparatorSingleCharacter = separator.length === 1;
  const firstSeparatorCharacter = separator[0];
  const separatorLength = separator.length;
  const parseClassName = (className) => {
    const modifiers = [];
    let bracketDepth = 0;
    let modifierStart = 0;
    let postfixModifierPosition;
    for (let index = 0; index < className.length; index++) {
      let currentCharacter = className[index];
      if (bracketDepth === 0) {
        if (currentCharacter === firstSeparatorCharacter && (isSeparatorSingleCharacter || className.slice(index, index + separatorLength) === separator)) {
          modifiers.push(className.slice(modifierStart, index));
          modifierStart = index + separatorLength;
          continue;
        }
        if (currentCharacter === "/") {
          postfixModifierPosition = index;
          continue;
        }
      }
      if (currentCharacter === "[") {
        bracketDepth++;
      } else if (currentCharacter === "]") {
        bracketDepth--;
      }
    }
    const baseClassNameWithImportantModifier = modifiers.length === 0 ? className : className.substring(modifierStart);
    const hasImportantModifier = baseClassNameWithImportantModifier.startsWith(IMPORTANT_MODIFIER);
    const baseClassName = hasImportantModifier ? baseClassNameWithImportantModifier.substring(1) : baseClassNameWithImportantModifier;
    const maybePostfixModifierPosition = postfixModifierPosition && postfixModifierPosition > modifierStart ? postfixModifierPosition - modifierStart : void 0;
    return {
      modifiers,
      hasImportantModifier,
      baseClassName,
      maybePostfixModifierPosition
    };
  };
  if (experimentalParseClassName) {
    return (className) => experimentalParseClassName({
      className,
      parseClassName
    });
  }
  return parseClassName;
};
var sortModifiers = (modifiers) => {
  if (modifiers.length <= 1) {
    return modifiers;
  }
  const sortedModifiers = [];
  let unsortedModifiers = [];
  modifiers.forEach((modifier) => {
    const isArbitraryVariant = modifier[0] === "[";
    if (isArbitraryVariant) {
      sortedModifiers.push(...unsortedModifiers.sort(), modifier);
      unsortedModifiers = [];
    } else {
      unsortedModifiers.push(modifier);
    }
  });
  sortedModifiers.push(...unsortedModifiers.sort());
  return sortedModifiers;
};
var createConfigUtils = (config) => ({
  cache: createLruCache(config.cacheSize),
  parseClassName: createParseClassName(config),
  ...createClassGroupUtils(config)
});
var SPLIT_CLASSES_REGEX = /\s+/;
var mergeClassList = (classList, configUtils) => {
  const {
    parseClassName,
    getClassGroupId,
    getConflictingClassGroupIds
  } = configUtils;
  const classGroupsInConflict = [];
  const classNames = classList.trim().split(SPLIT_CLASSES_REGEX);
  let result = "";
  for (let index = classNames.length - 1; index >= 0; index -= 1) {
    const originalClassName = classNames[index];
    const {
      modifiers,
      hasImportantModifier,
      baseClassName,
      maybePostfixModifierPosition
    } = parseClassName(originalClassName);
    let hasPostfixModifier = Boolean(maybePostfixModifierPosition);
    let classGroupId = getClassGroupId(hasPostfixModifier ? baseClassName.substring(0, maybePostfixModifierPosition) : baseClassName);
    if (!classGroupId) {
      if (!hasPostfixModifier) {
        result = originalClassName + (result.length > 0 ? " " + result : result);
        continue;
      }
      classGroupId = getClassGroupId(baseClassName);
      if (!classGroupId) {
        result = originalClassName + (result.length > 0 ? " " + result : result);
        continue;
      }
      hasPostfixModifier = false;
    }
    const variantModifier = sortModifiers(modifiers).join(":");
    const modifierId = hasImportantModifier ? variantModifier + IMPORTANT_MODIFIER : variantModifier;
    const classId = modifierId + classGroupId;
    if (classGroupsInConflict.includes(classId)) {
      continue;
    }
    classGroupsInConflict.push(classId);
    const conflictGroups = getConflictingClassGroupIds(classGroupId, hasPostfixModifier);
    for (let i = 0; i < conflictGroups.length; ++i) {
      const group = conflictGroups[i];
      classGroupsInConflict.push(modifierId + group);
    }
    result = originalClassName + (result.length > 0 ? " " + result : result);
  }
  return result;
};
function twJoin() {
  let index = 0;
  let argument;
  let resolvedValue;
  let string = "";
  while (index < arguments.length) {
    if (argument = arguments[index++]) {
      if (resolvedValue = toValue(argument)) {
        string && (string += " ");
        string += resolvedValue;
      }
    }
  }
  return string;
}
var toValue = (mix) => {
  if (typeof mix === "string") {
    return mix;
  }
  let resolvedValue;
  let string = "";
  for (let k = 0; k < mix.length; k++) {
    if (mix[k]) {
      if (resolvedValue = toValue(mix[k])) {
        string && (string += " ");
        string += resolvedValue;
      }
    }
  }
  return string;
};
function createTailwindMerge(createConfigFirst, ...createConfigRest) {
  let configUtils;
  let cacheGet;
  let cacheSet;
  let functionToCall = initTailwindMerge;
  function initTailwindMerge(classList) {
    const config = createConfigRest.reduce((previousConfig, createConfigCurrent) => createConfigCurrent(previousConfig), createConfigFirst());
    configUtils = createConfigUtils(config);
    cacheGet = configUtils.cache.get;
    cacheSet = configUtils.cache.set;
    functionToCall = tailwindMerge;
    return tailwindMerge(classList);
  }
  function tailwindMerge(classList) {
    const cachedResult = cacheGet(classList);
    if (cachedResult) {
      return cachedResult;
    }
    const result = mergeClassList(classList, configUtils);
    cacheSet(classList, result);
    return result;
  }
  return function callTailwindMerge() {
    return functionToCall(twJoin.apply(null, arguments));
  };
}
var fromTheme = (key) => {
  const themeGetter = (theme) => theme[key] || [];
  themeGetter.isThemeGetter = true;
  return themeGetter;
};
var arbitraryValueRegex = /^\[(?:([a-z-]+):)?(.+)\]$/i;
var fractionRegex = /^\d+\/\d+$/;
var stringLengths = /* @__PURE__ */ new Set(["px", "full", "screen"]);
var tshirtUnitRegex = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/;
var lengthUnitRegex = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^0$/;
var colorFunctionRegex = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix)\(.+\)$/;
var shadowRegex = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/;
var imageRegex = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/;
var isLength = (value) => isNumber(value) || stringLengths.has(value) || fractionRegex.test(value);
var isArbitraryLength = (value) => getIsArbitraryValue(value, "length", isLengthOnly);
var isNumber = (value) => Boolean(value) && !Number.isNaN(Number(value));
var isArbitraryNumber = (value) => getIsArbitraryValue(value, "number", isNumber);
var isInteger = (value) => Boolean(value) && Number.isInteger(Number(value));
var isPercent = (value) => value.endsWith("%") && isNumber(value.slice(0, -1));
var isArbitraryValue = (value) => arbitraryValueRegex.test(value);
var isTshirtSize = (value) => tshirtUnitRegex.test(value);
var sizeLabels = /* @__PURE__ */ new Set(["length", "size", "percentage"]);
var isArbitrarySize = (value) => getIsArbitraryValue(value, sizeLabels, isNever);
var isArbitraryPosition = (value) => getIsArbitraryValue(value, "position", isNever);
var imageLabels = /* @__PURE__ */ new Set(["image", "url"]);
var isArbitraryImage = (value) => getIsArbitraryValue(value, imageLabels, isImage);
var isArbitraryShadow = (value) => getIsArbitraryValue(value, "", isShadow);
var isAny = () => true;
var getIsArbitraryValue = (value, label, testValue) => {
  const result = arbitraryValueRegex.exec(value);
  if (result) {
    if (result[1]) {
      return typeof label === "string" ? result[1] === label : label.has(result[1]);
    }
    return testValue(result[2]);
  }
  return false;
};
var isLengthOnly = (value) => (
  // `colorFunctionRegex` check is necessary because color functions can have percentages in them which which would be incorrectly classified as lengths.
  // For example, `hsl(0 0% 0%)` would be classified as a length without this check.
  // I could also use lookbehind assertion in `lengthUnitRegex` but that isn't supported widely enough.
  lengthUnitRegex.test(value) && !colorFunctionRegex.test(value)
);
var isNever = () => false;
var isShadow = (value) => shadowRegex.test(value);
var isImage = (value) => imageRegex.test(value);
var getDefaultConfig = () => {
  const colors = fromTheme("colors");
  const spacing = fromTheme("spacing");
  const blur = fromTheme("blur");
  const brightness = fromTheme("brightness");
  const borderColor = fromTheme("borderColor");
  const borderRadius = fromTheme("borderRadius");
  const borderSpacing = fromTheme("borderSpacing");
  const borderWidth = fromTheme("borderWidth");
  const contrast = fromTheme("contrast");
  const grayscale = fromTheme("grayscale");
  const hueRotate = fromTheme("hueRotate");
  const invert = fromTheme("invert");
  const gap = fromTheme("gap");
  const gradientColorStops = fromTheme("gradientColorStops");
  const gradientColorStopPositions = fromTheme("gradientColorStopPositions");
  const inset = fromTheme("inset");
  const margin = fromTheme("margin");
  const opacity = fromTheme("opacity");
  const padding = fromTheme("padding");
  const saturate = fromTheme("saturate");
  const scale = fromTheme("scale");
  const sepia = fromTheme("sepia");
  const skew = fromTheme("skew");
  const space = fromTheme("space");
  const translate = fromTheme("translate");
  const getOverscroll = () => ["auto", "contain", "none"];
  const getOverflow = () => ["auto", "hidden", "clip", "visible", "scroll"];
  const getSpacingWithAutoAndArbitrary = () => ["auto", isArbitraryValue, spacing];
  const getSpacingWithArbitrary = () => [isArbitraryValue, spacing];
  const getLengthWithEmptyAndArbitrary = () => ["", isLength, isArbitraryLength];
  const getNumberWithAutoAndArbitrary = () => ["auto", isNumber, isArbitraryValue];
  const getPositions = () => ["bottom", "center", "left", "left-bottom", "left-top", "right", "right-bottom", "right-top", "top"];
  const getLineStyles = () => ["solid", "dashed", "dotted", "double", "none"];
  const getBlendModes = () => ["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity"];
  const getAlign = () => ["start", "end", "center", "between", "around", "evenly", "stretch"];
  const getZeroAndEmpty = () => ["", "0", isArbitraryValue];
  const getBreaks = () => ["auto", "avoid", "all", "avoid-page", "page", "left", "right", "column"];
  const getNumberAndArbitrary = () => [isNumber, isArbitraryValue];
  return {
    cacheSize: 500,
    separator: ":",
    theme: {
      colors: [isAny],
      spacing: [isLength, isArbitraryLength],
      blur: ["none", "", isTshirtSize, isArbitraryValue],
      brightness: getNumberAndArbitrary(),
      borderColor: [colors],
      borderRadius: ["none", "", "full", isTshirtSize, isArbitraryValue],
      borderSpacing: getSpacingWithArbitrary(),
      borderWidth: getLengthWithEmptyAndArbitrary(),
      contrast: getNumberAndArbitrary(),
      grayscale: getZeroAndEmpty(),
      hueRotate: getNumberAndArbitrary(),
      invert: getZeroAndEmpty(),
      gap: getSpacingWithArbitrary(),
      gradientColorStops: [colors],
      gradientColorStopPositions: [isPercent, isArbitraryLength],
      inset: getSpacingWithAutoAndArbitrary(),
      margin: getSpacingWithAutoAndArbitrary(),
      opacity: getNumberAndArbitrary(),
      padding: getSpacingWithArbitrary(),
      saturate: getNumberAndArbitrary(),
      scale: getNumberAndArbitrary(),
      sepia: getZeroAndEmpty(),
      skew: getNumberAndArbitrary(),
      space: getSpacingWithArbitrary(),
      translate: getSpacingWithArbitrary()
    },
    classGroups: {
      // Layout
      /**
       * Aspect Ratio
       * @see https://tailwindcss.com/docs/aspect-ratio
       */
      aspect: [{
        aspect: ["auto", "square", "video", isArbitraryValue]
      }],
      /**
       * Container
       * @see https://tailwindcss.com/docs/container
       */
      container: ["container"],
      /**
       * Columns
       * @see https://tailwindcss.com/docs/columns
       */
      columns: [{
        columns: [isTshirtSize]
      }],
      /**
       * Break After
       * @see https://tailwindcss.com/docs/break-after
       */
      "break-after": [{
        "break-after": getBreaks()
      }],
      /**
       * Break Before
       * @see https://tailwindcss.com/docs/break-before
       */
      "break-before": [{
        "break-before": getBreaks()
      }],
      /**
       * Break Inside
       * @see https://tailwindcss.com/docs/break-inside
       */
      "break-inside": [{
        "break-inside": ["auto", "avoid", "avoid-page", "avoid-column"]
      }],
      /**
       * Box Decoration Break
       * @see https://tailwindcss.com/docs/box-decoration-break
       */
      "box-decoration": [{
        "box-decoration": ["slice", "clone"]
      }],
      /**
       * Box Sizing
       * @see https://tailwindcss.com/docs/box-sizing
       */
      box: [{
        box: ["border", "content"]
      }],
      /**
       * Display
       * @see https://tailwindcss.com/docs/display
       */
      display: ["block", "inline-block", "inline", "flex", "inline-flex", "table", "inline-table", "table-caption", "table-cell", "table-column", "table-column-group", "table-footer-group", "table-header-group", "table-row-group", "table-row", "flow-root", "grid", "inline-grid", "contents", "list-item", "hidden"],
      /**
       * Floats
       * @see https://tailwindcss.com/docs/float
       */
      float: [{
        float: ["right", "left", "none", "start", "end"]
      }],
      /**
       * Clear
       * @see https://tailwindcss.com/docs/clear
       */
      clear: [{
        clear: ["left", "right", "both", "none", "start", "end"]
      }],
      /**
       * Isolation
       * @see https://tailwindcss.com/docs/isolation
       */
      isolation: ["isolate", "isolation-auto"],
      /**
       * Object Fit
       * @see https://tailwindcss.com/docs/object-fit
       */
      "object-fit": [{
        object: ["contain", "cover", "fill", "none", "scale-down"]
      }],
      /**
       * Object Position
       * @see https://tailwindcss.com/docs/object-position
       */
      "object-position": [{
        object: [...getPositions(), isArbitraryValue]
      }],
      /**
       * Overflow
       * @see https://tailwindcss.com/docs/overflow
       */
      overflow: [{
        overflow: getOverflow()
      }],
      /**
       * Overflow X
       * @see https://tailwindcss.com/docs/overflow
       */
      "overflow-x": [{
        "overflow-x": getOverflow()
      }],
      /**
       * Overflow Y
       * @see https://tailwindcss.com/docs/overflow
       */
      "overflow-y": [{
        "overflow-y": getOverflow()
      }],
      /**
       * Overscroll Behavior
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      overscroll: [{
        overscroll: getOverscroll()
      }],
      /**
       * Overscroll Behavior X
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      "overscroll-x": [{
        "overscroll-x": getOverscroll()
      }],
      /**
       * Overscroll Behavior Y
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      "overscroll-y": [{
        "overscroll-y": getOverscroll()
      }],
      /**
       * Position
       * @see https://tailwindcss.com/docs/position
       */
      position: ["static", "fixed", "absolute", "relative", "sticky"],
      /**
       * Top / Right / Bottom / Left
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      inset: [{
        inset: [inset]
      }],
      /**
       * Right / Left
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-x": [{
        "inset-x": [inset]
      }],
      /**
       * Top / Bottom
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-y": [{
        "inset-y": [inset]
      }],
      /**
       * Start
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      start: [{
        start: [inset]
      }],
      /**
       * End
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      end: [{
        end: [inset]
      }],
      /**
       * Top
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      top: [{
        top: [inset]
      }],
      /**
       * Right
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      right: [{
        right: [inset]
      }],
      /**
       * Bottom
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      bottom: [{
        bottom: [inset]
      }],
      /**
       * Left
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      left: [{
        left: [inset]
      }],
      /**
       * Visibility
       * @see https://tailwindcss.com/docs/visibility
       */
      visibility: ["visible", "invisible", "collapse"],
      /**
       * Z-Index
       * @see https://tailwindcss.com/docs/z-index
       */
      z: [{
        z: ["auto", isInteger, isArbitraryValue]
      }],
      // Flexbox and Grid
      /**
       * Flex Basis
       * @see https://tailwindcss.com/docs/flex-basis
       */
      basis: [{
        basis: getSpacingWithAutoAndArbitrary()
      }],
      /**
       * Flex Direction
       * @see https://tailwindcss.com/docs/flex-direction
       */
      "flex-direction": [{
        flex: ["row", "row-reverse", "col", "col-reverse"]
      }],
      /**
       * Flex Wrap
       * @see https://tailwindcss.com/docs/flex-wrap
       */
      "flex-wrap": [{
        flex: ["wrap", "wrap-reverse", "nowrap"]
      }],
      /**
       * Flex
       * @see https://tailwindcss.com/docs/flex
       */
      flex: [{
        flex: ["1", "auto", "initial", "none", isArbitraryValue]
      }],
      /**
       * Flex Grow
       * @see https://tailwindcss.com/docs/flex-grow
       */
      grow: [{
        grow: getZeroAndEmpty()
      }],
      /**
       * Flex Shrink
       * @see https://tailwindcss.com/docs/flex-shrink
       */
      shrink: [{
        shrink: getZeroAndEmpty()
      }],
      /**
       * Order
       * @see https://tailwindcss.com/docs/order
       */
      order: [{
        order: ["first", "last", "none", isInteger, isArbitraryValue]
      }],
      /**
       * Grid Template Columns
       * @see https://tailwindcss.com/docs/grid-template-columns
       */
      "grid-cols": [{
        "grid-cols": [isAny]
      }],
      /**
       * Grid Column Start / End
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-start-end": [{
        col: ["auto", {
          span: ["full", isInteger, isArbitraryValue]
        }, isArbitraryValue]
      }],
      /**
       * Grid Column Start
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-start": [{
        "col-start": getNumberWithAutoAndArbitrary()
      }],
      /**
       * Grid Column End
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-end": [{
        "col-end": getNumberWithAutoAndArbitrary()
      }],
      /**
       * Grid Template Rows
       * @see https://tailwindcss.com/docs/grid-template-rows
       */
      "grid-rows": [{
        "grid-rows": [isAny]
      }],
      /**
       * Grid Row Start / End
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-start-end": [{
        row: ["auto", {
          span: [isInteger, isArbitraryValue]
        }, isArbitraryValue]
      }],
      /**
       * Grid Row Start
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-start": [{
        "row-start": getNumberWithAutoAndArbitrary()
      }],
      /**
       * Grid Row End
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-end": [{
        "row-end": getNumberWithAutoAndArbitrary()
      }],
      /**
       * Grid Auto Flow
       * @see https://tailwindcss.com/docs/grid-auto-flow
       */
      "grid-flow": [{
        "grid-flow": ["row", "col", "dense", "row-dense", "col-dense"]
      }],
      /**
       * Grid Auto Columns
       * @see https://tailwindcss.com/docs/grid-auto-columns
       */
      "auto-cols": [{
        "auto-cols": ["auto", "min", "max", "fr", isArbitraryValue]
      }],
      /**
       * Grid Auto Rows
       * @see https://tailwindcss.com/docs/grid-auto-rows
       */
      "auto-rows": [{
        "auto-rows": ["auto", "min", "max", "fr", isArbitraryValue]
      }],
      /**
       * Gap
       * @see https://tailwindcss.com/docs/gap
       */
      gap: [{
        gap: [gap]
      }],
      /**
       * Gap X
       * @see https://tailwindcss.com/docs/gap
       */
      "gap-x": [{
        "gap-x": [gap]
      }],
      /**
       * Gap Y
       * @see https://tailwindcss.com/docs/gap
       */
      "gap-y": [{
        "gap-y": [gap]
      }],
      /**
       * Justify Content
       * @see https://tailwindcss.com/docs/justify-content
       */
      "justify-content": [{
        justify: ["normal", ...getAlign()]
      }],
      /**
       * Justify Items
       * @see https://tailwindcss.com/docs/justify-items
       */
      "justify-items": [{
        "justify-items": ["start", "end", "center", "stretch"]
      }],
      /**
       * Justify Self
       * @see https://tailwindcss.com/docs/justify-self
       */
      "justify-self": [{
        "justify-self": ["auto", "start", "end", "center", "stretch"]
      }],
      /**
       * Align Content
       * @see https://tailwindcss.com/docs/align-content
       */
      "align-content": [{
        content: ["normal", ...getAlign(), "baseline"]
      }],
      /**
       * Align Items
       * @see https://tailwindcss.com/docs/align-items
       */
      "align-items": [{
        items: ["start", "end", "center", "baseline", "stretch"]
      }],
      /**
       * Align Self
       * @see https://tailwindcss.com/docs/align-self
       */
      "align-self": [{
        self: ["auto", "start", "end", "center", "stretch", "baseline"]
      }],
      /**
       * Place Content
       * @see https://tailwindcss.com/docs/place-content
       */
      "place-content": [{
        "place-content": [...getAlign(), "baseline"]
      }],
      /**
       * Place Items
       * @see https://tailwindcss.com/docs/place-items
       */
      "place-items": [{
        "place-items": ["start", "end", "center", "baseline", "stretch"]
      }],
      /**
       * Place Self
       * @see https://tailwindcss.com/docs/place-self
       */
      "place-self": [{
        "place-self": ["auto", "start", "end", "center", "stretch"]
      }],
      // Spacing
      /**
       * Padding
       * @see https://tailwindcss.com/docs/padding
       */
      p: [{
        p: [padding]
      }],
      /**
       * Padding X
       * @see https://tailwindcss.com/docs/padding
       */
      px: [{
        px: [padding]
      }],
      /**
       * Padding Y
       * @see https://tailwindcss.com/docs/padding
       */
      py: [{
        py: [padding]
      }],
      /**
       * Padding Start
       * @see https://tailwindcss.com/docs/padding
       */
      ps: [{
        ps: [padding]
      }],
      /**
       * Padding End
       * @see https://tailwindcss.com/docs/padding
       */
      pe: [{
        pe: [padding]
      }],
      /**
       * Padding Top
       * @see https://tailwindcss.com/docs/padding
       */
      pt: [{
        pt: [padding]
      }],
      /**
       * Padding Right
       * @see https://tailwindcss.com/docs/padding
       */
      pr: [{
        pr: [padding]
      }],
      /**
       * Padding Bottom
       * @see https://tailwindcss.com/docs/padding
       */
      pb: [{
        pb: [padding]
      }],
      /**
       * Padding Left
       * @see https://tailwindcss.com/docs/padding
       */
      pl: [{
        pl: [padding]
      }],
      /**
       * Margin
       * @see https://tailwindcss.com/docs/margin
       */
      m: [{
        m: [margin]
      }],
      /**
       * Margin X
       * @see https://tailwindcss.com/docs/margin
       */
      mx: [{
        mx: [margin]
      }],
      /**
       * Margin Y
       * @see https://tailwindcss.com/docs/margin
       */
      my: [{
        my: [margin]
      }],
      /**
       * Margin Start
       * @see https://tailwindcss.com/docs/margin
       */
      ms: [{
        ms: [margin]
      }],
      /**
       * Margin End
       * @see https://tailwindcss.com/docs/margin
       */
      me: [{
        me: [margin]
      }],
      /**
       * Margin Top
       * @see https://tailwindcss.com/docs/margin
       */
      mt: [{
        mt: [margin]
      }],
      /**
       * Margin Right
       * @see https://tailwindcss.com/docs/margin
       */
      mr: [{
        mr: [margin]
      }],
      /**
       * Margin Bottom
       * @see https://tailwindcss.com/docs/margin
       */
      mb: [{
        mb: [margin]
      }],
      /**
       * Margin Left
       * @see https://tailwindcss.com/docs/margin
       */
      ml: [{
        ml: [margin]
      }],
      /**
       * Space Between X
       * @see https://tailwindcss.com/docs/space
       */
      "space-x": [{
        "space-x": [space]
      }],
      /**
       * Space Between X Reverse
       * @see https://tailwindcss.com/docs/space
       */
      "space-x-reverse": ["space-x-reverse"],
      /**
       * Space Between Y
       * @see https://tailwindcss.com/docs/space
       */
      "space-y": [{
        "space-y": [space]
      }],
      /**
       * Space Between Y Reverse
       * @see https://tailwindcss.com/docs/space
       */
      "space-y-reverse": ["space-y-reverse"],
      // Sizing
      /**
       * Width
       * @see https://tailwindcss.com/docs/width
       */
      w: [{
        w: ["auto", "min", "max", "fit", "svw", "lvw", "dvw", isArbitraryValue, spacing]
      }],
      /**
       * Min-Width
       * @see https://tailwindcss.com/docs/min-width
       */
      "min-w": [{
        "min-w": [isArbitraryValue, spacing, "min", "max", "fit"]
      }],
      /**
       * Max-Width
       * @see https://tailwindcss.com/docs/max-width
       */
      "max-w": [{
        "max-w": [isArbitraryValue, spacing, "none", "full", "min", "max", "fit", "prose", {
          screen: [isTshirtSize]
        }, isTshirtSize]
      }],
      /**
       * Height
       * @see https://tailwindcss.com/docs/height
       */
      h: [{
        h: [isArbitraryValue, spacing, "auto", "min", "max", "fit", "svh", "lvh", "dvh"]
      }],
      /**
       * Min-Height
       * @see https://tailwindcss.com/docs/min-height
       */
      "min-h": [{
        "min-h": [isArbitraryValue, spacing, "min", "max", "fit", "svh", "lvh", "dvh"]
      }],
      /**
       * Max-Height
       * @see https://tailwindcss.com/docs/max-height
       */
      "max-h": [{
        "max-h": [isArbitraryValue, spacing, "min", "max", "fit", "svh", "lvh", "dvh"]
      }],
      /**
       * Size
       * @see https://tailwindcss.com/docs/size
       */
      size: [{
        size: [isArbitraryValue, spacing, "auto", "min", "max", "fit"]
      }],
      // Typography
      /**
       * Font Size
       * @see https://tailwindcss.com/docs/font-size
       */
      "font-size": [{
        text: ["base", isTshirtSize, isArbitraryLength]
      }],
      /**
       * Font Smoothing
       * @see https://tailwindcss.com/docs/font-smoothing
       */
      "font-smoothing": ["antialiased", "subpixel-antialiased"],
      /**
       * Font Style
       * @see https://tailwindcss.com/docs/font-style
       */
      "font-style": ["italic", "not-italic"],
      /**
       * Font Weight
       * @see https://tailwindcss.com/docs/font-weight
       */
      "font-weight": [{
        font: ["thin", "extralight", "light", "normal", "medium", "semibold", "bold", "extrabold", "black", isArbitraryNumber]
      }],
      /**
       * Font Family
       * @see https://tailwindcss.com/docs/font-family
       */
      "font-family": [{
        font: [isAny]
      }],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-normal": ["normal-nums"],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-ordinal": ["ordinal"],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-slashed-zero": ["slashed-zero"],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-figure": ["lining-nums", "oldstyle-nums"],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-spacing": ["proportional-nums", "tabular-nums"],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-fraction": ["diagonal-fractions", "stacked-fractions"],
      /**
       * Letter Spacing
       * @see https://tailwindcss.com/docs/letter-spacing
       */
      tracking: [{
        tracking: ["tighter", "tight", "normal", "wide", "wider", "widest", isArbitraryValue]
      }],
      /**
       * Line Clamp
       * @see https://tailwindcss.com/docs/line-clamp
       */
      "line-clamp": [{
        "line-clamp": ["none", isNumber, isArbitraryNumber]
      }],
      /**
       * Line Height
       * @see https://tailwindcss.com/docs/line-height
       */
      leading: [{
        leading: ["none", "tight", "snug", "normal", "relaxed", "loose", isLength, isArbitraryValue]
      }],
      /**
       * List Style Image
       * @see https://tailwindcss.com/docs/list-style-image
       */
      "list-image": [{
        "list-image": ["none", isArbitraryValue]
      }],
      /**
       * List Style Type
       * @see https://tailwindcss.com/docs/list-style-type
       */
      "list-style-type": [{
        list: ["none", "disc", "decimal", isArbitraryValue]
      }],
      /**
       * List Style Position
       * @see https://tailwindcss.com/docs/list-style-position
       */
      "list-style-position": [{
        list: ["inside", "outside"]
      }],
      /**
       * Placeholder Color
       * @deprecated since Tailwind CSS v3.0.0
       * @see https://tailwindcss.com/docs/placeholder-color
       */
      "placeholder-color": [{
        placeholder: [colors]
      }],
      /**
       * Placeholder Opacity
       * @see https://tailwindcss.com/docs/placeholder-opacity
       */
      "placeholder-opacity": [{
        "placeholder-opacity": [opacity]
      }],
      /**
       * Text Alignment
       * @see https://tailwindcss.com/docs/text-align
       */
      "text-alignment": [{
        text: ["left", "center", "right", "justify", "start", "end"]
      }],
      /**
       * Text Color
       * @see https://tailwindcss.com/docs/text-color
       */
      "text-color": [{
        text: [colors]
      }],
      /**
       * Text Opacity
       * @see https://tailwindcss.com/docs/text-opacity
       */
      "text-opacity": [{
        "text-opacity": [opacity]
      }],
      /**
       * Text Decoration
       * @see https://tailwindcss.com/docs/text-decoration
       */
      "text-decoration": ["underline", "overline", "line-through", "no-underline"],
      /**
       * Text Decoration Style
       * @see https://tailwindcss.com/docs/text-decoration-style
       */
      "text-decoration-style": [{
        decoration: [...getLineStyles(), "wavy"]
      }],
      /**
       * Text Decoration Thickness
       * @see https://tailwindcss.com/docs/text-decoration-thickness
       */
      "text-decoration-thickness": [{
        decoration: ["auto", "from-font", isLength, isArbitraryLength]
      }],
      /**
       * Text Underline Offset
       * @see https://tailwindcss.com/docs/text-underline-offset
       */
      "underline-offset": [{
        "underline-offset": ["auto", isLength, isArbitraryValue]
      }],
      /**
       * Text Decoration Color
       * @see https://tailwindcss.com/docs/text-decoration-color
       */
      "text-decoration-color": [{
        decoration: [colors]
      }],
      /**
       * Text Transform
       * @see https://tailwindcss.com/docs/text-transform
       */
      "text-transform": ["uppercase", "lowercase", "capitalize", "normal-case"],
      /**
       * Text Overflow
       * @see https://tailwindcss.com/docs/text-overflow
       */
      "text-overflow": ["truncate", "text-ellipsis", "text-clip"],
      /**
       * Text Wrap
       * @see https://tailwindcss.com/docs/text-wrap
       */
      "text-wrap": [{
        text: ["wrap", "nowrap", "balance", "pretty"]
      }],
      /**
       * Text Indent
       * @see https://tailwindcss.com/docs/text-indent
       */
      indent: [{
        indent: getSpacingWithArbitrary()
      }],
      /**
       * Vertical Alignment
       * @see https://tailwindcss.com/docs/vertical-align
       */
      "vertical-align": [{
        align: ["baseline", "top", "middle", "bottom", "text-top", "text-bottom", "sub", "super", isArbitraryValue]
      }],
      /**
       * Whitespace
       * @see https://tailwindcss.com/docs/whitespace
       */
      whitespace: [{
        whitespace: ["normal", "nowrap", "pre", "pre-line", "pre-wrap", "break-spaces"]
      }],
      /**
       * Word Break
       * @see https://tailwindcss.com/docs/word-break
       */
      break: [{
        break: ["normal", "words", "all", "keep"]
      }],
      /**
       * Hyphens
       * @see https://tailwindcss.com/docs/hyphens
       */
      hyphens: [{
        hyphens: ["none", "manual", "auto"]
      }],
      /**
       * Content
       * @see https://tailwindcss.com/docs/content
       */
      content: [{
        content: ["none", isArbitraryValue]
      }],
      // Backgrounds
      /**
       * Background Attachment
       * @see https://tailwindcss.com/docs/background-attachment
       */
      "bg-attachment": [{
        bg: ["fixed", "local", "scroll"]
      }],
      /**
       * Background Clip
       * @see https://tailwindcss.com/docs/background-clip
       */
      "bg-clip": [{
        "bg-clip": ["border", "padding", "content", "text"]
      }],
      /**
       * Background Opacity
       * @deprecated since Tailwind CSS v3.0.0
       * @see https://tailwindcss.com/docs/background-opacity
       */
      "bg-opacity": [{
        "bg-opacity": [opacity]
      }],
      /**
       * Background Origin
       * @see https://tailwindcss.com/docs/background-origin
       */
      "bg-origin": [{
        "bg-origin": ["border", "padding", "content"]
      }],
      /**
       * Background Position
       * @see https://tailwindcss.com/docs/background-position
       */
      "bg-position": [{
        bg: [...getPositions(), isArbitraryPosition]
      }],
      /**
       * Background Repeat
       * @see https://tailwindcss.com/docs/background-repeat
       */
      "bg-repeat": [{
        bg: ["no-repeat", {
          repeat: ["", "x", "y", "round", "space"]
        }]
      }],
      /**
       * Background Size
       * @see https://tailwindcss.com/docs/background-size
       */
      "bg-size": [{
        bg: ["auto", "cover", "contain", isArbitrarySize]
      }],
      /**
       * Background Image
       * @see https://tailwindcss.com/docs/background-image
       */
      "bg-image": [{
        bg: ["none", {
          "gradient-to": ["t", "tr", "r", "br", "b", "bl", "l", "tl"]
        }, isArbitraryImage]
      }],
      /**
       * Background Color
       * @see https://tailwindcss.com/docs/background-color
       */
      "bg-color": [{
        bg: [colors]
      }],
      /**
       * Gradient Color Stops From Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-from-pos": [{
        from: [gradientColorStopPositions]
      }],
      /**
       * Gradient Color Stops Via Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-via-pos": [{
        via: [gradientColorStopPositions]
      }],
      /**
       * Gradient Color Stops To Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-to-pos": [{
        to: [gradientColorStopPositions]
      }],
      /**
       * Gradient Color Stops From
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-from": [{
        from: [gradientColorStops]
      }],
      /**
       * Gradient Color Stops Via
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-via": [{
        via: [gradientColorStops]
      }],
      /**
       * Gradient Color Stops To
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-to": [{
        to: [gradientColorStops]
      }],
      // Borders
      /**
       * Border Radius
       * @see https://tailwindcss.com/docs/border-radius
       */
      rounded: [{
        rounded: [borderRadius]
      }],
      /**
       * Border Radius Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-s": [{
        "rounded-s": [borderRadius]
      }],
      /**
       * Border Radius End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-e": [{
        "rounded-e": [borderRadius]
      }],
      /**
       * Border Radius Top
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-t": [{
        "rounded-t": [borderRadius]
      }],
      /**
       * Border Radius Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-r": [{
        "rounded-r": [borderRadius]
      }],
      /**
       * Border Radius Bottom
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-b": [{
        "rounded-b": [borderRadius]
      }],
      /**
       * Border Radius Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-l": [{
        "rounded-l": [borderRadius]
      }],
      /**
       * Border Radius Start Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-ss": [{
        "rounded-ss": [borderRadius]
      }],
      /**
       * Border Radius Start End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-se": [{
        "rounded-se": [borderRadius]
      }],
      /**
       * Border Radius End End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-ee": [{
        "rounded-ee": [borderRadius]
      }],
      /**
       * Border Radius End Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-es": [{
        "rounded-es": [borderRadius]
      }],
      /**
       * Border Radius Top Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-tl": [{
        "rounded-tl": [borderRadius]
      }],
      /**
       * Border Radius Top Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-tr": [{
        "rounded-tr": [borderRadius]
      }],
      /**
       * Border Radius Bottom Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-br": [{
        "rounded-br": [borderRadius]
      }],
      /**
       * Border Radius Bottom Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-bl": [{
        "rounded-bl": [borderRadius]
      }],
      /**
       * Border Width
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w": [{
        border: [borderWidth]
      }],
      /**
       * Border Width X
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-x": [{
        "border-x": [borderWidth]
      }],
      /**
       * Border Width Y
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-y": [{
        "border-y": [borderWidth]
      }],
      /**
       * Border Width Start
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-s": [{
        "border-s": [borderWidth]
      }],
      /**
       * Border Width End
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-e": [{
        "border-e": [borderWidth]
      }],
      /**
       * Border Width Top
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-t": [{
        "border-t": [borderWidth]
      }],
      /**
       * Border Width Right
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-r": [{
        "border-r": [borderWidth]
      }],
      /**
       * Border Width Bottom
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-b": [{
        "border-b": [borderWidth]
      }],
      /**
       * Border Width Left
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-l": [{
        "border-l": [borderWidth]
      }],
      /**
       * Border Opacity
       * @see https://tailwindcss.com/docs/border-opacity
       */
      "border-opacity": [{
        "border-opacity": [opacity]
      }],
      /**
       * Border Style
       * @see https://tailwindcss.com/docs/border-style
       */
      "border-style": [{
        border: [...getLineStyles(), "hidden"]
      }],
      /**
       * Divide Width X
       * @see https://tailwindcss.com/docs/divide-width
       */
      "divide-x": [{
        "divide-x": [borderWidth]
      }],
      /**
       * Divide Width X Reverse
       * @see https://tailwindcss.com/docs/divide-width
       */
      "divide-x-reverse": ["divide-x-reverse"],
      /**
       * Divide Width Y
       * @see https://tailwindcss.com/docs/divide-width
       */
      "divide-y": [{
        "divide-y": [borderWidth]
      }],
      /**
       * Divide Width Y Reverse
       * @see https://tailwindcss.com/docs/divide-width
       */
      "divide-y-reverse": ["divide-y-reverse"],
      /**
       * Divide Opacity
       * @see https://tailwindcss.com/docs/divide-opacity
       */
      "divide-opacity": [{
        "divide-opacity": [opacity]
      }],
      /**
       * Divide Style
       * @see https://tailwindcss.com/docs/divide-style
       */
      "divide-style": [{
        divide: getLineStyles()
      }],
      /**
       * Border Color
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color": [{
        border: [borderColor]
      }],
      /**
       * Border Color X
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-x": [{
        "border-x": [borderColor]
      }],
      /**
       * Border Color Y
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-y": [{
        "border-y": [borderColor]
      }],
      /**
       * Border Color S
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-s": [{
        "border-s": [borderColor]
      }],
      /**
       * Border Color E
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-e": [{
        "border-e": [borderColor]
      }],
      /**
       * Border Color Top
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-t": [{
        "border-t": [borderColor]
      }],
      /**
       * Border Color Right
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-r": [{
        "border-r": [borderColor]
      }],
      /**
       * Border Color Bottom
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-b": [{
        "border-b": [borderColor]
      }],
      /**
       * Border Color Left
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-l": [{
        "border-l": [borderColor]
      }],
      /**
       * Divide Color
       * @see https://tailwindcss.com/docs/divide-color
       */
      "divide-color": [{
        divide: [borderColor]
      }],
      /**
       * Outline Style
       * @see https://tailwindcss.com/docs/outline-style
       */
      "outline-style": [{
        outline: ["", ...getLineStyles()]
      }],
      /**
       * Outline Offset
       * @see https://tailwindcss.com/docs/outline-offset
       */
      "outline-offset": [{
        "outline-offset": [isLength, isArbitraryValue]
      }],
      /**
       * Outline Width
       * @see https://tailwindcss.com/docs/outline-width
       */
      "outline-w": [{
        outline: [isLength, isArbitraryLength]
      }],
      /**
       * Outline Color
       * @see https://tailwindcss.com/docs/outline-color
       */
      "outline-color": [{
        outline: [colors]
      }],
      /**
       * Ring Width
       * @see https://tailwindcss.com/docs/ring-width
       */
      "ring-w": [{
        ring: getLengthWithEmptyAndArbitrary()
      }],
      /**
       * Ring Width Inset
       * @see https://tailwindcss.com/docs/ring-width
       */
      "ring-w-inset": ["ring-inset"],
      /**
       * Ring Color
       * @see https://tailwindcss.com/docs/ring-color
       */
      "ring-color": [{
        ring: [colors]
      }],
      /**
       * Ring Opacity
       * @see https://tailwindcss.com/docs/ring-opacity
       */
      "ring-opacity": [{
        "ring-opacity": [opacity]
      }],
      /**
       * Ring Offset Width
       * @see https://tailwindcss.com/docs/ring-offset-width
       */
      "ring-offset-w": [{
        "ring-offset": [isLength, isArbitraryLength]
      }],
      /**
       * Ring Offset Color
       * @see https://tailwindcss.com/docs/ring-offset-color
       */
      "ring-offset-color": [{
        "ring-offset": [colors]
      }],
      // Effects
      /**
       * Box Shadow
       * @see https://tailwindcss.com/docs/box-shadow
       */
      shadow: [{
        shadow: ["", "inner", "none", isTshirtSize, isArbitraryShadow]
      }],
      /**
       * Box Shadow Color
       * @see https://tailwindcss.com/docs/box-shadow-color
       */
      "shadow-color": [{
        shadow: [isAny]
      }],
      /**
       * Opacity
       * @see https://tailwindcss.com/docs/opacity
       */
      opacity: [{
        opacity: [opacity]
      }],
      /**
       * Mix Blend Mode
       * @see https://tailwindcss.com/docs/mix-blend-mode
       */
      "mix-blend": [{
        "mix-blend": [...getBlendModes(), "plus-lighter", "plus-darker"]
      }],
      /**
       * Background Blend Mode
       * @see https://tailwindcss.com/docs/background-blend-mode
       */
      "bg-blend": [{
        "bg-blend": getBlendModes()
      }],
      // Filters
      /**
       * Filter
       * @deprecated since Tailwind CSS v3.0.0
       * @see https://tailwindcss.com/docs/filter
       */
      filter: [{
        filter: ["", "none"]
      }],
      /**
       * Blur
       * @see https://tailwindcss.com/docs/blur
       */
      blur: [{
        blur: [blur]
      }],
      /**
       * Brightness
       * @see https://tailwindcss.com/docs/brightness
       */
      brightness: [{
        brightness: [brightness]
      }],
      /**
       * Contrast
       * @see https://tailwindcss.com/docs/contrast
       */
      contrast: [{
        contrast: [contrast]
      }],
      /**
       * Drop Shadow
       * @see https://tailwindcss.com/docs/drop-shadow
       */
      "drop-shadow": [{
        "drop-shadow": ["", "none", isTshirtSize, isArbitraryValue]
      }],
      /**
       * Grayscale
       * @see https://tailwindcss.com/docs/grayscale
       */
      grayscale: [{
        grayscale: [grayscale]
      }],
      /**
       * Hue Rotate
       * @see https://tailwindcss.com/docs/hue-rotate
       */
      "hue-rotate": [{
        "hue-rotate": [hueRotate]
      }],
      /**
       * Invert
       * @see https://tailwindcss.com/docs/invert
       */
      invert: [{
        invert: [invert]
      }],
      /**
       * Saturate
       * @see https://tailwindcss.com/docs/saturate
       */
      saturate: [{
        saturate: [saturate]
      }],
      /**
       * Sepia
       * @see https://tailwindcss.com/docs/sepia
       */
      sepia: [{
        sepia: [sepia]
      }],
      /**
       * Backdrop Filter
       * @deprecated since Tailwind CSS v3.0.0
       * @see https://tailwindcss.com/docs/backdrop-filter
       */
      "backdrop-filter": [{
        "backdrop-filter": ["", "none"]
      }],
      /**
       * Backdrop Blur
       * @see https://tailwindcss.com/docs/backdrop-blur
       */
      "backdrop-blur": [{
        "backdrop-blur": [blur]
      }],
      /**
       * Backdrop Brightness
       * @see https://tailwindcss.com/docs/backdrop-brightness
       */
      "backdrop-brightness": [{
        "backdrop-brightness": [brightness]
      }],
      /**
       * Backdrop Contrast
       * @see https://tailwindcss.com/docs/backdrop-contrast
       */
      "backdrop-contrast": [{
        "backdrop-contrast": [contrast]
      }],
      /**
       * Backdrop Grayscale
       * @see https://tailwindcss.com/docs/backdrop-grayscale
       */
      "backdrop-grayscale": [{
        "backdrop-grayscale": [grayscale]
      }],
      /**
       * Backdrop Hue Rotate
       * @see https://tailwindcss.com/docs/backdrop-hue-rotate
       */
      "backdrop-hue-rotate": [{
        "backdrop-hue-rotate": [hueRotate]
      }],
      /**
       * Backdrop Invert
       * @see https://tailwindcss.com/docs/backdrop-invert
       */
      "backdrop-invert": [{
        "backdrop-invert": [invert]
      }],
      /**
       * Backdrop Opacity
       * @see https://tailwindcss.com/docs/backdrop-opacity
       */
      "backdrop-opacity": [{
        "backdrop-opacity": [opacity]
      }],
      /**
       * Backdrop Saturate
       * @see https://tailwindcss.com/docs/backdrop-saturate
       */
      "backdrop-saturate": [{
        "backdrop-saturate": [saturate]
      }],
      /**
       * Backdrop Sepia
       * @see https://tailwindcss.com/docs/backdrop-sepia
       */
      "backdrop-sepia": [{
        "backdrop-sepia": [sepia]
      }],
      // Tables
      /**
       * Border Collapse
       * @see https://tailwindcss.com/docs/border-collapse
       */
      "border-collapse": [{
        border: ["collapse", "separate"]
      }],
      /**
       * Border Spacing
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing": [{
        "border-spacing": [borderSpacing]
      }],
      /**
       * Border Spacing X
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing-x": [{
        "border-spacing-x": [borderSpacing]
      }],
      /**
       * Border Spacing Y
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing-y": [{
        "border-spacing-y": [borderSpacing]
      }],
      /**
       * Table Layout
       * @see https://tailwindcss.com/docs/table-layout
       */
      "table-layout": [{
        table: ["auto", "fixed"]
      }],
      /**
       * Caption Side
       * @see https://tailwindcss.com/docs/caption-side
       */
      caption: [{
        caption: ["top", "bottom"]
      }],
      // Transitions and Animation
      /**
       * Tranisition Property
       * @see https://tailwindcss.com/docs/transition-property
       */
      transition: [{
        transition: ["none", "all", "", "colors", "opacity", "shadow", "transform", isArbitraryValue]
      }],
      /**
       * Transition Duration
       * @see https://tailwindcss.com/docs/transition-duration
       */
      duration: [{
        duration: getNumberAndArbitrary()
      }],
      /**
       * Transition Timing Function
       * @see https://tailwindcss.com/docs/transition-timing-function
       */
      ease: [{
        ease: ["linear", "in", "out", "in-out", isArbitraryValue]
      }],
      /**
       * Transition Delay
       * @see https://tailwindcss.com/docs/transition-delay
       */
      delay: [{
        delay: getNumberAndArbitrary()
      }],
      /**
       * Animation
       * @see https://tailwindcss.com/docs/animation
       */
      animate: [{
        animate: ["none", "spin", "ping", "pulse", "bounce", isArbitraryValue]
      }],
      // Transforms
      /**
       * Transform
       * @see https://tailwindcss.com/docs/transform
       */
      transform: [{
        transform: ["", "gpu", "none"]
      }],
      /**
       * Scale
       * @see https://tailwindcss.com/docs/scale
       */
      scale: [{
        scale: [scale]
      }],
      /**
       * Scale X
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-x": [{
        "scale-x": [scale]
      }],
      /**
       * Scale Y
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-y": [{
        "scale-y": [scale]
      }],
      /**
       * Rotate
       * @see https://tailwindcss.com/docs/rotate
       */
      rotate: [{
        rotate: [isInteger, isArbitraryValue]
      }],
      /**
       * Translate X
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-x": [{
        "translate-x": [translate]
      }],
      /**
       * Translate Y
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-y": [{
        "translate-y": [translate]
      }],
      /**
       * Skew X
       * @see https://tailwindcss.com/docs/skew
       */
      "skew-x": [{
        "skew-x": [skew]
      }],
      /**
       * Skew Y
       * @see https://tailwindcss.com/docs/skew
       */
      "skew-y": [{
        "skew-y": [skew]
      }],
      /**
       * Transform Origin
       * @see https://tailwindcss.com/docs/transform-origin
       */
      "transform-origin": [{
        origin: ["center", "top", "top-right", "right", "bottom-right", "bottom", "bottom-left", "left", "top-left", isArbitraryValue]
      }],
      // Interactivity
      /**
       * Accent Color
       * @see https://tailwindcss.com/docs/accent-color
       */
      accent: [{
        accent: ["auto", colors]
      }],
      /**
       * Appearance
       * @see https://tailwindcss.com/docs/appearance
       */
      appearance: [{
        appearance: ["none", "auto"]
      }],
      /**
       * Cursor
       * @see https://tailwindcss.com/docs/cursor
       */
      cursor: [{
        cursor: ["auto", "default", "pointer", "wait", "text", "move", "help", "not-allowed", "none", "context-menu", "progress", "cell", "crosshair", "vertical-text", "alias", "copy", "no-drop", "grab", "grabbing", "all-scroll", "col-resize", "row-resize", "n-resize", "e-resize", "s-resize", "w-resize", "ne-resize", "nw-resize", "se-resize", "sw-resize", "ew-resize", "ns-resize", "nesw-resize", "nwse-resize", "zoom-in", "zoom-out", isArbitraryValue]
      }],
      /**
       * Caret Color
       * @see https://tailwindcss.com/docs/just-in-time-mode#caret-color-utilities
       */
      "caret-color": [{
        caret: [colors]
      }],
      /**
       * Pointer Events
       * @see https://tailwindcss.com/docs/pointer-events
       */
      "pointer-events": [{
        "pointer-events": ["none", "auto"]
      }],
      /**
       * Resize
       * @see https://tailwindcss.com/docs/resize
       */
      resize: [{
        resize: ["none", "y", "x", ""]
      }],
      /**
       * Scroll Behavior
       * @see https://tailwindcss.com/docs/scroll-behavior
       */
      "scroll-behavior": [{
        scroll: ["auto", "smooth"]
      }],
      /**
       * Scroll Margin
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-m": [{
        "scroll-m": getSpacingWithArbitrary()
      }],
      /**
       * Scroll Margin X
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mx": [{
        "scroll-mx": getSpacingWithArbitrary()
      }],
      /**
       * Scroll Margin Y
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-my": [{
        "scroll-my": getSpacingWithArbitrary()
      }],
      /**
       * Scroll Margin Start
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-ms": [{
        "scroll-ms": getSpacingWithArbitrary()
      }],
      /**
       * Scroll Margin End
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-me": [{
        "scroll-me": getSpacingWithArbitrary()
      }],
      /**
       * Scroll Margin Top
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mt": [{
        "scroll-mt": getSpacingWithArbitrary()
      }],
      /**
       * Scroll Margin Right
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mr": [{
        "scroll-mr": getSpacingWithArbitrary()
      }],
      /**
       * Scroll Margin Bottom
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mb": [{
        "scroll-mb": getSpacingWithArbitrary()
      }],
      /**
       * Scroll Margin Left
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-ml": [{
        "scroll-ml": getSpacingWithArbitrary()
      }],
      /**
       * Scroll Padding
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-p": [{
        "scroll-p": getSpacingWithArbitrary()
      }],
      /**
       * Scroll Padding X
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-px": [{
        "scroll-px": getSpacingWithArbitrary()
      }],
      /**
       * Scroll Padding Y
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-py": [{
        "scroll-py": getSpacingWithArbitrary()
      }],
      /**
       * Scroll Padding Start
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-ps": [{
        "scroll-ps": getSpacingWithArbitrary()
      }],
      /**
       * Scroll Padding End
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pe": [{
        "scroll-pe": getSpacingWithArbitrary()
      }],
      /**
       * Scroll Padding Top
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pt": [{
        "scroll-pt": getSpacingWithArbitrary()
      }],
      /**
       * Scroll Padding Right
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pr": [{
        "scroll-pr": getSpacingWithArbitrary()
      }],
      /**
       * Scroll Padding Bottom
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pb": [{
        "scroll-pb": getSpacingWithArbitrary()
      }],
      /**
       * Scroll Padding Left
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pl": [{
        "scroll-pl": getSpacingWithArbitrary()
      }],
      /**
       * Scroll Snap Align
       * @see https://tailwindcss.com/docs/scroll-snap-align
       */
      "snap-align": [{
        snap: ["start", "end", "center", "align-none"]
      }],
      /**
       * Scroll Snap Stop
       * @see https://tailwindcss.com/docs/scroll-snap-stop
       */
      "snap-stop": [{
        snap: ["normal", "always"]
      }],
      /**
       * Scroll Snap Type
       * @see https://tailwindcss.com/docs/scroll-snap-type
       */
      "snap-type": [{
        snap: ["none", "x", "y", "both"]
      }],
      /**
       * Scroll Snap Type Strictness
       * @see https://tailwindcss.com/docs/scroll-snap-type
       */
      "snap-strictness": [{
        snap: ["mandatory", "proximity"]
      }],
      /**
       * Touch Action
       * @see https://tailwindcss.com/docs/touch-action
       */
      touch: [{
        touch: ["auto", "none", "manipulation"]
      }],
      /**
       * Touch Action X
       * @see https://tailwindcss.com/docs/touch-action
       */
      "touch-x": [{
        "touch-pan": ["x", "left", "right"]
      }],
      /**
       * Touch Action Y
       * @see https://tailwindcss.com/docs/touch-action
       */
      "touch-y": [{
        "touch-pan": ["y", "up", "down"]
      }],
      /**
       * Touch Action Pinch Zoom
       * @see https://tailwindcss.com/docs/touch-action
       */
      "touch-pz": ["touch-pinch-zoom"],
      /**
       * User Select
       * @see https://tailwindcss.com/docs/user-select
       */
      select: [{
        select: ["none", "text", "all", "auto"]
      }],
      /**
       * Will Change
       * @see https://tailwindcss.com/docs/will-change
       */
      "will-change": [{
        "will-change": ["auto", "scroll", "contents", "transform", isArbitraryValue]
      }],
      // SVG
      /**
       * Fill
       * @see https://tailwindcss.com/docs/fill
       */
      fill: [{
        fill: [colors, "none"]
      }],
      /**
       * Stroke Width
       * @see https://tailwindcss.com/docs/stroke-width
       */
      "stroke-w": [{
        stroke: [isLength, isArbitraryLength, isArbitraryNumber]
      }],
      /**
       * Stroke
       * @see https://tailwindcss.com/docs/stroke
       */
      stroke: [{
        stroke: [colors, "none"]
      }],
      // Accessibility
      /**
       * Screen Readers
       * @see https://tailwindcss.com/docs/screen-readers
       */
      sr: ["sr-only", "not-sr-only"],
      /**
       * Forced Color Adjust
       * @see https://tailwindcss.com/docs/forced-color-adjust
       */
      "forced-color-adjust": [{
        "forced-color-adjust": ["auto", "none"]
      }]
    },
    conflictingClassGroups: {
      overflow: ["overflow-x", "overflow-y"],
      overscroll: ["overscroll-x", "overscroll-y"],
      inset: ["inset-x", "inset-y", "start", "end", "top", "right", "bottom", "left"],
      "inset-x": ["right", "left"],
      "inset-y": ["top", "bottom"],
      flex: ["basis", "grow", "shrink"],
      gap: ["gap-x", "gap-y"],
      p: ["px", "py", "ps", "pe", "pt", "pr", "pb", "pl"],
      px: ["pr", "pl"],
      py: ["pt", "pb"],
      m: ["mx", "my", "ms", "me", "mt", "mr", "mb", "ml"],
      mx: ["mr", "ml"],
      my: ["mt", "mb"],
      size: ["w", "h"],
      "font-size": ["leading"],
      "fvn-normal": ["fvn-ordinal", "fvn-slashed-zero", "fvn-figure", "fvn-spacing", "fvn-fraction"],
      "fvn-ordinal": ["fvn-normal"],
      "fvn-slashed-zero": ["fvn-normal"],
      "fvn-figure": ["fvn-normal"],
      "fvn-spacing": ["fvn-normal"],
      "fvn-fraction": ["fvn-normal"],
      "line-clamp": ["display", "overflow"],
      rounded: ["rounded-s", "rounded-e", "rounded-t", "rounded-r", "rounded-b", "rounded-l", "rounded-ss", "rounded-se", "rounded-ee", "rounded-es", "rounded-tl", "rounded-tr", "rounded-br", "rounded-bl"],
      "rounded-s": ["rounded-ss", "rounded-es"],
      "rounded-e": ["rounded-se", "rounded-ee"],
      "rounded-t": ["rounded-tl", "rounded-tr"],
      "rounded-r": ["rounded-tr", "rounded-br"],
      "rounded-b": ["rounded-br", "rounded-bl"],
      "rounded-l": ["rounded-tl", "rounded-bl"],
      "border-spacing": ["border-spacing-x", "border-spacing-y"],
      "border-w": ["border-w-s", "border-w-e", "border-w-t", "border-w-r", "border-w-b", "border-w-l"],
      "border-w-x": ["border-w-r", "border-w-l"],
      "border-w-y": ["border-w-t", "border-w-b"],
      "border-color": ["border-color-s", "border-color-e", "border-color-t", "border-color-r", "border-color-b", "border-color-l"],
      "border-color-x": ["border-color-r", "border-color-l"],
      "border-color-y": ["border-color-t", "border-color-b"],
      "scroll-m": ["scroll-mx", "scroll-my", "scroll-ms", "scroll-me", "scroll-mt", "scroll-mr", "scroll-mb", "scroll-ml"],
      "scroll-mx": ["scroll-mr", "scroll-ml"],
      "scroll-my": ["scroll-mt", "scroll-mb"],
      "scroll-p": ["scroll-px", "scroll-py", "scroll-ps", "scroll-pe", "scroll-pt", "scroll-pr", "scroll-pb", "scroll-pl"],
      "scroll-px": ["scroll-pr", "scroll-pl"],
      "scroll-py": ["scroll-pt", "scroll-pb"],
      touch: ["touch-x", "touch-y", "touch-pz"],
      "touch-x": ["touch"],
      "touch-y": ["touch"],
      "touch-pz": ["touch"]
    },
    conflictingClassGroupModifiers: {
      "font-size": ["leading"]
    }
  };
};
var twMerge = /* @__PURE__ */ createTailwindMerge(getDefaultConfig);

// src/lib/cn.js
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// src/molecules/TopScrollX.jsx
import { Fragment, jsx as jsx3, jsxs as jsxs3 } from "react/jsx-runtime";
function TopScrollX({
  children,
  className,
  ariaLabel = "Tabella scorrevole"
}) {
  const topRef = useRef(null);
  const bodyRef = useRef(null);
  const syncing = useRef(false);
  const [scrollWidth, setScrollWidth] = useState2(0);
  const [overflow, setOverflow] = useState2(false);
  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return void 0;
    const measure = () => {
      setScrollWidth(body.scrollWidth);
      setOverflow(body.scrollWidth > body.clientWidth + 1);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return void 0;
    const ro = new ResizeObserver(measure);
    ro.observe(body);
    if (body.firstElementChild) ro.observe(body.firstElementChild);
    return () => ro.disconnect();
  }, [children]);
  const follow = (from, to) => {
    if (syncing.current) {
      syncing.current = false;
      return;
    }
    if (to.current && from.current && to.current.scrollLeft !== from.current.scrollLeft) {
      syncing.current = true;
      to.current.scrollLeft = from.current.scrollLeft;
    }
  };
  return /* @__PURE__ */ jsxs3(Fragment, { children: [
    overflow && /* @__PURE__ */ jsx3(
      "div",
      {
        ref: topRef,
        "data-testid": "top-scroll-x",
        onScroll: () => follow(topRef, bodyRef),
        className: "overflow-x-auto overflow-y-hidden border-b",
        "aria-hidden": "true",
        children: /* @__PURE__ */ jsx3("div", { style: { width: scrollWidth, height: 1 } })
      }
    ),
    /* @__PURE__ */ jsx3(
      "div",
      {
        ref: bodyRef,
        onScroll: () => follow(bodyRef, topRef),
        tabIndex: overflow ? 0 : void 0,
        role: overflow ? "region" : void 0,
        "aria-label": overflow ? ariaLabel : void 0,
        className: cn(
          "relative overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
          className
        ),
        children
      }
    )
  ] });
}

// src/utenti/TabellaUtenti.jsx
import { jsx as jsx4, jsxs as jsxs4 } from "react/jsx-runtime";
var COLONNE = ["Nome", "Email", "Ruolo", "Aree", "Altri portali", "Ultimo accesso", "Stato", ""];
var AREA = `${pillola} bg-white text-slate-600 ring-slate-200 dark:bg-white/[0.04] dark:text-slate-300 dark:ring-white/10`;
function Aree({ organigramma }) {
  const voci = [
    ...organigramma?.generale ? [["generale", `Generale \xB7 ${organigramma.generale}`]] : [],
    ...(organigramma?.aree || []).map((a) => [a.area, `${a.nome} \xB7 ${a.ruolo}`])
  ];
  if (!voci.length) return /* @__PURE__ */ jsx4("span", { className: "text-slate-500 dark:text-slate-400", children: "\u2014" });
  return /* @__PURE__ */ jsx4("div", { className: "flex max-w-[260px] flex-wrap gap-1", children: voci.map(([k, t]) => /* @__PURE__ */ jsx4("span", { title: t, className: `${AREA} block max-w-[200px] truncate`, children: t }, k)) });
}
var CELLA = "px-3 py-2.5 align-middle";
function Azione({ titolo, icona: Icona, onClick, pericolo }) {
  return /* @__PURE__ */ jsx4(
    "button",
    {
      type: "button",
      title: titolo,
      "aria-label": titolo,
      onClick,
      className: `${ICONA_AZIONE} ${pericolo ? "hover:!bg-red-50 hover:!text-red-600 dark:hover:!bg-red-500/10 dark:hover:!text-red-400" : ""}`,
      children: /* @__PURE__ */ jsx4(Icona, { className: "h-4 w-4" })
    }
  );
}
var STATI = {
  creato: ["Creato", "bg-slate-400"],
  invito_inviato: ["Invito inviato", "bg-amber-500"],
  invito_scaduto: ["Invito scaduto", "bg-red-500"],
  registrato: ["Registrato", "bg-emerald-500"],
  disattivato: ["Disattivato", "bg-slate-300 dark:bg-slate-600"]
};
var CON_INVITO = ["creato", "invito_inviato", "invito_scaduto"];
function statoDi(u) {
  return u.stato || (u.is_active ? "registrato" : "disattivato");
}
function Stato({ utente }) {
  const stato = statoDi(utente);
  const [etichetta, colore] = STATI[stato] || [stato, "bg-slate-300"];
  return /* @__PURE__ */ jsxs4("span", { className: "inline-flex flex-col text-[12px] text-slate-600 dark:text-slate-300", children: [
    /* @__PURE__ */ jsxs4("span", { className: "inline-flex items-center gap-1.5", children: [
      /* @__PURE__ */ jsx4("span", { className: `h-1.5 w-1.5 rounded-full ${colore}` }),
      etichetta
    ] }),
    stato === "invito_inviato" && utente.invito_scade_il && /* @__PURE__ */ jsx4("span", { className: "pl-3 text-[11px] text-slate-500 dark:text-slate-400", children: `scade il ${new Date(utente.invito_scade_il).toLocaleDateString("it-IT")}` })
  ] });
}
function RigaScheletro() {
  return /* @__PURE__ */ jsx4("tr", { className: "animate-pulse", children: COLONNE.map((c, i) => /* @__PURE__ */ jsx4("td", { className: CELLA, children: /* @__PURE__ */ jsx4("div", { className: "h-3.5 rounded bg-slate-100 dark:bg-white/[0.06]", style: { width: `${50 + i * 17 % 40}%` } }) }, i)) });
}
function TabellaUtenti({ utenti, caricando, attore, apertoId, onAzione }) {
  const adminPlus = livello(attore?.ruolo) >= LIVELLO.admin;
  return /* @__PURE__ */ jsx4("div", { className: "rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900", children: /* @__PURE__ */ jsx4(TopScrollX, { ariaLabel: "Tabella utenti scorrevole", children: /* @__PURE__ */ jsxs4("table", { className: "min-w-full text-left text-[13px]", children: [
    /* @__PURE__ */ jsx4("thead", { className: "border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:border-white/[0.06] dark:bg-white/[0.02] dark:text-slate-400", children: /* @__PURE__ */ jsx4("tr", { children: COLONNE.map((c, i) => /* @__PURE__ */ jsx4("th", { scope: "col", className: `${CELLA} ${i === COLONNE.length - 1 ? "text-right" : ""}`, children: c || /* @__PURE__ */ jsx4("span", { className: "sr-only", children: "Azioni" }) }, i)) }) }),
    /* @__PURE__ */ jsxs4("tbody", { className: "divide-y divide-slate-100 dark:divide-white/[0.06]", children: [
      caricando && utenti.length === 0 && [0, 1, 2, 3].map((i) => /* @__PURE__ */ jsx4(RigaScheletro, {}, i)),
      utenti.map((u) => {
        const io = u.id === attore?.id;
        return /* @__PURE__ */ jsxs4(
          "tr",
          {
            className: `transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.02] ${u.is_active ? "" : "bg-slate-50 dark:bg-white/[0.03]"} ${u.id === apertoId ? "bg-brand-50/60 dark:bg-brand-500/5" : ""}`,
            children: [
              /* @__PURE__ */ jsxs4("td", { className: `${CELLA} font-medium text-slate-800 dark:text-slate-100`, children: [
                nomeCompleto(u),
                io && /* @__PURE__ */ jsx4("span", { className: "ml-1.5 text-[11px] font-normal text-slate-500 dark:text-slate-400", children: "(tu)" })
              ] }),
              /* @__PURE__ */ jsx4("td", { className: `${CELLA} text-slate-600 dark:text-slate-300`, children: u.email || "\u2014" }),
              /* @__PURE__ */ jsxs4("td", { className: CELLA, children: [
                /* @__PURE__ */ jsx4(BadgeRuolo, { ruolo: u.ruolo }),
                u.origine && /* @__PURE__ */ jsx4("div", { className: "mt-0.5 whitespace-nowrap text-[11px] text-slate-500 dark:text-slate-400", children: testoOrigine(u.origine) })
              ] }),
              /* @__PURE__ */ jsx4("td", { className: CELLA, children: /* @__PURE__ */ jsx4(Aree, { organigramma: u.organigramma }) }),
              /* @__PURE__ */ jsx4("td", { className: CELLA, children: /* @__PURE__ */ jsx4(AltriPortali, { portali: u.altri_portali?.filter((p) => p.ruolo) }) }),
              /* @__PURE__ */ jsx4("td", { className: `${CELLA} text-slate-500 dark:text-slate-400`, children: u.last_login ? /* @__PURE__ */ jsx4(DataOra, { value: u.last_login }) : "mai" }),
              /* @__PURE__ */ jsx4("td", { className: CELLA, children: /* @__PURE__ */ jsx4(Stato, { utente: u }) }),
              /* @__PURE__ */ jsx4("td", { className: `${CELLA} whitespace-nowrap text-right`, children: /* @__PURE__ */ jsxs4("div", { className: "inline-flex gap-0.5", children: [
                /* @__PURE__ */ jsx4(Azione, { titolo: "Ruoli e accessi", icona: Network, onClick: () => onAzione("ruoli", u) }),
                /* @__PURE__ */ jsx4(Azione, { titolo: "Modifica", icona: Pencil, onClick: () => onAzione("modifica", u) }),
                CON_INVITO.includes(statoDi(u)) && /* @__PURE__ */ jsx4(Azione, { titolo: "Rimanda invito", icona: Send, onClick: () => onAzione("rimanda", u) }),
                /* @__PURE__ */ jsx4(Azione, { titolo: "Reimposta password", icona: KeyRound, onClick: () => onAzione("password", u) }),
                !io && /* @__PURE__ */ jsx4(Azione, { titolo: "Togli accesso", icona: UserMinus, onClick: () => onAzione("togli", u) }),
                !io && adminPlus && u.is_active && /* @__PURE__ */ jsx4(Azione, { titolo: "Disattiva", icona: UserX, onClick: () => onAzione("disattiva", u) }),
                !io && adminPlus && !u.is_active && /* @__PURE__ */ jsx4(Azione, { titolo: "Riattiva", icona: RotateCcw, onClick: () => onAzione("riattiva", u) }),
                !io && adminPlus && /* @__PURE__ */ jsx4(Azione, { titolo: "Elimina", icona: Trash2, pericolo: true, onClick: () => onAzione("elimina", u) })
              ] }) })
            ]
          },
          u.id
        );
      })
    ] })
  ] }) }) });
}

// src/utenti/Interruttore.jsx
import { jsx as jsx5, jsxs as jsxs5 } from "react/jsx-runtime";
function Interruttore({
  attivo,
  onCambia,
  etichetta,
  disabilitato = false
}) {
  return /* @__PURE__ */ jsxs5(
    "button",
    {
      type: "button",
      role: "switch",
      "aria-checked": attivo,
      disabled: disabilitato,
      onClick: () => onCambia(!attivo),
      className: "group inline-flex items-center gap-2 text-[13px] text-slate-600 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-300",
      children: [
        /* @__PURE__ */ jsx5(
          "span",
          {
            className: `relative inline-flex h-5 w-9 flex-shrink-0 items-center rounded-full transition-colors duration-200 group-focus-visible:ring-2 group-focus-visible:ring-brand-500/60 ${attivo ? "bg-brand-600 dark:bg-brand-500" : "bg-slate-300 dark:bg-white/15"}`,
            children: /* @__PURE__ */ jsx5(
              "span",
              {
                className: `inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ${attivo ? "translate-x-[18px]" : "translate-x-0.5"}`
              }
            )
          }
        ),
        etichetta
      ]
    }
  );
}

// src/utenti/FinestraNuovoUtente.jsx
import { useState as useState5 } from "react";
import { UserCheck } from "lucide-react";

// src/utenti/Finestra.jsx
import { useEffect as useEffect2, useId, useRef as useRef2, useState as useState3 } from "react";
import { X } from "lucide-react";
import { jsx as jsx6, jsxs as jsxs6 } from "react/jsx-runtime";
var FOCUSABILI = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
function Finestra({ titolo, onChiudi, children, piede, larghezza = "max-w-lg", bloccata = false }) {
  const pannello = useRef2(null);
  const idTitolo = useId();
  const chiudiRef = useRef2(onChiudi);
  chiudiRef.current = onChiudi;
  const [apritore] = useState3(() => typeof document !== "undefined" ? document.activeElement : null);
  useEffect2(() => {
    const nodo = pannello.current;
    if (nodo && !nodo.contains(document.activeElement)) {
      const iniziale = nodo.querySelector("[data-autofocus]") || nodo.querySelector(FOCUSABILI);
      (iniziale || nodo).focus();
    }
    return () => {
      if (apritore && apritore !== document.body && document.contains(apritore)) apritore.focus();
    };
  }, [apritore]);
  const chiudibile = !bloccata;
  function tasto(e) {
    if (e.key === "Escape") {
      e.stopPropagation();
      if (chiudibile) chiudiRef.current?.();
      return;
    }
    if (e.key !== "Tab") return;
    const elementi = Array.from(pannello.current?.querySelectorAll(FOCUSABILI) || []);
    if (!elementi.length) return;
    const primo = elementi[0];
    const ultimo = elementi[elementi.length - 1];
    if (e.shiftKey && document.activeElement === primo) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primo.focus();
    }
  }
  return /* @__PURE__ */ jsxs6(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center p-4",
      onKeyDown: tasto,
      children: [
        /* @__PURE__ */ jsx6(
          "div",
          {
            className: "absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] dark:bg-black/60",
            onMouseDown: () => chiudibile && chiudiRef.current?.(),
            "aria-hidden": "true"
          }
        ),
        /* @__PURE__ */ jsxs6(
          "div",
          {
            ref: pannello,
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": idTitolo,
            tabIndex: -1,
            className: `relative flex max-h-[90vh] w-full ${larghezza} flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl focus:outline-none dark:border-white/10 dark:bg-slate-900`,
            children: [
              /* @__PURE__ */ jsxs6("div", { className: "flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.06]", children: [
                /* @__PURE__ */ jsx6("h2", { id: idTitolo, className: "text-[15px] font-semibold text-slate-800 dark:text-slate-100", children: titolo }),
                chiudibile && /* @__PURE__ */ jsx6(
                  "button",
                  {
                    type: "button",
                    onClick: () => chiudiRef.current?.(),
                    "aria-label": "Chiudi finestra",
                    className: "rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-slate-200",
                    children: /* @__PURE__ */ jsx6(X, { className: "h-4 w-4" })
                  }
                )
              ] }),
              /* @__PURE__ */ jsx6("div", { className: "flex-1 space-y-4 overflow-y-auto px-5 py-4", children }),
              piede && /* @__PURE__ */ jsx6("div", { className: "flex justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3 dark:border-white/[0.06] dark:bg-white/[0.02]", children: piede })
            ]
          }
        )
      ]
    }
  );
}

// src/utenti/SelettoreRuolo.jsx
import { useRef as useRef3 } from "react";
import { jsx as jsx7, jsxs as jsxs7 } from "react/jsx-runtime";
function SelettoreRuolo({ ruoli, valore, onCambia, etichetta = "Ruolo" }) {
  const gruppo = useRef3(null);
  function tasto(e, indice) {
    const passo = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!passo) return;
    e.preventDefault();
    const prossimo = (indice + passo + ruoli.length) % ruoli.length;
    onCambia(ruoli[prossimo]);
    gruppo.current?.querySelectorAll('[role="radio"]')[prossimo]?.focus();
  }
  return /* @__PURE__ */ jsxs7("div", { children: [
    /* @__PURE__ */ jsx7("span", { className: "mb-1 block text-[12px] font-medium text-slate-600 dark:text-slate-300", children: etichetta }),
    /* @__PURE__ */ jsx7(
      "div",
      {
        ref: gruppo,
        role: "radiogroup",
        "aria-label": etichetta,
        className: "inline-flex flex-wrap gap-0.5 rounded-lg bg-slate-100 p-0.5 dark:bg-white/[0.06]",
        children: ruoli.map((r2, i) => {
          const scelto = r2 === valore;
          return /* @__PURE__ */ jsx7(
            "button",
            {
              type: "button",
              role: "radio",
              "aria-checked": scelto,
              tabIndex: scelto || !valore && i === 0 ? 0 : -1,
              onClick: () => onCambia(r2),
              onKeyDown: (e) => tasto(e, i),
              className: `rounded-md px-3 py-1.5 text-[12.5px] font-medium capitalize transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/60 ${scelto ? "bg-white text-brand-700 shadow-sm dark:bg-slate-800 dark:text-brand-300" : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"}`,
              children: etichettaRuolo(r2)
            },
            r2
          );
        })
      }
    )
  ] });
}

// src/utenti/Campo.jsx
import { useId as useId2 } from "react";
import { AlertCircle, Info } from "lucide-react";
import { jsx as jsx8, jsxs as jsxs8 } from "react/jsx-runtime";
function Campo({
  etichetta,
  valore,
  onCambia,
  tipo = "text",
  nota,
  autoFocus,
  obbligatorio,
  ...resto
}) {
  const id = useId2();
  return /* @__PURE__ */ jsxs8("div", { children: [
    /* @__PURE__ */ jsxs8("label", { htmlFor: id, className: ETICHETTA, children: [
      etichetta,
      obbligatorio && /* @__PURE__ */ jsx8("span", { className: "text-red-500 dark:text-red-400", children: " *" })
    ] }),
    /* @__PURE__ */ jsx8(
      "input",
      {
        id,
        type: tipo,
        value: valore,
        onChange: (e) => onCambia(e.target.value),
        "data-autofocus": autoFocus ? "" : void 0,
        "aria-required": obbligatorio || void 0,
        className: INPUT,
        ...resto
      }
    ),
    nota && /* @__PURE__ */ jsx8("p", { className: "mt-1 text-[11px] text-slate-500 dark:text-slate-400", children: nota })
  ] });
}
function MessaggioErrore({ children }) {
  if (!children) return null;
  return /* @__PURE__ */ jsxs8(
    "div",
    {
      role: "alert",
      className: "flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12.5px] text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300",
      children: [
        /* @__PURE__ */ jsx8(AlertCircle, { className: "mt-0.5 h-4 w-4 flex-shrink-0" }),
        /* @__PURE__ */ jsx8("span", { children })
      ]
    }
  );
}
function Nota({ children }) {
  return /* @__PURE__ */ jsxs8("div", { className: "flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[12px] text-slate-600 dark:bg-white/[0.04] dark:text-slate-400", children: [
    /* @__PURE__ */ jsx8(Info, { className: "mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-slate-400 dark:text-slate-500" }),
    /* @__PURE__ */ jsx8("span", { children })
  ] });
}

// src/utenti/InterruttoreAvvisa.jsx
import { jsx as jsx9, jsxs as jsxs9 } from "react/jsx-runtime";
function InterruttoreAvvisa({ attivo, onCambia, haEmail }) {
  return /* @__PURE__ */ jsxs9("div", { className: "space-y-1", children: [
    /* @__PURE__ */ jsx9(
      Interruttore,
      {
        attivo: haEmail && attivo,
        onCambia,
        etichetta: "Avvisa via email",
        disabilitato: !haEmail
      }
    ),
    !haEmail && /* @__PURE__ */ jsx9(Nota, { children: "Nessuna email in anagrafica: non \xE8 possibile avvisare." })
  ] });
}

// src/utenti/useAzione.js
import { useCallback, useEffect as useEffect3, useRef as useRef4, useState as useState4 } from "react";
function useAzione() {
  const [inCorso, setInCorso] = useState4(false);
  const [errore, setErrore] = useState4(null);
  const montato = useRef4(true);
  useEffect3(() => {
    montato.current = true;
    return () => {
      montato.current = false;
    };
  }, []);
  const esegui = useCallback(async (fn, gestisci) => {
    setInCorso(true);
    setErrore(null);
    try {
      return { ok: true, valore: await fn() };
    } catch (err) {
      if (montato.current && !gestisci?.(err)) setErrore(messaggioErrore(err));
      return { ok: false, err };
    } finally {
      if (montato.current) setInCorso(false);
    }
  }, []);
  return { inCorso, errore, setErrore, esegui };
}

// src/utenti/FinestraNuovoUtente.jsx
import { Fragment as Fragment2, jsx as jsx10, jsxs as jsxs10 } from "react/jsx-runtime";
var NOTA_SESSIONI = "Dare l'accesso chiude le sessioni della persona su tutti i portali: dovr\xE0 rifare il login.";
function PersonaEsistente({
  utente,
  nomePortale,
  onDaiAccesso,
  inCorso,
  selettore,
  avvisa,
  onCambiaAvvisa
}) {
  let stato = null;
  if (utente.ruolo) stato = "Ha gi\xE0 accesso a questo portale.";
  else if (!utente.is_active)
    stato = "L'account \xE8 disattivato: riattivalo prima di dargli accesso.";
  return /* @__PURE__ */ jsxs10("div", { className: "space-y-3 rounded-lg border border-brand-200 bg-brand-50/60 p-4 dark:border-brand-500/30 dark:bg-brand-500/10", children: [
    /* @__PURE__ */ jsxs10("p", { className: "flex items-center gap-2 text-[14px] font-semibold text-slate-800 dark:text-slate-100", children: [
      /* @__PURE__ */ jsx10(UserCheck, { className: "h-4 w-4 text-brand-600 dark:text-brand-400" }),
      `${nomeCompleto(utente) === "\u2014" ? utente.username : nomeCompleto(utente)} esiste gi\xE0`
    ] }),
    /* @__PURE__ */ jsx10(ElencoPortali, { portali: utente.altri_portali }),
    stato ? /* @__PURE__ */ jsx10("p", { className: "text-[13px] text-slate-600 dark:text-slate-300", children: stato }) : /* @__PURE__ */ jsxs10(Fragment2, { children: [
      selettore,
      /* @__PURE__ */ jsx10(
        InterruttoreAvvisa,
        {
          attivo: avvisa,
          onCambia: onCambiaAvvisa,
          haEmail: Boolean(utente.email)
        }
      ),
      /* @__PURE__ */ jsx10(Nota, { children: NOTA_SESSIONI }),
      /* @__PURE__ */ jsx10(
        "button",
        {
          type: "button",
          onClick: onDaiAccesso,
          disabled: inCorso,
          className: BOTTONE.primario,
          children: `Dai accesso a ${nomePortale}`
        }
      )
    ] })
  ] });
}
function FinestraNuovoUtente({
  client,
  basePath,
  nomePortale,
  attore,
  onChiudi,
  onFatto,
  iniziale
}) {
  const ruoli = ruoliAssegnabili(attore?.ruolo);
  const [campi, setCampi] = useState5({
    username: iniziale?.username || "",
    email: iniziale?.email || "",
    nome: iniziale?.nome || "",
    cognome: iniziale?.cognome || ""
  });
  const [ruolo, setRuolo] = useState5("viewer");
  const [esistente, setEsistente] = useState5(null);
  const [avvisa, setAvvisa] = useState5(true);
  const [esito, setEsito] = useState5(null);
  const { inCorso, errore, esegui } = useAzione();
  const imposta = (k) => (v) => setCampi((c) => ({ ...c, [k]: v }));
  const nomeIncompleto = vuoto(campi.nome) || vuoto(campi.cognome);
  async function crea(e) {
    e.preventDefault();
    const corpo = {
      username: campi.username.trim(),
      email: testoONull(campi.email),
      nome: campi.nome.trim(),
      cognome: campi.cognome.trim(),
      ruolo
    };
    const r2 = await esegui(
      () => client.post(basePath, corpo),
      (err) => {
        const d = err?.body?.detail;
        if (err?.status === 409 && d?.codice === "esiste" && d.utente) {
          setEsistente(d.utente);
          return true;
        }
        return false;
      }
    );
    if (!r2.ok) return;
    onFatto?.();
    setEsito({ email_inviata: r2.valore?.email_inviata });
  }
  async function daiAccesso() {
    const r2 = await esegui(
      () => client.post(`${basePath}/${esistente.id}/accesso`, {
        ruolo,
        avvisa: Boolean(esistente.email) && avvisa
      })
    );
    if (!r2.ok) return;
    onFatto?.();
    setEsito({ accesso: true, testo: testoEsitoAccesso(r2.valore) });
  }
  const chiudi = /* @__PURE__ */ jsx10("button", { type: "button", onClick: onChiudi, className: BOTTONE.secondario, children: "Chiudi" });
  if (esito) {
    return /* @__PURE__ */ jsxs10(
      Finestra,
      {
        titolo: "Nuovo utente",
        onChiudi,
        piede: chiudi,
        children: [
          esito.accesso && /* @__PURE__ */ jsx10("p", { className: "text-[13px] text-slate-700 dark:text-slate-300", children: esito.testo }),
          !esito.accesso && /* @__PURE__ */ jsx10("p", { className: "text-[13px] text-slate-700 dark:text-slate-300", children: esito.email_inviata ? "Utente creato. Invito inviato per email." : "Utente creato. Invito non inviato: usa \xABRimanda invito\xBB dalla tabella." })
        ]
      }
    );
  }
  if (esistente) {
    return /* @__PURE__ */ jsxs10(Finestra, { titolo: "Nuovo utente", onChiudi, piede: chiudi, children: [
      /* @__PURE__ */ jsx10(
        PersonaEsistente,
        {
          utente: esistente,
          nomePortale,
          onDaiAccesso: daiAccesso,
          inCorso,
          selettore: /* @__PURE__ */ jsx10(SelettoreRuolo, { ruoli, valore: ruolo, onCambia: setRuolo }),
          avvisa,
          onCambiaAvvisa: setAvvisa
        }
      ),
      /* @__PURE__ */ jsx10(MessaggioErrore, { children: errore })
    ] });
  }
  return /* @__PURE__ */ jsx10(
    Finestra,
    {
      titolo: "Nuovo utente",
      onChiudi,
      piede: /* @__PURE__ */ jsxs10(Fragment2, { children: [
        /* @__PURE__ */ jsx10(
          "button",
          {
            type: "button",
            onClick: onChiudi,
            className: BOTTONE.secondario,
            children: "Annulla"
          }
        ),
        /* @__PURE__ */ jsx10(
          "button",
          {
            type: "submit",
            form: "vuscom-nuovo-utente",
            disabled: inCorso || campi.username.trim().length < 3 || vuoto(campi.email) || nomeIncompleto,
            className: BOTTONE.primario,
            children: "Crea e invia invito"
          }
        )
      ] }),
      children: /* @__PURE__ */ jsxs10("form", { id: "vuscom-nuovo-utente", onSubmit: crea, className: "space-y-3", children: [
        /* @__PURE__ */ jsx10(
          Campo,
          {
            etichetta: "Username",
            valore: campi.username,
            onCambia: imposta("username"),
            autoFocus: true,
            autoComplete: "off"
          }
        ),
        /* @__PURE__ */ jsx10(
          Campo,
          {
            etichetta: "Email",
            tipo: "email",
            valore: campi.email,
            onCambia: imposta("email"),
            autoComplete: "off",
            obbligatorio: true,
            nota: "Ricever\xE0 un invito per scegliere la propria password."
          }
        ),
        /* @__PURE__ */ jsxs10("div", { className: "grid grid-cols-1 gap-3 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsx10(
            Campo,
            {
              etichetta: "Nome",
              valore: campi.nome,
              onCambia: imposta("nome"),
              obbligatorio: true
            }
          ),
          /* @__PURE__ */ jsx10(
            Campo,
            {
              etichetta: "Cognome",
              valore: campi.cognome,
              onCambia: imposta("cognome"),
              obbligatorio: true
            }
          )
        ] }),
        /* @__PURE__ */ jsx10(SelettoreRuolo, { ruoli, valore: ruolo, onCambia: setRuolo }),
        /* @__PURE__ */ jsx10(MessaggioErrore, { children: errore })
      ] })
    }
  );
}

// src/utenti/FinestraAggiungiEsistente.jsx
import { useState as useState7 } from "react";
import { Check, Loader2, Search } from "lucide-react";

// src/utenti/useRicerca.js
import { useEffect as useEffect4, useState as useState6 } from "react";
var RITARDO_RICERCA_MS = 300;
var MINIMO_CARATTERI = 2;
function useRicerca({ client, basePath, testo }) {
  const [risultati, setRisultati] = useState6(null);
  const [cercando, setCercando] = useState6(false);
  const [errore, setErrore] = useState6(null);
  useEffect4(() => {
    const q = testo.trim();
    if (q.length < MINIMO_CARATTERI) {
      setRisultati(null);
      setCercando(false);
      setErrore(null);
      return void 0;
    }
    let annullata = false;
    setCercando(true);
    const timer = setTimeout(async () => {
      try {
        const dati = await client.get(`${basePath}/cerca?q=${encodeURIComponent(q)}`);
        if (annullata) return;
        setRisultati(Array.isArray(dati) ? dati : []);
        setErrore(null);
      } catch (err) {
        if (!annullata) setErrore(messaggioErrore(err));
      } finally {
        if (!annullata) setCercando(false);
      }
    }, RITARDO_RICERCA_MS);
    return () => {
      annullata = true;
      clearTimeout(timer);
    };
  }, [client, basePath, testo]);
  return { risultati, cercando, errore };
}

// src/utenti/FinestraAggiungiEsistente.jsx
import { Fragment as Fragment3, jsx as jsx11, jsxs as jsxs11 } from "react/jsx-runtime";
function Risultato({ utente, scelto, onScegli }) {
  return /* @__PURE__ */ jsx11("li", { children: /* @__PURE__ */ jsxs11(
    "button",
    {
      type: "button",
      "aria-pressed": scelto,
      onClick: onScegli,
      className: `flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/60 ${scelto ? "border-brand-400 bg-brand-50 dark:border-brand-400/60 dark:bg-brand-500/10" : "border-slate-200 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/[0.04]"}`,
      children: [
        /* @__PURE__ */ jsxs11("span", { className: "min-w-0 flex-1 space-y-1", children: [
          /* @__PURE__ */ jsx11("span", { className: "block text-[13px] font-medium text-slate-800 dark:text-slate-100", children: nomeCompleto(utente) }),
          /* @__PURE__ */ jsxs11("span", { className: "block truncate text-[12px] text-slate-500 dark:text-slate-400", children: [
            utente.username,
            utente.email ? ` \xB7 ${utente.email}` : ""
          ] }),
          /* @__PURE__ */ jsx11(ElencoPortali, { portali: utente.altri_portali })
        ] }),
        scelto && /* @__PURE__ */ jsx11(Check, { className: "mt-0.5 h-4 w-4 flex-shrink-0 text-brand-600 dark:text-brand-400" })
      ]
    }
  ) });
}
function FinestraAggiungiEsistente({
  client,
  basePath,
  nomePortale,
  attore,
  onChiudi,
  onFatto
}) {
  const ruoli = ruoliAssegnabili(attore?.ruolo);
  const [testo, setTesto] = useState7("");
  const [scelto, setScelto] = useState7(null);
  const [ruolo, setRuolo] = useState7("viewer");
  const [avvisa, setAvvisa] = useState7(true);
  const [esito, setEsito] = useState7(null);
  const ricerca = useRicerca({ client, basePath, testo });
  const { inCorso, errore, esegui } = useAzione();
  async function conferma() {
    const r2 = await esegui(
      () => client.post(`${basePath}/${scelto.id}/accesso`, {
        ruolo,
        avvisa: Boolean(scelto.email) && avvisa
      })
    );
    if (!r2.ok) return;
    onFatto?.();
    setEsito(testoEsitoAccesso(r2.valore));
  }
  if (esito) {
    return /* @__PURE__ */ jsx11(
      Finestra,
      {
        titolo: `Aggiungi utente esistente a ${nomePortale}`,
        onChiudi,
        piede: /* @__PURE__ */ jsx11(
          "button",
          {
            type: "button",
            onClick: onChiudi,
            className: BOTTONE.secondario,
            children: "Chiudi"
          }
        ),
        children: /* @__PURE__ */ jsx11("p", { className: "text-[13px] text-slate-700 dark:text-slate-300", children: esito })
      }
    );
  }
  return /* @__PURE__ */ jsxs11(
    Finestra,
    {
      titolo: `Aggiungi utente esistente a ${nomePortale}`,
      onChiudi,
      piede: /* @__PURE__ */ jsxs11(Fragment3, { children: [
        /* @__PURE__ */ jsx11(
          "button",
          {
            type: "button",
            onClick: onChiudi,
            className: BOTTONE.secondario,
            children: "Annulla"
          }
        ),
        /* @__PURE__ */ jsx11(
          "button",
          {
            type: "button",
            onClick: conferma,
            disabled: !scelto || inCorso,
            className: BOTTONE.primario,
            children: "Dai accesso"
          }
        )
      ] }),
      children: [
        /* @__PURE__ */ jsx11(
          Campo,
          {
            etichetta: "Cerca persona",
            valore: testo,
            onCambia: (v) => {
              setTesto(v);
              setScelto(null);
            },
            placeholder: "Nome, cognome, username o email",
            autoFocus: true,
            autoComplete: "off",
            nota: testo.trim().length < MINIMO_CARATTERI ? `Almeno ${MINIMO_CARATTERI} caratteri.` : void 0
          }
        ),
        ricerca.cercando && /* @__PURE__ */ jsxs11("p", { className: "flex items-center gap-2 text-[12.5px] text-slate-500 dark:text-slate-400", children: [
          /* @__PURE__ */ jsx11(Loader2, { className: "h-3.5 w-3.5 animate-spin" }),
          " Ricerca in corso\u2026"
        ] }),
        /* @__PURE__ */ jsx11(MessaggioErrore, { children: ricerca.errore }),
        !ricerca.cercando && ricerca.risultati?.length === 0 && /* @__PURE__ */ jsxs11("p", { className: "flex items-center gap-2 text-[13px] text-slate-500 dark:text-slate-400", children: [
          /* @__PURE__ */ jsx11(Search, { className: "h-4 w-4" }),
          " Nessun risultato"
        ] }),
        ricerca.risultati?.length > 0 && /* @__PURE__ */ jsx11("ul", { className: "max-h-64 space-y-1.5 overflow-y-auto pr-1", children: ricerca.risultati.map((u) => /* @__PURE__ */ jsx11(
          Risultato,
          {
            utente: u,
            scelto: scelto?.id === u.id,
            onScegli: () => setScelto(u)
          },
          u.id
        )) }),
        scelto && /* @__PURE__ */ jsxs11(Fragment3, { children: [
          /* @__PURE__ */ jsx11(
            SelettoreRuolo,
            {
              ruoli,
              valore: ruolo,
              onCambia: setRuolo,
              etichetta: `Ruolo su ${nomePortale}`
            }
          ),
          /* @__PURE__ */ jsx11(
            InterruttoreAvvisa,
            {
              attivo: avvisa,
              onCambia: setAvvisa,
              haEmail: Boolean(scelto.email)
            }
          ),
          /* @__PURE__ */ jsx11(Nota, { children: "Dare l'accesso chiude le sessioni della persona su tutti i portali: dovr\xE0 rifare il login." })
        ] }),
        /* @__PURE__ */ jsx11(MessaggioErrore, { children: errore })
      ]
    }
  );
}

// src/utenti/FinestraModifica.jsx
import { useState as useState8 } from "react";
import { Fragment as Fragment4, jsx as jsx12, jsxs as jsxs12 } from "react/jsx-runtime";
var ANAGRAFICA = ["nome", "cognome", "email"];
function campiCambiati(utente, bozza) {
  const cambiati = {};
  for (const k of ANAGRAFICA) {
    if ((bozza[k] || "").trim() !== (utente[k] || ""))
      cambiati[k] = bozza[k].trim();
  }
  if (bozza.ruolo !== utente.ruolo) cambiati.ruolo = bozza.ruolo;
  return cambiati;
}
function FinestraModifica({
  client,
  basePath,
  attore,
  utente,
  SezioneExtra,
  onChiudi,
  onFatto
}) {
  const [bozza, setBozza] = useState8({
    nome: utente.nome || "",
    cognome: utente.cognome || "",
    email: utente.email || "",
    ruolo: utente.ruolo
  });
  const { inCorso, errore, esegui } = useAzione();
  const imposta = (k) => (v) => setBozza((b) => ({ ...b, [k]: v }));
  const io = utente.id === attore?.id;
  const assegnabili = ruoliAssegnabili(attore?.ruolo);
  const ruoli = RUOLI.filter(
    (r2) => (assegnabili.includes(r2) || r2 === utente.ruolo) && (!io || livello(r2) >= livello(utente.ruolo))
  );
  const cambiati = campiCambiati(utente, bozza);
  const nessunCambio = Object.keys(cambiati).length === 0;
  const nomeIncompleto = vuoto(bozza.nome) || vuoto(bozza.cognome);
  async function salva(e) {
    e.preventDefault();
    if (nessunCambio || nomeIncompleto) return;
    const r2 = await esegui(
      () => client.put(`${basePath}/${utente.id}`, cambiati)
    );
    if (!r2.ok) return;
    onFatto?.();
    onChiudi();
  }
  return /* @__PURE__ */ jsxs12(
    Finestra,
    {
      titolo: `Modifica ${utente.username}`,
      onChiudi,
      piede: /* @__PURE__ */ jsxs12(Fragment4, { children: [
        /* @__PURE__ */ jsx12(
          "button",
          {
            type: "button",
            onClick: onChiudi,
            className: BOTTONE.secondario,
            children: "Annulla"
          }
        ),
        /* @__PURE__ */ jsx12(
          "button",
          {
            type: "submit",
            form: "vuscom-modifica-utente",
            disabled: inCorso || nessunCambio || nomeIncompleto,
            className: BOTTONE.primario,
            children: "Salva"
          }
        )
      ] }),
      children: [
        /* @__PURE__ */ jsxs12("form", { id: "vuscom-modifica-utente", onSubmit: salva, className: "space-y-3", children: [
          /* @__PURE__ */ jsxs12("div", { className: "grid grid-cols-1 gap-3 sm:grid-cols-2", children: [
            /* @__PURE__ */ jsx12(
              Campo,
              {
                etichetta: "Nome",
                valore: bozza.nome,
                onCambia: imposta("nome"),
                autoFocus: true,
                obbligatorio: true
              }
            ),
            /* @__PURE__ */ jsx12(
              Campo,
              {
                etichetta: "Cognome",
                valore: bozza.cognome,
                onCambia: imposta("cognome"),
                obbligatorio: true
              }
            )
          ] }),
          /* @__PURE__ */ jsx12(
            Campo,
            {
              etichetta: "Email",
              tipo: "email",
              valore: bozza.email,
              onCambia: imposta("email")
            }
          ),
          bozza.ruolo && /* @__PURE__ */ jsx12(
            SelettoreRuolo,
            {
              ruoli,
              valore: bozza.ruolo,
              onCambia: imposta("ruolo")
            }
          ),
          io && /* @__PURE__ */ jsx12(Nota, { children: "\xC8 il tuo account: non puoi abbassarti il ruolo." }),
          /* @__PURE__ */ jsx12(Nota, { children: "Cambiare il ruolo chiude le sessioni della persona su tutti i portali." }),
          /* @__PURE__ */ jsxs12("div", { children: [
            /* @__PURE__ */ jsx12("span", { className: ETICHETTA, children: "Altri portali (sola lettura)" }),
            /* @__PURE__ */ jsx12(ElencoPortali, { portali: utente.altri_portali })
          ] }),
          /* @__PURE__ */ jsx12(MessaggioErrore, { children: errore })
        ] }),
        SezioneExtra && /* @__PURE__ */ jsx12("div", { className: "border-t border-slate-100 pt-4 dark:border-white/[0.06]", children: /* @__PURE__ */ jsx12(SezioneExtra, { utente }) })
      ]
    }
  );
}

// src/utenti/RichiesteAccesso.jsx
import { useCallback as useCallback2, useEffect as useEffect5, useState as useState9 } from "react";
import { jsx as jsx13, jsxs as jsxs13 } from "react/jsx-runtime";
function RichiesteAccesso({ client, basePath, versione, onCrea }) {
  const [richieste, setRichieste] = useState9([]);
  const [errore, setErrore] = useState9(null);
  const carica = useCallback2(async () => {
    try {
      const dati = await client.get(`${basePath}/richieste`);
      setRichieste(Array.isArray(dati) ? dati : []);
    } catch {
      setRichieste([]);
    }
  }, [client, basePath]);
  useEffect5(() => {
    carica();
  }, [carica, versione]);
  async function rifiuta(r2) {
    setErrore(null);
    try {
      await client.post(`${basePath}/richieste/${r2.id}/rifiuta`, {});
      await carica();
    } catch (err) {
      setErrore(messaggioErrore(err));
    }
  }
  if (richieste.length === 0) return null;
  return /* @__PURE__ */ jsxs13(
    "section",
    {
      "aria-label": "Richieste di accesso",
      className: "space-y-2 rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-500/30 dark:bg-amber-500/10",
      children: [
        /* @__PURE__ */ jsx13("h2", { className: "text-[13px] font-semibold text-slate-800 dark:text-slate-100", children: "Richieste di accesso" }),
        /* @__PURE__ */ jsx13("ul", { className: "divide-y divide-amber-200/70 dark:divide-amber-500/20", children: richieste.map((r2) => /* @__PURE__ */ jsxs13("li", { className: "flex flex-wrap items-center justify-between gap-2 py-2 text-[13px]", children: [
          /* @__PURE__ */ jsxs13("span", { className: "text-slate-700 dark:text-slate-200", children: [
            [r2.nome, r2.cognome].filter(Boolean).length > 0 && /* @__PURE__ */ jsx13("strong", { className: "mr-1 font-semibold", children: [r2.nome, r2.cognome].filter(Boolean).join(" ") }),
            r2.email,
            r2.created_at && /* @__PURE__ */ jsx13("span", { className: "ml-2 text-[11px] text-slate-500 dark:text-slate-400", children: /* @__PURE__ */ jsx13(DataOra, { value: r2.created_at }) })
          ] }),
          /* @__PURE__ */ jsxs13("span", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsx13("button", { type: "button", className: BOTTONE.primario, onClick: () => onCrea(r2), children: "Crea utente\u2026" }),
            /* @__PURE__ */ jsx13("button", { type: "button", className: BOTTONE.secondario, onClick: () => rifiuta(r2), children: "Rifiuta" })
          ] })
        ] }, r2.id)) }),
        errore && /* @__PURE__ */ jsx13("p", { role: "alert", className: "text-[12px] text-red-700 dark:text-red-300", children: errore })
      ]
    }
  );
}

// src/utenti/FinestraElimina.jsx
import { useEffect as useEffect6, useState as useState10 } from "react";
import { Loader2 as Loader22 } from "lucide-react";
import { Fragment as Fragment5, jsx as jsx14, jsxs as jsxs14 } from "react/jsx-runtime";
function descriviRiferimenti(riferimenti) {
  return Object.entries(riferimenti || {}).map(([chiave, n]) => `${chiave.split(".")[0]}: ${n}`).join(", ");
}
function Anteprima({ anteprima }) {
  if (anteprima.esito === "eliminato") {
    return /* @__PURE__ */ jsx14("p", { className: "text-[13px] text-slate-700 dark:text-slate-300", children: "L'account non \xE8 mai stato usato: verr\xE0 cancellato definitivamente." });
  }
  return /* @__PURE__ */ jsx14("p", { className: "text-[13px] leading-relaxed text-slate-700 dark:text-slate-300", children: `L'account ha dati collegati (${descriviRiferimenti(anteprima.riferimenti)}): i dati personali verranno cancellati e l'account disattivato. I dati collegati restano.` });
}
function FinestraElimina({ client, basePath, utente, onChiudi, onFatto }) {
  const [anteprima, setAnteprima] = useState10(null);
  const [erroreAnteprima, setErroreAnteprima] = useState10(null);
  const [digitato, setDigitato] = useState10("");
  const { inCorso, errore, esegui } = useAzione();
  useEffect6(() => {
    let annullata = false;
    client.get(`${basePath}/${utente.id}/eliminazione`).then((d) => !annullata && setAnteprima(d)).catch((err) => !annullata && setErroreAnteprima(messaggioErrore(err)));
    return () => {
      annullata = true;
    };
  }, [client, basePath, utente.id]);
  async function elimina() {
    const r2 = await esegui(() => client.del(`${basePath}/${utente.id}`));
    if (!r2.ok) return;
    onFatto?.();
    onChiudi();
  }
  const pronto = anteprima && digitato === utente.username;
  return /* @__PURE__ */ jsxs14(
    Finestra,
    {
      titolo: `Elimina ${utente.username}`,
      onChiudi,
      piede: /* @__PURE__ */ jsxs14(Fragment5, { children: [
        /* @__PURE__ */ jsx14("button", { type: "button", onClick: onChiudi, className: BOTTONE.secondario, children: "Annulla" }),
        /* @__PURE__ */ jsx14("button", { type: "button", onClick: elimina, disabled: !pronto || inCorso, className: BOTTONE.pericolo, children: "Elimina account" })
      ] }),
      children: [
        /* @__PURE__ */ jsx14("p", { className: "text-[12.5px] text-slate-500 dark:text-slate-400", children: "Vale per l'account su tutti i portali." }),
        !anteprima && !erroreAnteprima && /* @__PURE__ */ jsxs14("p", { className: "flex items-center gap-2 text-[13px] text-slate-500 dark:text-slate-400", children: [
          /* @__PURE__ */ jsx14(Loader22, { className: "h-4 w-4 animate-spin" }),
          " Verifica dei dati collegati\u2026"
        ] }),
        /* @__PURE__ */ jsx14(MessaggioErrore, { children: erroreAnteprima }),
        anteprima && /* @__PURE__ */ jsx14(Anteprima, { anteprima }),
        anteprima && /* @__PURE__ */ jsx14(
          Campo,
          {
            etichetta: `Digita lo username (${utente.username}) per confermare`,
            valore: digitato,
            onCambia: setDigitato,
            autoComplete: "off"
          }
        ),
        /* @__PURE__ */ jsx14(MessaggioErrore, { children: errore })
      ]
    }
  );
}

// src/utenti/FinestraConferma.jsx
import { Fragment as Fragment6, jsx as jsx15, jsxs as jsxs15 } from "react/jsx-runtime";
function FinestraConferma({
  titolo,
  messaggio,
  nota,
  etichettaConferma,
  pericolo = false,
  azione,
  onChiudi,
  onFatto
}) {
  const { inCorso, errore, esegui } = useAzione();
  async function conferma() {
    const esito = await esegui(azione);
    if (esito.ok) {
      onFatto?.();
      onChiudi();
    }
  }
  return /* @__PURE__ */ jsxs15(
    Finestra,
    {
      titolo,
      onChiudi,
      piede: /* @__PURE__ */ jsxs15(Fragment6, { children: [
        /* @__PURE__ */ jsx15("button", { type: "button", onClick: onChiudi, className: BOTTONE.secondario, children: "Annulla" }),
        /* @__PURE__ */ jsx15(
          "button",
          {
            type: "button",
            onClick: conferma,
            disabled: inCorso,
            className: pericolo ? BOTTONE.pericolo : BOTTONE.primario,
            children: etichettaConferma
          }
        )
      ] }),
      children: [
        /* @__PURE__ */ jsx15("p", { className: "text-[13px] leading-relaxed text-slate-700 dark:text-slate-300", children: messaggio }),
        nota && /* @__PURE__ */ jsx15(Nota, { children: nota }),
        /* @__PURE__ */ jsx15(MessaggioErrore, { children: errore })
      ]
    }
  );
}

// src/utenti/FinestraGestore.jsx
import { useState as useState11 } from "react";
import { Fragment as Fragment7, jsx as jsx16, jsxs as jsxs16 } from "react/jsx-runtime";
function FinestraGestore({ client, basePath, utenti, gestore, nomePortale, onChiudi, onFatto }) {
  const candidati = utenti.filter((u) => u.is_active && ["admin", "superadmin"].includes(u.ruolo));
  const [scelto, setScelto] = useState11(gestore?.id ?? null);
  const { inCorso, errore, esegui } = useAzione();
  async function salva() {
    const esito = await esegui(() => client.put(`${basePath}/gestore`, { user_id: scelto }));
    if (esito.ok) {
      onFatto?.();
      onChiudi();
    }
  }
  return /* @__PURE__ */ jsxs16(
    Finestra,
    {
      titolo: "Gestore del portale",
      onChiudi,
      piede: /* @__PURE__ */ jsxs16(Fragment7, { children: [
        /* @__PURE__ */ jsx16("button", { type: "button", onClick: onChiudi, className: BOTTONE.secondario, children: "Annulla" }),
        /* @__PURE__ */ jsx16("button", { type: "button", onClick: salva, disabled: inCorso || scelto == null || scelto === gestore?.id, className: BOTTONE.primario, children: "Imposta gestore" })
      ] }),
      children: [
        /* @__PURE__ */ jsx16(Nota, { children: `Il gestore riceve le richieste di accesso a ${nomePortale}. Le vedono comunque tutti gli admin.` }),
        /* @__PURE__ */ jsx16("ul", { role: "radiogroup", "aria-label": "Admin del portale", className: "space-y-1", children: candidati.map((u) => /* @__PURE__ */ jsx16("li", { children: /* @__PURE__ */ jsxs16(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": scelto === u.id,
            onClick: () => setScelto(u.id),
            className: `flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-[13px] ${scelto === u.id ? "border-brand-500 bg-brand-50 text-slate-900 dark:border-brand-400 dark:bg-brand-500/10 dark:text-slate-100" : "border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/[0.04]"}`,
            children: [
              /* @__PURE__ */ jsx16("span", { children: nomeCompleto(u) === "\u2014" ? u.username : nomeCompleto(u) }),
              /* @__PURE__ */ jsx16("span", { className: "text-[11px] text-slate-500 dark:text-slate-400", children: u.email })
            ]
          }
        ) }, u.id)) }),
        /* @__PURE__ */ jsx16(MessaggioErrore, { children: errore })
      ]
    }
  );
}

// src/utenti/PannelloRuoli.jsx
import { X as X3 } from "lucide-react";

// src/organisms/SidePanel.jsx
import { forwardRef as forwardRef4 } from "react";

// src/organisms/Card.jsx
import {
  Children,
  cloneElement,
  createContext as createContext2,
  forwardRef as forwardRef3,
  Fragment as Fragment10,
  isValidElement,
  useContext as useContext2,
  useId as useId4
} from "react";
import { ChevronDown as ChevronDown2, ChevronLeft, ChevronRight as ChevronRight2 } from "lucide-react";

// src/atoms/tones.js
var TESTO = {
  neutral: "text-muted-foreground",
  primary: "text-brand-700 dark:text-brand-400",
  success: "text-green-800 dark:text-success",
  warning: "text-amber-800 dark:text-warning",
  danger: "text-red-700 dark:text-red-400",
  info: "text-sky-800 dark:text-info"
};
var SFONDI = {
  neutral: "bg-muted",
  primary: "bg-primary/15",
  success: "bg-success/15",
  warning: "bg-warning/15",
  danger: "bg-destructive/15",
  info: "bg-info/15"
};
var TINTE = Object.fromEntries(
  Object.keys(SFONDI).map((k) => [k, `${SFONDI[k]} ${TESTO[k]}`])
);

// src/atoms/Campione.jsx
import { jsx as jsx17 } from "react/jsx-runtime";
var TONI_COMMODITY = {
  gas: { fondo: "bg-gas text-gas-foreground", segno: "bg-gas" },
  luce: { fondo: "bg-luce text-luce-foreground", segno: "bg-luce" }
};
function Campione({ tono, className }) {
  const t = TONI_COMMODITY[tono];
  if (!t) return null;
  return /* @__PURE__ */ jsx17(
    "span",
    {
      "aria-hidden": true,
      "data-campione": tono,
      className: cn("mr-1 inline-block h-2.5 w-2.5 shrink-0 rounded-[2px] align-baseline", t.segno, className)
    }
  );
}

// src/molecules/ChipRiassunto.jsx
import { jsx as jsx18, jsxs as jsxs17 } from "react/jsx-runtime";
function ChipRiassunto({ voci = [], className }) {
  if (!voci.length) return null;
  return /* @__PURE__ */ jsx18(
    "span",
    {
      "data-riassunto": "",
      className: cn(
        "flex min-w-0 flex-wrap items-center justify-end gap-1.5",
        className
      ),
      children: voci.map((v, i) => /* @__PURE__ */ jsxs17(
        "span",
        {
          className: cn(
            "inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
            v.attenzione ? cn("bg-destructive/15", TESTO.danger) : "bg-secondary text-secondary-foreground"
          ),
          children: [
            /* @__PURE__ */ jsx18(Campione, { tono: v.tono }),
            v.label
          ]
        },
        i
      ))
    }
  );
}

// src/organisms/CardGrid.jsx
import { createContext, useContext, useEffect as useEffect9, useId as useId3, useRef as useRef6, useState as useState14 } from "react";
import { createPortal } from "react-dom";
import { Check as Check3, MoveDiagonal } from "lucide-react";

// src/atoms/IconButton.jsx
import { forwardRef as forwardRef2, useEffect as useEffect8 } from "react";

// src/atoms/Button.jsx
import { forwardRef } from "react";
import { Check as Check2, Loader2 as Loader23, XCircle } from "lucide-react";

// src/lib/useAsyncAction.js
import { useCallback as useCallback3, useEffect as useEffect7, useRef as useRef5, useState as useState12 } from "react";
function useAsyncAction({ action, resetAfter = 1800, onError }) {
  const [status, setStatus] = useState12("idle");
  const phase = useRef5("idle");
  const runId = useRef5(0);
  const timer = useRef5(null);
  const alive = useRef5(true);
  const act = useRef5(action);
  const fail = useRef5(onError);
  useEffect7(() => {
    act.current = action;
    fail.current = onError;
  });
  const clear = useCallback3(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);
  const reset = useCallback3(() => {
    runId.current += 1;
    clear();
    phase.current = "idle";
    setStatus("idle");
  }, [clear]);
  const run = useCallback3(() => {
    if (phase.current === "pending") return;
    clear();
    const id = ++runId.current;
    phase.current = "pending";
    setStatus("pending");
    const settle = (next) => {
      if (!alive.current || id !== runId.current) return;
      phase.current = next;
      setStatus(next);
      timer.current = setTimeout(() => {
        if (!alive.current || id !== runId.current) return;
        phase.current = "idle";
        setStatus("idle");
      }, resetAfter);
    };
    Promise.resolve().then(() => act.current()).then(
      () => settle("success"),
      (error) => {
        fail.current?.(error);
        settle("error");
      }
    );
  }, [clear, resetAfter]);
  useEffect7(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clear();
    };
  }, [clear]);
  return { status, run, reset, pending: status === "pending" };
}

// src/atoms/Button.jsx
import { Fragment as Fragment8, jsx as jsx19, jsxs as jsxs18 } from "react/jsx-runtime";
var VARIANTI = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
  ghost: "hover:bg-accent hover:text-accent-foreground disabled:bg-transparent disabled:opacity-75",
  destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-sm",
  link: "text-primary underline-offset-4 hover:underline disabled:bg-transparent disabled:opacity-75"
};
var TAGLIE = {
  // dense rows only (24px, the WCAG 2.2 target minimum), phones included
  xs: "h-6 px-2 text-xs gap-1",
  sm: "h-8 max-sm:min-h-11 px-3 text-xs gap-1.5",
  md: "h-10 max-sm:min-h-11 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2"
};
var buttonClasses = (variant = "primary", size = "md") => cn(
  "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-150",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  "active:scale-[0.98] disabled:pointer-events-none disabled:border-border disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none",
  VARIANTI[variant],
  TAGLIE[size]
);
var ROTOLO = "col-start-1 row-start-1 flex items-center justify-center gap-2 transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none";
function Rotolo({ risultato, children }) {
  return /* @__PURE__ */ jsxs18("span", { className: "relative inline-grid overflow-hidden", children: [
    /* @__PURE__ */ jsx19(
      "span",
      {
        className: cn(
          ROTOLO,
          "group-hover/risultato:-translate-y-full group-hover/risultato:opacity-0 group-focus-visible/risultato:-translate-y-full group-focus-visible/risultato:opacity-0"
        ),
        children
      }
    ),
    /* @__PURE__ */ jsx19(
      "span",
      {
        "data-risultato": "",
        className: cn(
          ROTOLO,
          "translate-y-full opacity-0 group-hover/risultato:translate-y-0 group-hover/risultato:opacity-100 group-focus-visible/risultato:translate-y-0 group-focus-visible/risultato:opacity-100"
        ),
        children: risultato
      }
    )
  ] });
}
var ETICHETTE = { success: "Fatto", error: "Riprova" };
var ESITO = {
  success: "!border-transparent !bg-success !text-success-foreground",
  error: "!border-transparent !bg-destructive !text-destructive-foreground"
};
var ICONA_ESITO = { success: Check2, error: XCircle };
var niente = () => {
};
function Avanzamento({ valore }) {
  const noto = typeof valore === "number";
  const pct = noto ? Math.round(Math.min(100, Math.max(0, valore))) : void 0;
  return /* @__PURE__ */ jsxs18(Fragment8, { children: [
    noto && /* @__PURE__ */ jsxs18("span", { className: "min-w-8 font-mono text-xs tabular-nums opacity-70", children: [
      pct,
      "%"
    ] }),
    /* @__PURE__ */ jsx19(
      "span",
      {
        role: "progressbar",
        "aria-label": "Avanzamento",
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        "aria-valuenow": pct,
        className: "absolute inset-x-0 bottom-0 h-[3px] overflow-hidden",
        children: noto ? /* @__PURE__ */ jsx19(
          "span",
          {
            className: "absolute inset-0 origin-left bg-current transition-transform duration-150 ease-linear",
            style: { transform: `scaleX(${pct / 100})` }
          }
        ) : /* @__PURE__ */ jsx19("span", { className: "absolute inset-y-0 w-1/3 animate-indet bg-current" })
      }
    )
  ] });
}
var Button = forwardRef(function Button2({
  variant = "primary",
  size = "md",
  loading = false,
  icon: Icon,
  iconRight: IconRight,
  fullWidth,
  className,
  children,
  type = "button",
  disabled,
  risultato,
  onAction,
  actionLabels,
  resetAfter,
  onActionError,
  progress,
  onClick,
  ...props
}, ref) {
  const ciclo = useAsyncAction({
    action: onAction ?? niente,
    resetAfter,
    onError: onActionError
  });
  const stato = onAction ? ciclo.status : "idle";
  const etichette = { ...ETICHETTE, ...actionLabels };
  const haProgress = progress !== void 0 && progress !== null && progress !== false;
  const barra = haProgress && (onAction ? stato === "pending" : true);
  const occupato = loading || stato === "pending" || barra;
  const rotola = risultato !== void 0 && risultato !== null && stato === "idle" && !occupato;
  const IconaEsito = ICONA_ESITO[stato];
  const testo = stato === "pending" ? etichette.pending ?? children : etichette[stato] ?? children;
  return /* @__PURE__ */ jsxs18(
    "button",
    {
      ref,
      type,
      ...props,
      disabled: disabled || occupato,
      "aria-busy": occupato || void 0,
      "data-state": onAction ? stato : void 0,
      onClick: (e) => {
        onClick?.(e);
        if (onAction && !e.defaultPrevented) ciclo.run();
      },
      className: cn(
        buttonClasses(variant, size),
        fullWidth && "w-full",
        rotola && "group/risultato",
        barra && "relative overflow-hidden",
        ESITO[stato],
        className
      ),
      children: [
        barra ? null : occupato ? /* @__PURE__ */ jsx19(Loader23, { className: "h-4 w-4 animate-spin", "aria-hidden": true }) : IconaEsito ? /* @__PURE__ */ jsx19(IconaEsito, { className: "h-4 w-4 animate-fade-in", "aria-hidden": true }) : Icon && /* @__PURE__ */ jsx19(Icon, { className: "h-4 w-4", "aria-hidden": true }),
        rotola ? /* @__PURE__ */ jsx19(Rotolo, { risultato, children }) : onAction ? (
          // Live region present from the start, so the outcome is announced.
          /* @__PURE__ */ jsx19("span", { "aria-live": "polite", children: testo })
        ) : children,
        barra && /* @__PURE__ */ jsx19(Avanzamento, { valore: progress }),
        !occupato && stato === "idle" && IconRight && /* @__PURE__ */ jsx19(IconRight, { className: "h-4 w-4", "aria-hidden": true })
      ]
    }
  );
});

// src/atoms/IconButton.jsx
import { jsx as jsx20 } from "react/jsx-runtime";
var QUADRATI = {
  xs: "h-6 w-6",
  sm: "h-8 w-8 max-sm:min-h-11 max-sm:min-w-11",
  md: "h-10 w-10 max-sm:min-h-11 max-sm:min-w-11",
  lg: "h-12 w-12"
};
var haAvvisatoSenzaEtichetta = false;
var ambienteNode = typeof process !== "undefined" ? process.env : void 0;
var IconButton = forwardRef2(function IconButton2({
  icon: Icon,
  label,
  "aria-label": ariaLabel,
  variant = "ghost",
  size = "md",
  className,
  type = "button",
  ...props
}, ref) {
  useEffect8(() => {
    if (!label && !ariaLabel && !haAvvisatoSenzaEtichetta && ambienteNode && ambienteNode.NODE_ENV !== "production") {
      console.warn("IconButton richiede label o aria-label per essere accessibile.");
      haAvvisatoSenzaEtichetta = true;
    }
  }, [ariaLabel, label]);
  return /* @__PURE__ */ jsx20(
    "button",
    {
      ref,
      type,
      "aria-label": ariaLabel || label,
      ...props,
      className: cn(
        buttonClasses(variant, size),
        "px-0 gap-0",
        QUADRATI[size],
        className
      ),
      children: Icon && /* @__PURE__ */ jsx20(Icon, { className: "h-4 w-4", "aria-hidden": true })
    }
  );
});
var IconButton_default = IconButton;

// src/molecules/useFloatingList.js
import { useCallback as useCallback4, useLayoutEffect, useState as useState13 } from "react";
var GAP = 4;
var MAX_HEIGHT = 256;
var MARGIN = 8;
function useFloatingList(triggerRef, open, panelRef) {
  const [style, setStyle] = useState13(null);
  const misura = useCallback4(() => {
    const el = triggerRef.current;
    if (!el) return;
    const r2 = el.getBoundingClientRect();
    const vh = window.innerHeight;
    const sotto = vh - r2.bottom - GAP - MARGIN;
    const sopra = r2.top - GAP - MARGIN;
    const panel = panelRef?.current;
    if (panel) {
      const { offsetWidth: w, offsetHeight: h } = panel;
      const top = sotto < h && sopra > sotto ? r2.top - GAP - h : r2.bottom + GAP;
      setStyle({
        position: "fixed",
        left: Math.max(MARGIN, Math.min(r2.left, window.innerWidth - w - MARGIN)),
        top: Math.max(MARGIN, Math.min(top, vh - h - MARGIN)),
        // Its field scrolled out of the window: nothing to be anchored to.
        visibility: r2.bottom < 0 || r2.top > vh ? "hidden" : "visible"
      });
      return;
    }
    const suSu = sotto < MAX_HEIGHT && sopra > sotto;
    const spazio = Math.max(suSu ? sopra : sotto, 0);
    setStyle({
      position: "fixed",
      left: r2.left,
      width: r2.width,
      maxHeight: Math.min(MAX_HEIGHT, spazio) || MAX_HEIGHT,
      ...suSu ? { bottom: vh - r2.top + GAP } : { top: r2.bottom + GAP }
    });
  }, [triggerRef, panelRef]);
  useLayoutEffect(() => {
    if (!open) return void 0;
    misura();
    const suScroll = (e) => {
      const t = e.target;
      if (!(t instanceof Element) || t.contains(triggerRef.current))
        misura();
    };
    window.addEventListener("scroll", suScroll, true);
    window.addEventListener("resize", misura);
    return () => {
      setStyle(null);
      window.removeEventListener("scroll", suScroll, true);
      window.removeEventListener("resize", misura);
    };
  }, [open, misura, triggerRef]);
  return style;
}

// src/organisms/CardGrid.jsx
import { Fragment as Fragment9, jsx as jsx21, jsxs as jsxs19 } from "react/jsx-runtime";
var SPAN = {
  small: "lg:col-span-3",
  medium: "lg:col-span-4",
  large: "lg:col-span-6",
  wide: "lg:col-span-8",
  full: "lg:col-span-12"
};
var CARD_SIZES = Object.keys(SPAN);
var CARD_SIZE_LABELS = {
  title: "Dimensione",
  small: "Piccola",
  medium: "Media",
  large: "Grande",
  wide: "Larga",
  full: "Intera",
  share: { small: "un quarto", medium: "un terzo", large: "met\xE0", wide: "due terzi", full: "tutta la riga" }
};
var CardSizeContext = createContext(null);
var PREFISSO = "vuscom.card-size:";
var LARGHEZZA = 224;
function useCardSize({ size, initial, sizes = CARD_SIZES, id, onChange }) {
  const [interno, setInterno] = useState14(initial);
  const idTitolo = useId3();
  const chiave = id ? `${PREFISSO}${typeof window === "undefined" ? "" : window.location.pathname}#${id}` : null;
  useEffect9(() => {
    if (!initial || !chiave) return;
    try {
      const salvata = localStorage.getItem(chiave);
      setInterno(salvata && sizes.includes(salvata) ? salvata : initial);
    } catch {
    }
  }, [chiave, initial]);
  const ora = size ?? interno;
  if (!ora) return null;
  return {
    size: ora,
    sizes,
    idTitolo,
    className: SPAN[ora],
    choose: (next) => {
      if (size === void 0) {
        setInterno(next);
        try {
          if (chiave) localStorage.setItem(chiave, next);
        } catch {
        }
      }
      onChange?.(next);
    }
  };
}
function CardSizeMenu({ idTitolo }) {
  const s = useContext(CardSizeContext);
  const [open, setOpen] = useState14(false);
  const bottone = useRef6(null);
  const menu = useRef6(null);
  const idVerbo = useId3();
  const posto = useFloatingList(bottone, open);
  const aperto = open && posto !== null;
  const chiudi = () => {
    setOpen(false);
    bottone.current?.focus();
  };
  useEffect9(() => {
    if (!aperto) return void 0;
    (menu.current?.querySelector('[aria-checked="true"]') ?? menu.current?.querySelector("button"))?.focus();
    const fuori = (e) => {
      if (!menu.current?.contains(e.target) && !bottone.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", fuori);
    return () => document.removeEventListener("mousedown", fuori);
  }, [aperto]);
  if (!s || s.sizes.length < 2) return null;
  const onKeyDown = (e) => {
    const voci = [...menu.current.querySelectorAll("button")];
    const i = voci.indexOf(document.activeElement);
    const vai = { ArrowDown: i + 1, ArrowUp: i - 1 + voci.length, Home: 0, End: voci.length - 1 }[e.key];
    if (vai !== void 0) {
      e.preventDefault();
      voci[vai % voci.length].focus();
    } else if (e.key === "Escape") {
      e.preventDefault();
      chiudi();
    } else if (e.key === "Tab") chiudi();
  };
  return /* @__PURE__ */ jsxs19(Fragment9, { children: [
    /* @__PURE__ */ jsx21(
      IconButton_default,
      {
        ref: bottone,
        icon: MoveDiagonal,
        size: "sm",
        label: CARD_SIZE_LABELS.title,
        className: "shrink-0 max-lg:hidden",
        "data-card-size": s.size,
        "aria-haspopup": "menu",
        "aria-expanded": open,
        "aria-labelledby": `${idVerbo} ${idTitolo ?? s.idTitolo}`,
        onClick: () => setOpen(!open)
      }
    ),
    /* @__PURE__ */ jsx21("span", { id: idVerbo, className: "sr-only", children: `${CARD_SIZE_LABELS.title} (${CARD_SIZE_LABELS[s.size]})` }),
    aperto && createPortal(
      /* @__PURE__ */ jsx21(
        "div",
        {
          ref: menu,
          role: "menu",
          tabIndex: -1,
          "aria-label": CARD_SIZE_LABELS.title,
          onKeyDown,
          onClick: (e) => e.stopPropagation(),
          style: { ...posto, width: LARGHEZZA, left: Math.max(8, posto.left + posto.width - LARGHEZZA) },
          className: "z-[70] overflow-y-auto rounded-lg border bg-card py-1 text-sm text-foreground shadow-lg",
          children: s.sizes.map((k) => /* @__PURE__ */ jsxs19(
            "button",
            {
              type: "button",
              role: "menuitemradio",
              "aria-checked": k === s.size,
              tabIndex: -1,
              onClick: () => {
                s.choose(k);
                chiudi();
              },
              className: "flex min-h-9 w-full items-center gap-2 px-3 text-left hover:bg-muted focus:bg-muted focus:outline-none",
              children: [
                /* @__PURE__ */ jsx21(Check3, { "aria-hidden": true, className: cn("h-4 w-4 shrink-0", k !== s.size && "invisible") }),
                CARD_SIZE_LABELS[k],
                /* @__PURE__ */ jsx21("span", { className: "ml-auto text-xs text-muted-foreground", children: CARD_SIZE_LABELS.share[k] })
              ]
            },
            k
          ))
        }
      ),
      document.body
    )
  ] });
}

// src/lib/compatta.js
import { useCallback as useCallback5, useEffect as useEffect10, useState as useState15 } from "react";
var PREFISSO2 = "vuscom.compatta:";
var localCollapseStore = {
  get(key) {
    try {
      const v = localStorage.getItem(PREFISSO2 + key);
      return v === null ? void 0 : v === "1";
    } catch {
      return void 0;
    }
  },
  set(key, open) {
    try {
      localStorage.setItem(PREFISSO2 + key, open ? "1" : "0");
    } catch {
    }
  }
};
var CARD_COLLAPSE_LABELS = { collapse: "Comprimi", expand: "Espandi" };
var STRETTO = "(max-width: 1023px)";
function useStretto() {
  const mq = () => typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia(STRETTO) : null;
  const [stretto, setStretto] = useState15(() => mq()?.matches ?? false);
  useEffect10(() => {
    const m = mq();
    if (!m) return void 0;
    const on = () => setStretto(m.matches);
    m.addEventListener?.("change", on);
    return () => m.removeEventListener?.("change", on);
  }, []);
  return stretto;
}
var percorso = () => typeof window === "undefined" ? "" : window.location.pathname;
function useCompatta({
  tipo,
  id,
  attiva,
  defaultCollapsed = false,
  collapsed: controllato,
  onCollapsedChange,
  store = localCollapseStore,
  forzaChiusa = false
}) {
  const chiave = id ? `${tipo}:${percorso()}#${id}` : null;
  const [interno, setInterno] = useState15(defaultCollapsed || forzaChiusa);
  useEffect10(() => {
    if (forzaChiusa) {
      setInterno(true);
      return;
    }
    if (controllato !== void 0 || !store || !chiave) return;
    const salvato = store.get(chiave);
    if (salvato !== void 0) setInterno(!salvato);
  }, [chiave, store, controllato, forzaChiusa]);
  const compatta = attiva && (controllato ?? interno);
  const toggle = useCallback5(() => {
    const next = !compatta;
    if (controllato === void 0) setInterno(next);
    if (store && chiave) store.set(chiave, !next);
    onCollapsedChange?.(next);
  }, [compatta, controllato, store, chiave, onCollapsedChange]);
  return { compatta, toggle };
}

// src/organisms/Card.jsx
import { jsx as jsx22, jsxs as jsxs20 } from "react/jsx-runtime";
var CompattaContext = createContext2(null);
var FillContext = createContext2(false);
function CollapseToggle({ compatta, toggle, orientamento = "vertical", side = "left", idTitolo }) {
  const idVerbo = useId4();
  const Icona = orientamento === "vertical" ? ChevronDown2 : compatta === (side === "left") ? ChevronRight2 : ChevronLeft;
  return /* @__PURE__ */ jsxs20(
    "button",
    {
      type: "button",
      onClick: toggle,
      "aria-expanded": !compatta,
      "aria-labelledby": `${idVerbo} ${idTitolo}`,
      "data-card-toggle": "",
      className: "inline-flex h-8 w-8 max-sm:h-11 max-sm:w-11 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      children: [
        /* @__PURE__ */ jsx22("span", { id: idVerbo, className: "sr-only", children: compatta ? CARD_COLLAPSE_LABELS.expand : CARD_COLLAPSE_LABELS.collapse }),
        /* @__PURE__ */ jsx22(
          Icona,
          {
            "aria-hidden": true,
            className: cn(
              "h-4 w-4 transition-transform duration-150",
              orientamento === "vertical" && compatta && "-rotate-90"
            )
          }
        )
      ]
    }
  );
}
function contieneHeader(children) {
  return Children.toArray(children).some((c) => {
    if (!isValidElement(c)) return false;
    if (c.type === CardHeader) return true;
    return c.type === Fragment10 && contieneHeader(c.props.children);
  });
}
function piega(children, compatta) {
  return Children.map(children, (c) => {
    if (isValidElement(c) && c.type === CardHeader) return c;
    if (isValidElement(c) && c.type === Fragment10)
      return cloneElement(c, void 0, piega(c.props.children, compatta));
    return compatta ? null : c;
  });
}
var Card = forwardRef3(function Card2({
  className,
  interactive = false,
  collapse = "vertical",
  notCollapsible,
  collapseId,
  defaultCollapsed = false,
  collapsed,
  onCollapsedChange,
  store = localCollapseStore,
  fill = false,
  defaultSize,
  size,
  sizes,
  onSizeChange,
  children,
  ...props
}, ref) {
  const stretto = useStretto();
  const laterale = collapse === "horizontal";
  const orientamento = laterale && stretto ? "vertical" : collapse;
  const attiva = !notCollapsible && contieneHeader(children);
  const { compatta, toggle } = useCompatta({
    tipo: "card",
    id: collapseId ?? props.id,
    attiva,
    defaultCollapsed,
    collapsed,
    onCollapsedChange,
    store,
    forzaChiusa: laterale && stretto
  });
  const idTitolo = useId4();
  const misura = useCardSize({
    size,
    initial: defaultSize,
    sizes,
    id: store ? collapseId ?? props.id : null,
    onChange: onSizeChange
  });
  const ctx = attiva ? { compatta, toggle, orientamento, idTitolo } : null;
  return /* @__PURE__ */ jsx22(CompattaContext.Provider, { value: ctx, children: /* @__PURE__ */ jsx22(
    "div",
    {
      ref,
      ...props,
      "data-collapsed": ctx ? String(compatta) : void 0,
      className: cn(
        "rounded-xl border bg-card text-card-foreground shadow-sm",
        interactive && "transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40",
        fill && "flex min-w-0 flex-col lg:h-full lg:min-h-0 lg:overflow-hidden",
        fill && compatta && orientamento === "vertical" && "lg:h-auto lg:self-start",
        misura?.className,
        className,
        // Important: a folded strip wins over a caller's width, responsive
        // ones (`lg:w-64`) included, which twMerge cannot drop.
        compatta && orientamento === "horizontal" && "!w-12 !flex-none"
      ),
      children: /* @__PURE__ */ jsx22(FillContext.Provider, { value: fill, children: /* @__PURE__ */ jsx22(CardSizeContext.Provider, { value: misura, children: ctx ? piega(children, compatta) : children }) })
    }
  ) });
});
function CardHeader({
  title,
  description,
  actions,
  riassunto,
  rail,
  side,
  className,
  children
}) {
  const c = useContext2(CompattaContext);
  const misura = useContext2(CardSizeContext);
  const striscia = c?.compatta && c.orientamento === "horizontal";
  const chip = c?.compatta && !striscia && riassunto?.length > 0;
  return /* @__PURE__ */ jsxs20(
    "div",
    {
      className: cn(
        "flex items-start justify-between gap-4 p-5 pb-0",
        c?.compatta && "pb-5",
        className,
        striscia && "flex-col-reverse items-center gap-2 px-1 py-3"
      ),
      children: [
        /* @__PURE__ */ jsxs20(
          "div",
          {
            className: cn(
              "flex min-w-0 flex-1 flex-wrap justify-between gap-x-4 gap-y-2 [align-items:inherit]",
              striscia && "contents"
            ),
            children: [
              /* @__PURE__ */ jsxs20(
                "div",
                {
                  className: cn(
                    // basis = its longest word: when that does not fit beside them, the actions wrap
                    "min-w-0 flex-[1_1_min-content] space-y-1",
                    striscia && (rail ? "sr-only" : "max-h-80 whitespace-nowrap [writing-mode:vertical-rl] [&>*]:max-h-full [&>*]:truncate")
                  ),
                  children: [
                    title && /* @__PURE__ */ jsx22(CardTitle, { children: title }),
                    description && /* @__PURE__ */ jsx22(CardDescription, { className: cn(striscia && "hidden"), children: description }),
                    children
                  ]
                }
              ),
              actions && !chip && /* @__PURE__ */ jsx22(
                "div",
                {
                  "data-card-actions": "",
                  className: cn("ml-auto flex max-w-full flex-wrap items-center justify-end gap-2", striscia && "hidden"),
                  children: actions
                }
              )
            ]
          }
        ),
        (c || chip || misura) && /* @__PURE__ */ jsxs20("div", { className: "flex shrink-0 items-center gap-2", children: [
          chip && /* @__PURE__ */ jsx22(ChipRiassunto, { voci: riassunto, className: "max-sm:hidden" }),
          !striscia && /* @__PURE__ */ jsx22(CardSizeMenu, { idTitolo: c?.idTitolo }),
          c && /* @__PURE__ */ jsx22(
            CollapseToggle,
            {
              compatta: c.compatta,
              toggle: c.toggle,
              orientamento: c.orientamento,
              side,
              idTitolo: c.idTitolo
            }
          )
        ] }),
        striscia && rail && /* @__PURE__ */ jsx22("div", { "data-side-rail": "", className: "order-first flex flex-col items-center gap-1", children: rail })
      ]
    }
  );
}
function CardTitle({ className, children, id, ...props }) {
  const c = useContext2(CompattaContext);
  const misura = useContext2(CardSizeContext);
  return /* @__PURE__ */ jsx22(
    "h3",
    {
      ...props,
      id: id ?? c?.idTitolo ?? misura?.idTitolo,
      className: cn("break-words text-base font-semibold leading-tight", className),
      children
    }
  );
}
function CardDescription({ className, children, ...props }) {
  return /* @__PURE__ */ jsx22("p", { ...props, className: cn("text-sm text-muted-foreground", className), children });
}
function CardContent({ className, children, ...props }) {
  const fill = useContext2(FillContext);
  return /* @__PURE__ */ jsx22(
    "div",
    {
      ...props,
      className: cn("p-5", fill && "lg:min-h-0 lg:flex-1 lg:overflow-y-auto", className),
      children
    }
  );
}

// src/organisms/SidePanel.jsx
import { jsx as jsx23, jsxs as jsxs21 } from "react/jsx-runtime";
var SidePanel = forwardRef4(function SidePanel2({ title, actions, rail, sticky = false, side = "left", className, children, collapse: _ignorato, ...props }, ref) {
  return /* @__PURE__ */ jsx23(
    "aside",
    {
      className: cn(
        "flex min-w-0 shrink-0",
        sticky && "lg:sticky lg:top-[var(--side-panel-top,0px)] lg:max-h-[calc(100dvh-var(--side-panel-top,0px))] lg:self-start"
      ),
      "aria-label": typeof title === "string" ? title : void 0,
      children: /* @__PURE__ */ jsxs21(
        Card,
        {
          ref,
          collapse: "horizontal",
          className: cn("flex min-w-0 flex-col", className),
          ...props,
          children: [
            /* @__PURE__ */ jsx23(CardHeader, { title, actions, rail, side }),
            /* @__PURE__ */ jsx23(CardContent, { className: "min-h-0 flex-1 overflow-y-auto", children })
          ]
        }
      )
    }
  );
});
var SidePanel_default = SidePanel;

// src/utenti/CardOrganigramma.jsx
import { useMemo, useState as useState17 } from "react";
import { X as X2 } from "lucide-react";

// src/molecules/SegmentedControl.jsx
import { useRef as useRef7 } from "react";
import { jsx as jsx24, jsxs as jsxs22 } from "react/jsx-runtime";
var SIZE = {
  sm: "h-7 max-sm:min-h-11 px-3 text-xs",
  md: "h-9 max-sm:min-h-11 px-4 text-sm"
};
function SegmentedControl({
  value,
  onChange,
  options = [],
  size = "sm",
  "aria-label": ariaLabel,
  className
}) {
  const refs = useRef7([]);
  const vai = (i) => {
    const n = (i + options.length) % options.length;
    onChange?.(options[n].value);
    refs.current[n]?.focus();
  };
  return /* @__PURE__ */ jsx24(
    "div",
    {
      role: "radiogroup",
      "aria-label": ariaLabel,
      className: cn("inline-flex rounded-lg bg-muted p-1", className),
      children: options.map((o, i) => {
        const attivo = o.value === value;
        const Icon = o.icon;
        return /* @__PURE__ */ jsxs22(
          "button",
          {
            ref: (el) => {
              refs.current[i] = el;
            },
            type: "button",
            role: "radio",
            "aria-checked": attivo,
            tabIndex: attivo ? 0 : -1,
            onClick: () => onChange?.(o.value),
            onKeyDown: (e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                e.preventDefault();
                vai(i + 1);
              } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                e.preventDefault();
                vai(i - 1);
              } else if (e.key === "Home") {
                e.preventDefault();
                vai(0);
              } else if (e.key === "End") {
                e.preventDefault();
                vai(options.length - 1);
              }
            },
            className: cn(
              "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-medium transition-all",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              SIZE[size] || SIZE.sm,
              attivo ? "bg-background text-primary shadow" : "text-muted-foreground hover:text-foreground"
            ),
            children: [
              Icon && /* @__PURE__ */ jsx24(Icon, { className: "h-3.5 w-3.5", "aria-hidden": true }),
              o.label
            ]
          },
          o.value
        );
      })
    }
  );
}

// src/molecules/Select.jsx
import { useEffect as useEffect11, useId as useId5, useRef as useRef8, useState as useState16 } from "react";
import { createPortal as createPortal2 } from "react-dom";
import { Check as Check4, ChevronDown as ChevronDown3 } from "lucide-react";

// src/atoms/Input.jsx
import { forwardRef as forwardRef5 } from "react";
import { jsx as jsx25, jsxs as jsxs23 } from "react/jsx-runtime";
var CAMPO = "w-full rounded-lg border bg-background text-sm text-foreground placeholder:text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground";
var campoClasses = (invalid) => cn(
  CAMPO,
  // Error wired from outside (Field sets aria-invalid) must look invalid without the prop.
  "aria-[invalid=true]:border-destructive aria-[invalid=true]:focus-visible:ring-destructive",
  invalid ? "border-destructive focus-visible:ring-destructive/40" : "border-input hover:border-ring/60 focus-visible:border-ring focus-visible:ring-ring"
);
var Input = forwardRef5(function Input2({ invalid, icon: Icon, className, ...props }, ref) {
  const input = /* @__PURE__ */ jsx25(
    "input",
    {
      ref,
      "aria-invalid": invalid ? "true" : void 0,
      ...props,
      className: cn(
        campoClasses(invalid),
        "h-10 max-sm:min-h-11 px-3",
        Icon && "pl-9",
        className
      )
    }
  );
  if (!Icon) return input;
  return /* @__PURE__ */ jsxs23("div", { className: "relative w-full", children: [
    /* @__PURE__ */ jsx25(
      Icon,
      {
        className: "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground",
        "aria-hidden": true
      }
    ),
    input
  ] });
});

// src/molecules/Select.jsx
import { jsx as jsx26, jsxs as jsxs24 } from "react/jsx-runtime";
var CLEAR = "__clear__";
var BUFFER_MS = 500;
function Select({
  value,
  onChange,
  options = [],
  placeholder = "Seleziona\u2026",
  allowClear = false,
  disabled = false,
  invalid,
  "aria-label": ariaLabel,
  className,
  onKeyDown: onKeyDownProp,
  onKeyUp: onKeyUpProp,
  onClick: onClickProp,
  ...rest
}) {
  const [open, setOpen] = useState16(false);
  const [active, setActive] = useState16(-1);
  const rootRef = useRef8(null);
  const triggerRef = useRef8(null);
  const listRef = useRef8(null);
  const buffer = useRef8("");
  const bufferTimer = useRef8(null);
  const uid = useId5();
  const triggerId = rest.id ?? `${uid}-trigger`;
  const listStyle = useFloatingList(triggerRef, open);
  const entries = [
    ...allowClear ? [{ value: CLEAR, label: "Nessuno", clear: true }] : [],
    ...options
  ];
  const selected = options.find((o) => o.value === value);
  const optId = (i) => `${uid}-opt-${i}`;
  useEffect11(() => {
    if (!open) return void 0;
    const fuori = (e) => {
      const dentro = rootRef.current?.contains(e.target) || listRef.current?.contains(e.target);
      if (!dentro) setOpen(false);
    };
    document.addEventListener("mousedown", fuori);
    return () => document.removeEventListener("mousedown", fuori);
  }, [open]);
  useEffect11(() => () => clearTimeout(bufferTimer.current), []);
  const apri = () => {
    if (disabled) return;
    const i = entries.findIndex(
      (o) => !o.clear && o.value === value && !o.disabled
    );
    setActive(i >= 0 ? i : entries.findIndex((o) => !o.disabled));
    setOpen(true);
  };
  const scegli = (o) => {
    if (!o || o.disabled) return;
    onChange?.(o.clear ? null : o.value);
    setOpen(false);
  };
  const muovi = (dir) => {
    let i = active;
    for (let n = 0; n < entries.length; n += 1) {
      i = (i + dir + entries.length) % entries.length;
      if (!entries[i].disabled) {
        setActive(i);
        return;
      }
    }
  };
  const estremo = (dir) => {
    const abilitate = entries.map((o, i) => o.disabled ? -1 : i).filter((i) => i >= 0);
    return dir > 0 ? abilitate[abilitate.length - 1] : abilitate[0];
  };
  const vaiA = (i) => {
    if (i === void 0) return;
    setActive(i);
    setOpen(true);
  };
  const cerca = (carattere) => {
    clearTimeout(bufferTimer.current);
    buffer.current += carattere.toLowerCase();
    bufferTimer.current = setTimeout(() => {
      buffer.current = "";
    }, BUFFER_MS);
    const i = entries.findIndex(
      (o) => !o.disabled && typeof o.label === "string" && o.label.toLowerCase().startsWith(buffer.current)
    );
    if (i >= 0) vaiA(i);
  };
  const onKeyDown = (e) => {
    onKeyDownProp?.(e);
    if (disabled || e.defaultPrevented) return;
    const stampabile = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key !== " " || buffer.current !== "");
    if (stampabile) {
      e.preventDefault();
      cerca(e.key);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      vaiA(estremo(e.key === "End" ? 1 : -1));
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) apri();
      else muovi(e.key === "ArrowDown" ? 1 : -1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!open) apri();
      else scegli(entries[active]);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };
  return /* @__PURE__ */ jsxs24("div", { ref: rootRef, className: cn("relative", className), children: [
    /* @__PURE__ */ jsxs24(
      "button",
      {
        ...rest,
        ref: triggerRef,
        id: triggerId,
        type: "button",
        role: "combobox",
        disabled,
        "aria-label": ariaLabel,
        "aria-haspopup": "listbox",
        "aria-expanded": open,
        "aria-controls": open ? `${uid}-list` : void 0,
        "aria-activedescendant": open && active >= 0 ? optId(active) : void 0,
        "aria-invalid": invalid ? "true" : void 0,
        "data-placeholder": selected ? void 0 : "",
        onClick: (e) => {
          onClickProp?.(e);
          if (!e.defaultPrevented) open ? setOpen(false) : apri();
        },
        onKeyDown,
        onKeyUp: (e) => {
          onKeyUpProp?.(e);
          if (e.key === " ") e.preventDefault();
        },
        className: cn(
          campoClasses(invalid),
          "flex h-10 max-sm:min-h-11 items-center justify-between gap-2 px-3 text-left"
        ),
        children: [
          /* @__PURE__ */ jsx26("span", { className: cn("truncate", !selected && "text-muted-foreground"), children: selected ? selected.label : placeholder }),
          /* @__PURE__ */ jsx26(
            ChevronDown3,
            {
              className: cn(
                "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                open && "rotate-180"
              ),
              "aria-hidden": true
            }
          )
        ]
      }
    ),
    open && createPortal2(
      /* @__PURE__ */ jsx26(
        "ul",
        {
          ref: listRef,
          id: `${uid}-list`,
          role: "listbox",
          "aria-labelledby": triggerId,
          "aria-label": ariaLabel,
          style: listStyle ?? { position: "fixed" },
          onMouseDown: (e) => e.preventDefault(),
          className: "z-[70] max-h-64 overflow-y-auto rounded-lg border border-border bg-card py-1 shadow-lg",
          children: entries.map((o, i) => {
            const sel = !o.clear && o.value === value;
            return /* @__PURE__ */ jsxs24(
              "li",
              {
                id: optId(i),
                role: "option",
                "aria-selected": sel,
                "aria-disabled": o.disabled || void 0,
                onMouseEnter: () => !o.disabled && setActive(i),
                onClick: () => scegli(o),
                className: cn(
                  "flex cursor-pointer items-start gap-2 px-3 py-2 text-sm transition-colors",
                  i === active && "bg-muted",
                  sel ? "text-primary" : "text-foreground",
                  o.disabled && "cursor-not-allowed text-muted-foreground",
                  o.clear && "italic text-muted-foreground"
                ),
                children: [
                  /* @__PURE__ */ jsxs24("div", { className: "min-w-0 flex-1", children: [
                    /* @__PURE__ */ jsx26("div", { className: "font-medium", children: o.label }),
                    o.description && /* @__PURE__ */ jsx26("div", { className: "mt-0.5 text-xs text-muted-foreground", children: o.description })
                  ] }),
                  sel && /* @__PURE__ */ jsx26(Check4, { className: "mt-0.5 h-4 w-4 shrink-0", "aria-hidden": true })
                ]
              },
              o.value
            );
          })
        }
      ),
      document.body
    )
  ] });
}

// src/utenti/CardOrganigramma.jsx
import { jsx as jsx27, jsxs as jsxs25 } from "react/jsx-runtime";
var maiuscola = (r2) => r2.charAt(0).toUpperCase() + r2.slice(1);
function opzioniRuolo(attore, attuale) {
  const ammessi = SCALA_INTERNA.filter((r2) => livello(r2) < LIVELLO.admin || attore?.ruolo === "superadmin");
  if (attuale && !ammessi.includes(attuale)) ammessi.push(attuale);
  return ammessi.map((r2) => ({ value: r2, label: maiuscola(r2) }));
}
function daUtente(u) {
  return {
    generale: u.organigramma?.generale || "",
    aree: Object.fromEntries((u.organigramma?.aree || []).map((a) => [a.area, a.ruolo]))
  };
}
function CardOrganigramma({ utente, aree, puoModificare, attore, client, basePath, onFatto }) {
  const [bozza, setBozza] = useState17(() => daUtente(utente));
  const [cambi, setCambi] = useState17(null);
  const { inCorso, errore, esegui } = useAzione();
  const nomi = useMemo(() => Object.fromEntries(aree.map((a) => [a.area, a.nome])), [aree]);
  const iniziale = daUtente(utente);
  const modificato = JSON.stringify(iniziale) !== JSON.stringify(bozza);
  const libere = aree.filter((a) => !(a.area in bozza.aree));
  const cambia = (f) => {
    setCambi(null);
    setBozza((b) => f(b));
  };
  const corpo = (anteprima) => ({
    generale: bozza.generale || null,
    aree: Object.entries(bozza.aree).map(([area, ruolo]) => ({ area, ruolo })),
    anteprima
  });
  const url = `${basePath}/${utente.id}/organigramma`;
  const rivedi = async () => {
    const r2 = await esegui(() => client.put(url, corpo(true)));
    if (r2.ok) setCambi(r2.valore?.cambi || []);
  };
  const salva = async () => {
    const r2 = await esegui(() => client.put(url, corpo(false)));
    if (r2.ok) {
      setCambi(null);
      onFatto?.();
    }
  };
  return /* @__PURE__ */ jsxs25(Card, { collapseId: "utenti-organigramma", children: [
    /* @__PURE__ */ jsx27(CardHeader, { title: "Organigramma \xB7 vale su tutti i portali" }),
    /* @__PURE__ */ jsxs25(CardContent, { className: "space-y-4 text-[13px]", children: [
      !puoModificare && /* @__PURE__ */ jsx27("p", { className: "text-[12px] text-slate-500 dark:text-slate-400", children: "Solo admin e superadmin cambiano l'organigramma." }),
      /* @__PURE__ */ jsxs25("div", { children: [
        /* @__PURE__ */ jsx27("span", { className: "mb-1 block text-[12px] font-medium text-slate-600 dark:text-slate-300", children: "Ruolo generale" }),
        puoModificare ? /* @__PURE__ */ jsx27(
          SegmentedControl,
          {
            "aria-label": "Ruolo generale",
            value: bozza.generale,
            onChange: (v) => cambia((b) => ({ ...b, generale: v })),
            options: [{ value: "", label: "Nessuno" }, ...opzioniRuolo(attore, iniziale.generale)],
            className: "flex-wrap"
          }
        ) : /* @__PURE__ */ jsx27(BadgeRuolo, { ruolo: iniziale.generale })
      ] }),
      /* @__PURE__ */ jsxs25("div", { children: [
        /* @__PURE__ */ jsx27("span", { className: "mb-1 block text-[12px] font-medium text-slate-600 dark:text-slate-300", children: "Ruoli per area" }),
        /* @__PURE__ */ jsxs25("ul", { className: "space-y-2", children: [
          Object.entries(bozza.aree).map(([area, ruolo]) => /* @__PURE__ */ jsxs25("li", { className: "rounded-lg border border-slate-200 p-2 dark:border-white/10", children: [
            /* @__PURE__ */ jsxs25("div", { className: "mb-1.5 flex items-center justify-between gap-2", children: [
              /* @__PURE__ */ jsx27("span", { className: "font-medium text-slate-800 dark:text-slate-100", children: nomi[area] || area }),
              puoModificare ? /* @__PURE__ */ jsx27(
                "button",
                {
                  type: "button",
                  "aria-label": `Togli l'area ${nomi[area] || area}`,
                  title: "Togli l'area",
                  className: ICONA_AZIONE,
                  onClick: () => cambia((b) => ({ ...b, aree: Object.fromEntries(Object.entries(b.aree).filter(([a]) => a !== area)) })),
                  children: /* @__PURE__ */ jsx27(X2, { className: "h-4 w-4" })
                }
              ) : /* @__PURE__ */ jsx27(BadgeRuolo, { ruolo })
            ] }),
            puoModificare && /* @__PURE__ */ jsx27(
              SegmentedControl,
              {
                "aria-label": `Ruolo in ${nomi[area] || area}`,
                value: ruolo,
                onChange: (v) => cambia((b) => ({ ...b, aree: { ...b.aree, [area]: v } })),
                options: opzioniRuolo(attore, iniziale.aree[area]),
                className: "flex-wrap"
              }
            )
          ] }, area)),
          Object.keys(bozza.aree).length === 0 && /* @__PURE__ */ jsx27("li", { className: "text-[12px] text-slate-500", children: "Nessuna area." })
        ] }),
        puoModificare && libere.length > 0 && /* @__PURE__ */ jsx27(
          Select,
          {
            "aria-label": "Aggiungi un'area",
            placeholder: "Aggiungi un'area\u2026",
            value: null,
            onChange: (v) => v && cambia((b) => ({ ...b, aree: { ...b.aree, [v]: "viewer" } })),
            options: libere.map((a) => ({ value: a.area, label: a.nome })),
            className: "mt-2"
          }
        )
      ] }),
      errore && /* @__PURE__ */ jsx27("p", { role: "alert", className: "text-[12px] text-red-600 dark:text-red-400", children: errore }),
      puoModificare && modificato && !cambi && /* @__PURE__ */ jsxs25("div", { className: "flex gap-2", children: [
        /* @__PURE__ */ jsx27("button", { type: "button", className: BOTTONE.primario, disabled: inCorso, onClick: rivedi, children: "Rivedi e salva" }),
        /* @__PURE__ */ jsx27("button", { type: "button", className: BOTTONE.secondario, onClick: () => cambia(() => iniziale), children: "Annulla" })
      ] }),
      cambi && /* @__PURE__ */ jsxs25("div", { role: "status", className: "space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-[12.5px] text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200", children: [
        /* @__PURE__ */ jsx27("p", { className: "font-medium", children: cambi.length ? "Cambia l'accesso su questi portali:" : "Nessun portale cambia accesso." }),
        cambi.length > 0 && /* @__PURE__ */ jsx27("ul", { className: "list-inside list-disc", children: cambi.map((c) => /* @__PURE__ */ jsx27("li", { children: `${etichettaPortale(c.portale)}: ${c.prima || "nessuno"} \u2192 ${c.dopo || "nessuno"}` }, c.portale)) }),
        /* @__PURE__ */ jsxs25("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ jsx27("button", { type: "button", className: BOTTONE.primario, disabled: inCorso, onClick: salva, children: "Conferma" }),
          /* @__PURE__ */ jsx27("button", { type: "button", className: BOTTONE.secondario, onClick: () => setCambi(null), children: "Indietro" })
        ] })
      ] })
    ] })
  ] });
}

// src/utenti/CardPortali.jsx
import { useState as useState18 } from "react";
import { jsx as jsx28, jsxs as jsxs26 } from "react/jsx-runtime";
var LINK = "inline-flex min-h-[32px] items-center rounded-md px-2 py-1 text-[12px] font-medium";
function Riga({ nome, ruolo, origine, children }) {
  const aMano = origine?.fonte === "manual";
  return /* @__PURE__ */ jsxs26("li", { className: "py-2.5", children: [
    /* @__PURE__ */ jsxs26("div", { className: "flex items-start justify-between gap-2", children: [
      /* @__PURE__ */ jsxs26("div", { children: [
        /* @__PURE__ */ jsx28("div", { className: "font-medium text-slate-800 dark:text-slate-100", children: nome }),
        testoRegola(origine, ruolo, nome) && /* @__PURE__ */ jsx28("div", { className: "text-[11px] text-slate-500 dark:text-slate-400", children: testoRegola(origine, ruolo, nome) })
      ] }),
      /* @__PURE__ */ jsxs26("div", { className: "text-right", children: [
        /* @__PURE__ */ jsx28(BadgeRuolo, { ruolo }),
        /* @__PURE__ */ jsx28("div", { className: `mt-0.5 text-[11px] ${aMano ? "font-medium text-brand-700 dark:text-brand-300" : "text-slate-500 dark:text-slate-400"}`, children: testoOrigine(origine, true) })
      ] })
    ] }),
    children
  ] });
}
function CardPortali({ utente, portale, nomePortale, attore, client, basePath, onNega, onFatto }) {
  const [aperto, setAperto] = useState18(false);
  const { inCorso, errore, esegui } = useAzione();
  const io = utente.id === attore?.id;
  const aMano = utente.origine?.a_mano;
  const fatto = (r2) => {
    if (r2.ok) {
      setAperto(false);
      onFatto?.();
    }
  };
  const imposta = async (ruolo) => fatto(await esegui(() => client.put(`${basePath}/${utente.id}`, { ruolo })));
  const calcolo = async () => fatto(await esegui(() => client.del(`${basePath}/${utente.id}/a-mano`)));
  const altri = utente.altri_portali || [];
  return /* @__PURE__ */ jsxs26(Card, { collapseId: "utenti-ruoli-portali", children: [
    /* @__PURE__ */ jsx28(CardHeader, { title: "Ruolo effettivo per portale" }),
    /* @__PURE__ */ jsxs26(CardContent, { className: "text-[13px]", children: [
      /* @__PURE__ */ jsxs26("ul", { className: "divide-y divide-slate-100 dark:divide-white/[0.06]", children: [
        /* @__PURE__ */ jsxs26(Riga, { nome: nomePortale || etichettaPortale(portale), ruolo: utente.ruolo, origine: utente.origine, children: [
          !io && aperto && /* @__PURE__ */ jsxs26("div", { className: "mt-2 flex flex-wrap items-center gap-2", children: [
            /* @__PURE__ */ jsx28(
              SegmentedControl,
              {
                "aria-label": `Ruolo a mano su ${nomePortale}`,
                value: aMano && aMano !== "none" ? aMano : null,
                onChange: imposta,
                options: ruoliAssegnabili(attore?.ruolo).map((r2) => ({ value: r2, label: etichettaRuolo(r2) })),
                className: "flex-wrap capitalize"
              }
            ),
            /* @__PURE__ */ jsx28("button", { type: "button", className: `${LINK} text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06]`, onClick: () => setAperto(false), children: "Fatto" })
          ] }),
          !io && !aperto && /* @__PURE__ */ jsxs26("div", { className: "mt-1.5 flex flex-wrap gap-1", children: [
            /* @__PURE__ */ jsx28("button", { type: "button", disabled: inCorso, className: `${LINK} text-brand-700 hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-brand-500/10`, onClick: () => setAperto(true), children: aMano && aMano !== "none" ? "Cambia a mano" : "Imposta a mano" }),
            aMano !== "none" && /* @__PURE__ */ jsx28("button", { type: "button", disabled: inCorso, className: `${LINK} text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06]`, onClick: onNega, children: "Nessun accesso qui" }),
            aMano && /* @__PURE__ */ jsx28("button", { type: "button", disabled: inCorso, className: `${LINK} text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06]`, onClick: calcolo, children: "Torna al calcolo" })
          ] }),
          errore && /* @__PURE__ */ jsx28("p", { role: "alert", className: "mt-1 text-[12px] text-red-600 dark:text-red-400", children: errore })
        ] }),
        altri.map((p) => /* @__PURE__ */ jsx28(Riga, { nome: etichettaPortale(p.portale), ruolo: p.ruolo, origine: p.origine }, p.portale))
      ] }),
      /* @__PURE__ */ jsx28("p", { className: "mt-2 text-[11.5px] text-slate-500 dark:text-slate-400", children: "A mano vince sempre, anche \xABnessun accesso\xBB; altrimenti la regola del portale sul ruolo generale o d'area, la pi\xF9 alta; altrimenti nessun accesso. Gli accessi a mano degli altri portali li cambia il loro admin." })
    ] })
  ] });
}

// src/utenti/useAree.js
import { useEffect as useEffect12, useState as useState19 } from "react";
function useAree({ client, basePath }) {
  const [stato, setStato] = useState19({ aree: [], puoModificare: false, errore: null });
  useEffect12(() => {
    let vivo = true;
    client.get(`${basePath}/aree`).then((d) => vivo && setStato({ aree: d?.aree || [], puoModificare: !!d?.puo_modificare, errore: null })).catch((e) => vivo && setStato({ aree: [], puoModificare: false, errore: e?.message || "Aree non disponibili" }));
    return () => {
      vivo = false;
    };
  }, [client, basePath]);
  return stato;
}

// src/utenti/PannelloRuoli.jsx
import { jsx as jsx29, jsxs as jsxs27 } from "react/jsx-runtime";
function PannelloRuoli({ utente, onChiudi, ...comuni }) {
  const { aree, puoModificare, errore } = useAree(comuni);
  return /* @__PURE__ */ jsx29(
    SidePanel_default,
    {
      collapseId: "utenti-pannello-ruoli",
      title: `Ruoli e accessi \u2014 ${nomeCompleto(utente)}`,
      className: "w-full lg:w-[440px]",
      actions: /* @__PURE__ */ jsx29("button", { type: "button", "aria-label": "Chiudi il pannello", title: "Chiudi", className: ICONA_AZIONE, onClick: onChiudi, children: /* @__PURE__ */ jsx29(X3, { className: "h-4 w-4" }) }),
      children: /* @__PURE__ */ jsxs27("div", { className: "space-y-4", children: [
        errore && /* @__PURE__ */ jsx29("p", { role: "alert", className: "text-[12px] text-red-600 dark:text-red-400", children: errore }),
        /* @__PURE__ */ jsx29(
          CardOrganigramma,
          {
            utente,
            aree,
            puoModificare,
            ...comuni
          },
          `${utente.id}-${JSON.stringify(utente.organigramma)}`
        ),
        /* @__PURE__ */ jsx29(CardPortali, { utente, ...comuni })
      ] })
    }
  );
}

// src/utenti/useUtenti.js
import { useCallback as useCallback6, useEffect as useEffect13, useRef as useRef9, useState as useState20 } from "react";
function useUtenti({ client, basePath = "/api/utenti", includiDisattivati = false }) {
  const [utenti, setUtenti] = useState20([]);
  const [caricando, setCaricando] = useState20(true);
  const [errore, setErrore] = useState20(null);
  const ultima = useRef9(0);
  const ricarica = useCallback6(async () => {
    const numero = ++ultima.current;
    setCaricando(true);
    try {
      const dati = await client.get(`${basePath}?includi_disattivati=${includiDisattivati}`);
      if (numero !== ultima.current) return;
      setUtenti(Array.isArray(dati) ? dati : []);
      setErrore(null);
    } catch (err) {
      if (numero !== ultima.current) return;
      setErrore(messaggioErrore(err));
    } finally {
      if (numero === ultima.current) setCaricando(false);
    }
  }, [client, basePath, includiDisattivati]);
  useEffect13(() => {
    ricarica();
  }, [ricarica]);
  return { utenti, caricando, errore, ricarica };
}

// src/utenti/useUtenteUrl.js
import { useCallback as useCallback7, useEffect as useEffect14, useState as useState21 } from "react";
var PARAM = "utente";
function leggi() {
  const v = new URLSearchParams(window.location.search).get(PARAM);
  return v && /^\d+$/.test(v) ? Number(v) : null;
}
function useUtenteUrl() {
  const [id, setId] = useState21(leggi);
  useEffect14(() => {
    const segui = () => setId(leggi());
    window.addEventListener("popstate", segui);
    return () => window.removeEventListener("popstate", segui);
  }, []);
  const imposta = useCallback7((nuovo) => {
    const url = new URL(window.location.href);
    if (nuovo == null) url.searchParams.delete(PARAM);
    else url.searchParams.set(PARAM, String(nuovo));
    window.history.replaceState(window.history.state, "", url);
    setId(nuovo ?? null);
  }, []);
  return [id, imposta];
}

// src/utenti/GestioneUtenti.jsx
import { jsx as jsx30, jsxs as jsxs28 } from "react/jsx-runtime";
var NOTA_SESSIONI2 = "La persona verr\xE0 disconnessa da tutti i portali e dovr\xE0 rifare il login.";
function corrisponde(u, filtro) {
  if (!filtro) return true;
  const testo = [u.nome, u.cognome, u.username, u.email].filter(Boolean).join(" ").toLowerCase();
  return testo.includes(filtro);
}
function conferme({ client, basePath, nomePortale }) {
  return {
    togli: (u) => ({
      titolo: "Togli accesso",
      messaggio: `${nomeCompleto(u)} (${u.username}) non potr\xE0 pi\xF9 entrare in ${nomePortale}, anche se la sua area gli darebbe accesso: \xE8 un \xABno\xBB a mano, si toglie con \xABTorna al calcolo\xBB. L'account resta attivo sugli altri portali.`,
      nota: NOTA_SESSIONI2,
      etichettaConferma: "Togli accesso",
      pericolo: true,
      azione: () => client.del(`${basePath}/${u.id}/accesso`)
    }),
    disattiva: (u) => ({
      titolo: "Disattiva account",
      messaggio: `L'account di ${nomeCompleto(u)} (${u.username}) verr\xE0 disattivato: vale per tutti i portali. Gli accessi restano com'erano e tornano validi se lo riattivi.`,
      nota: NOTA_SESSIONI2,
      etichettaConferma: "Disattiva",
      pericolo: true,
      azione: () => client.post(`${basePath}/${u.id}/disattiva`, {})
    }),
    rimanda: (u) => ({
      titolo: "Rimanda invito",
      messaggio: `Verr\xE0 inviato a ${u.email || nomeCompleto(u)} un nuovo invito per registrarsi a ${nomePortale}. Il precedente smette di valere.`,
      etichettaConferma: "Rimanda invito",
      azione: () => client.post(`${basePath}/${u.id}/rimanda-invito`, {})
    }),
    password: (u) => ({
      titolo: "Reimposta password",
      messaggio: `${nomeCompleto(u)} (${u.username}) ricever\xE0 per email un link per scegliere una nuova password.`,
      nota: NOTA_SESSIONI2,
      etichettaConferma: "Invia link",
      azione: () => client.put(`${basePath}/${u.id}/password`, {})
    }),
    riattiva: (u) => ({
      titolo: "Riattiva account",
      messaggio: `L'account di ${nomeCompleto(u)} (${u.username}) torner\xE0 attivo su tutti i portali a cui ha accesso.`,
      etichettaConferma: "Riattiva",
      azione: () => client.post(`${basePath}/${u.id}/riattiva`, {})
    })
  };
}
function GestioneUtenti({
  portale,
  nomePortale,
  client,
  attore,
  basePath = "/api/utenti",
  SezioneExtra
}) {
  const [mostraDisattivati, setMostraDisattivati] = useState22(false);
  const [filtro, setFiltro] = useState22("");
  const [finestra, setFinestra] = useState22(null);
  const [apertoId, setApertoId] = useUtenteUrl();
  const { utenti, caricando, errore, ricarica } = useUtenti({ client, basePath, includiDisattivati: mostraDisattivati });
  const visibili = useMemo2(() => {
    const f = filtro.trim().toLowerCase();
    return utenti.filter((u) => corrisponde(u, f));
  }, [utenti, filtro]);
  const [gestore, setGestore] = useState22({ caricato: false, utente: null });
  const caricaGestore = useCallback8(async () => {
    try {
      const dati = await client.get(`${basePath}/gestore`);
      setGestore({ caricato: true, utente: dati?.gestore ?? null });
    } catch {
      setGestore({ caricato: false, utente: null });
    }
  }, [client, basePath]);
  useEffect15(() => {
    caricaGestore();
  }, [caricaGestore]);
  const nome = nomePortale || portale;
  const chiudi = () => setFinestra(null);
  const comuni = { client, basePath, attore, nomePortale: nome, onChiudi: chiudi, onFatto: ricarica };
  const conferma = finestra && conferme({ client, basePath, nomePortale: nome })[finestra.tipo];
  const aperto = utenti.find((u) => u.id === apertoId);
  const onAzione = (tipo, utente) => tipo === "ruoli" ? setApertoId(utente.id) : setFinestra({ tipo, utente });
  return /* @__PURE__ */ jsxs28("div", { className: "space-y-4", children: [
    /* @__PURE__ */ jsxs28("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [
      /* @__PURE__ */ jsxs28("h1", { className: "flex items-center gap-2 text-[18px] font-semibold text-slate-800 dark:text-slate-100", children: [
        /* @__PURE__ */ jsx30(Users, { className: "h-5 w-5 text-brand-600 dark:text-brand-400" }),
        `Utenti \u2014 ${nome}`
      ] }),
      /* @__PURE__ */ jsxs28("div", { className: "flex flex-wrap gap-2", children: [
        /* @__PURE__ */ jsxs28("button", { type: "button", onClick: () => setFinestra({ tipo: "aggiungi" }), className: BOTTONE.secondario, children: [
          /* @__PURE__ */ jsx30(Search2, { className: "h-4 w-4" }),
          "Aggiungi utente esistente"
        ] }),
        /* @__PURE__ */ jsxs28("button", { type: "button", onClick: () => setFinestra({ tipo: "nuovo" }), className: BOTTONE.primario, children: [
          /* @__PURE__ */ jsx30(UserPlus, { className: "h-4 w-4" }),
          "Nuovo utente"
        ] })
      ] })
    ] }),
    gestore.caricato && /* @__PURE__ */ jsxs28("p", { className: "flex flex-wrap items-center gap-2 text-[13px] text-slate-600 dark:text-slate-300", children: [
      /* @__PURE__ */ jsxs28("span", { children: [
        "Gestore del portale:",
        " ",
        /* @__PURE__ */ jsx30("strong", { className: "font-semibold text-slate-800 dark:text-slate-100", children: gestore.utente ? nomeCompleto(gestore.utente) : "nessuno (le richieste vanno a tutti gli admin)" })
      ] }),
      ["admin", "superadmin"].includes(attore?.ruolo) && /* @__PURE__ */ jsx30("button", { type: "button", onClick: () => setFinestra({ tipo: "gestore" }), className: "text-brand-600 underline-offset-2 hover:underline dark:text-brand-400", children: "Cambia" })
    ] }),
    /* @__PURE__ */ jsxs28("div", { className: "flex flex-wrap items-center gap-4", children: [
      /* @__PURE__ */ jsxs28("div", { className: "relative w-full max-w-xs", children: [
        /* @__PURE__ */ jsx30(Search2, { className: "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" }),
        /* @__PURE__ */ jsx30(
          "input",
          {
            type: "search",
            "aria-label": "Filtra utenti",
            placeholder: "Filtra per nome, username, email",
            value: filtro,
            onChange: (e) => setFiltro(e.target.value),
            className: `${INPUT} pl-9`
          }
        )
      ] }),
      /* @__PURE__ */ jsx30(Interruttore, { attivo: mostraDisattivati, onCambia: setMostraDisattivati, etichetta: "Mostra disattivati" })
    ] }),
    /* @__PURE__ */ jsx30(
      RichiesteAccesso,
      {
        client,
        basePath,
        versione: utenti,
        onCrea: (r2) => setFinestra({ tipo: "nuovo", iniziale: { email: r2.email, username: r2.email.split("@")[0], nome: r2.nome, cognome: r2.cognome } })
      }
    ),
    errore && /* @__PURE__ */ jsxs28("div", { role: "alert", className: "flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300", children: [
      /* @__PURE__ */ jsxs28("span", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsx30(AlertCircle2, { className: "h-4 w-4" }),
        errore
      ] }),
      /* @__PURE__ */ jsx30("button", { type: "button", onClick: ricarica, className: BOTTONE.secondario, children: "Riprova" })
    ] }),
    !errore && /* @__PURE__ */ jsxs28("div", { className: "flex flex-col-reverse gap-4 lg:flex-row lg:items-start", children: [
      /* @__PURE__ */ jsx30("div", { className: "min-w-0 flex-1", children: /* @__PURE__ */ jsx30(TabellaUtenti, { utenti: visibili, caricando, attore, apertoId: aperto?.id, onAzione }) }),
      aperto && /* @__PURE__ */ jsx30(
        PannelloRuoli,
        {
          utente: aperto,
          portale,
          nomePortale: nome,
          attore,
          client,
          basePath,
          onChiudi: () => setApertoId(null),
          onNega: () => setFinestra({ tipo: "togli", utente: aperto }),
          onFatto: ricarica
        }
      )
    ] }),
    !errore && !caricando && visibili.length === 0 && /* @__PURE__ */ jsx30("p", { className: "py-8 text-center text-[13px] text-slate-500 dark:text-slate-400", children: filtro.trim() ? "Nessun utente corrisponde al filtro." : `Nessun utente ha accesso a ${nome}.` }),
    finestra?.tipo === "nuovo" && /* @__PURE__ */ jsx30(FinestraNuovoUtente, { ...comuni, iniziale: finestra.iniziale }),
    finestra?.tipo === "gestore" && /* @__PURE__ */ jsx30(FinestraGestore, { ...comuni, utenti, gestore: gestore.utente, onFatto: caricaGestore }),
    finestra?.tipo === "aggiungi" && /* @__PURE__ */ jsx30(FinestraAggiungiEsistente, { ...comuni }),
    finestra?.tipo === "modifica" && /* @__PURE__ */ jsx30(FinestraModifica, { ...comuni, utente: finestra.utente, SezioneExtra }),
    finestra?.tipo === "elimina" && /* @__PURE__ */ jsx30(FinestraElimina, { ...comuni, utente: finestra.utente }),
    conferma && /* @__PURE__ */ jsx30(FinestraConferma, { ...conferma(finestra.utente), onChiudi: chiudi, onFatto: ricarica })
  ] });
}
export {
  ETICHETTE_PORTALE,
  ETICHETTE_RUOLO,
  GestioneUtenti,
  LIVELLO,
  RUOLI,
  SCALA_INTERNA,
  eLaterale,
  etichettaRuolo,
  livello,
  ruoliAssegnabili,
  useUtenti
};
