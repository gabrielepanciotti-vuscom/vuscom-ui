// src/grafici/GraficoBarre.jsx
import { useEffect as useEffect6, useRef as useRef3 } from "react";
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Legend,
  LinearScale,
  Tooltip
} from "chart.js";
import { BarChart3 } from "lucide-react";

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

// src/lib/format.js
var LOCALE = "it-IT";
var valida = (v) => {
  if (v === null || v === void 0 || v === "") return null;
  const d = v instanceof Date ? v : new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};
function formatNumero(v, opts = {}) {
  const predefinito = opts.style === "percent" ? 0 : 2;
  const maximumFractionDigits = Math.max(
    opts.minimumFractionDigits ?? 0,
    predefinito
  );
  return Number(v ?? 0).toLocaleString(LOCALE, {
    maximumFractionDigits,
    // it-IT skips the thousands separator on 4-digit numbers (1581); we want 1.581.
    useGrouping: "always",
    ...opts
  });
}
function formatData(v) {
  const d = valida(v);
  return d ? d.toLocaleDateString(LOCALE, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }) : "\u2014";
}

// src/organisms/Card.jsx
import {
  Children,
  cloneElement,
  createContext as createContext2,
  forwardRef as forwardRef3,
  Fragment as Fragment3,
  isValidElement,
  useContext as useContext2,
  useId as useId2
} from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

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
var PIENI = {
  neutral: "bg-muted-foreground",
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
  info: "bg-info"
};

// src/atoms/Campione.jsx
import { jsx } from "react/jsx-runtime";
var TONI_COMMODITY = {
  gas: { fondo: "bg-gas text-gas-foreground", segno: "bg-gas" },
  luce: { fondo: "bg-luce text-luce-foreground", segno: "bg-luce" }
};
function Campione({ tono, className }) {
  const t = TONI_COMMODITY[tono];
  if (!t) return null;
  return /* @__PURE__ */ jsx(
    "span",
    {
      "aria-hidden": true,
      "data-campione": tono,
      className: cn("mr-1 inline-block h-2.5 w-2.5 shrink-0 rounded-[2px] align-baseline", t.segno, className)
    }
  );
}

// src/molecules/ChipRiassunto.jsx
import { jsx as jsx2, jsxs } from "react/jsx-runtime";
function ChipRiassunto({ voci: voci2 = [], className }) {
  if (!voci2.length) return null;
  return /* @__PURE__ */ jsx2(
    "span",
    {
      "data-riassunto": "",
      className: cn(
        "flex min-w-0 flex-wrap items-center justify-end gap-1.5",
        className
      ),
      children: voci2.map((v, i) => /* @__PURE__ */ jsxs(
        "span",
        {
          className: cn(
            "inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
            v.attenzione ? cn("bg-destructive/15", TESTO.danger) : "bg-secondary text-secondary-foreground"
          ),
          children: [
            /* @__PURE__ */ jsx2(Campione, { tono: v.tono }),
            v.label
          ]
        },
        i
      ))
    }
  );
}

// src/organisms/CardGrid.jsx
import { createContext, useContext, useEffect as useEffect3, useId, useRef as useRef2, useState as useState3 } from "react";
import { createPortal } from "react-dom";
import { Check as Check2, MoveDiagonal } from "lucide-react";

// src/atoms/IconButton.jsx
import { forwardRef as forwardRef2, useEffect as useEffect2 } from "react";

// src/atoms/Button.jsx
import { forwardRef } from "react";
import { Check, Loader2, XCircle } from "lucide-react";

// src/lib/useAsyncAction.js
import { useCallback, useEffect, useRef, useState } from "react";
function useAsyncAction({ action, resetAfter = 1800, onError }) {
  const [status, setStatus] = useState("idle");
  const phase = useRef("idle");
  const runId = useRef(0);
  const timer = useRef(null);
  const alive = useRef(true);
  const act = useRef(action);
  const fail = useRef(onError);
  useEffect(() => {
    act.current = action;
    fail.current = onError;
  });
  const clear = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);
  const reset = useCallback(() => {
    runId.current += 1;
    clear();
    phase.current = "idle";
    setStatus("idle");
  }, [clear]);
  const run = useCallback(() => {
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
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clear();
    };
  }, [clear]);
  return { status, run, reset, pending: status === "pending" };
}

// src/atoms/Button.jsx
import { Fragment, jsx as jsx3, jsxs as jsxs2 } from "react/jsx-runtime";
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
  return /* @__PURE__ */ jsxs2("span", { className: "relative inline-grid overflow-hidden", children: [
    /* @__PURE__ */ jsx3(
      "span",
      {
        className: cn(
          ROTOLO,
          "group-hover/risultato:-translate-y-full group-hover/risultato:opacity-0 group-focus-visible/risultato:-translate-y-full group-focus-visible/risultato:opacity-0"
        ),
        children
      }
    ),
    /* @__PURE__ */ jsx3(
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
var ICONA_ESITO = { success: Check, error: XCircle };
var niente = () => {
};
function Avanzamento({ valore: valore2 }) {
  const noto = typeof valore2 === "number";
  const pct2 = noto ? Math.round(Math.min(100, Math.max(0, valore2))) : void 0;
  return /* @__PURE__ */ jsxs2(Fragment, { children: [
    noto && /* @__PURE__ */ jsxs2("span", { className: "min-w-8 font-mono text-xs tabular-nums opacity-70", children: [
      pct2,
      "%"
    ] }),
    /* @__PURE__ */ jsx3(
      "span",
      {
        role: "progressbar",
        "aria-label": "Avanzamento",
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        "aria-valuenow": pct2,
        className: "absolute inset-x-0 bottom-0 h-[3px] overflow-hidden",
        children: noto ? /* @__PURE__ */ jsx3(
          "span",
          {
            className: "absolute inset-0 origin-left bg-current transition-transform duration-150 ease-linear",
            style: { transform: `scaleX(${pct2 / 100})` }
          }
        ) : /* @__PURE__ */ jsx3("span", { className: "absolute inset-y-0 w-1/3 animate-indet bg-current" })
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
  const testo2 = stato === "pending" ? etichette.pending ?? children : etichette[stato] ?? children;
  return /* @__PURE__ */ jsxs2(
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
        barra ? null : occupato ? /* @__PURE__ */ jsx3(Loader2, { className: "h-4 w-4 animate-spin", "aria-hidden": true }) : IconaEsito ? /* @__PURE__ */ jsx3(IconaEsito, { className: "h-4 w-4 animate-fade-in", "aria-hidden": true }) : Icon && /* @__PURE__ */ jsx3(Icon, { className: "h-4 w-4", "aria-hidden": true }),
        rotola ? /* @__PURE__ */ jsx3(Rotolo, { risultato, children }) : onAction ? (
          // Live region present from the start, so the outcome is announced.
          /* @__PURE__ */ jsx3("span", { "aria-live": "polite", children: testo2 })
        ) : children,
        barra && /* @__PURE__ */ jsx3(Avanzamento, { valore: progress }),
        !occupato && stato === "idle" && IconRight && /* @__PURE__ */ jsx3(IconRight, { className: "h-4 w-4", "aria-hidden": true })
      ]
    }
  );
});
var Button_default = Button;

// src/atoms/IconButton.jsx
import { jsx as jsx4 } from "react/jsx-runtime";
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
  useEffect2(() => {
    if (!label && !ariaLabel && !haAvvisatoSenzaEtichetta && ambienteNode && ambienteNode.NODE_ENV !== "production") {
      console.warn("IconButton richiede label o aria-label per essere accessibile.");
      haAvvisatoSenzaEtichetta = true;
    }
  }, [ariaLabel, label]);
  return /* @__PURE__ */ jsx4(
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
      children: Icon && /* @__PURE__ */ jsx4(Icon, { className: "h-4 w-4", "aria-hidden": true })
    }
  );
});
var IconButton_default = IconButton;

// src/molecules/useFloatingList.js
import { useCallback as useCallback2, useLayoutEffect, useState as useState2 } from "react";
var GAP = 4;
var MAX_HEIGHT = 256;
var MARGIN = 8;
function useFloatingList(triggerRef, open, panelRef) {
  const [style, setStyle] = useState2(null);
  const misura = useCallback2(() => {
    const el = triggerRef.current;
    if (!el) return;
    const r2 = el.getBoundingClientRect();
    const vh = window.innerHeight;
    const sotto = vh - r2.bottom - GAP - MARGIN;
    const sopra2 = r2.top - GAP - MARGIN;
    const panel = panelRef?.current;
    if (panel) {
      const { offsetWidth: w, offsetHeight: h } = panel;
      const top = sotto < h && sopra2 > sotto ? r2.top - GAP - h : r2.bottom + GAP;
      setStyle({
        position: "fixed",
        left: Math.max(MARGIN, Math.min(r2.left, window.innerWidth - w - MARGIN)),
        top: Math.max(MARGIN, Math.min(top, vh - h - MARGIN)),
        // Its field scrolled out of the window: nothing to be anchored to.
        visibility: r2.bottom < 0 || r2.top > vh ? "hidden" : "visible"
      });
      return;
    }
    const suSu = sotto < MAX_HEIGHT && sopra2 > sotto;
    const spazio = Math.max(suSu ? sopra2 : sotto, 0);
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
import { Fragment as Fragment2, jsx as jsx5, jsxs as jsxs3 } from "react/jsx-runtime";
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
  const [interno, setInterno] = useState3(initial);
  const idTitolo = useId();
  const chiave = id ? `${PREFISSO}${typeof window === "undefined" ? "" : window.location.pathname}#${id}` : null;
  useEffect3(() => {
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
  const [open, setOpen] = useState3(false);
  const bottone = useRef2(null);
  const menu = useRef2(null);
  const idVerbo = useId();
  const posto = useFloatingList(bottone, open);
  const aperto = open && posto !== null;
  const chiudi = () => {
    setOpen(false);
    bottone.current?.focus();
  };
  useEffect3(() => {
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
    const voci2 = [...menu.current.querySelectorAll("button")];
    const i = voci2.indexOf(document.activeElement);
    const vai = { ArrowDown: i + 1, ArrowUp: i - 1 + voci2.length, Home: 0, End: voci2.length - 1 }[e.key];
    if (vai !== void 0) {
      e.preventDefault();
      voci2[vai % voci2.length].focus();
    } else if (e.key === "Escape") {
      e.preventDefault();
      chiudi();
    } else if (e.key === "Tab") chiudi();
  };
  return /* @__PURE__ */ jsxs3(Fragment2, { children: [
    /* @__PURE__ */ jsx5(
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
    /* @__PURE__ */ jsx5("span", { id: idVerbo, className: "sr-only", children: `${CARD_SIZE_LABELS.title} (${CARD_SIZE_LABELS[s.size]})` }),
    aperto && createPortal(
      /* @__PURE__ */ jsx5(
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
          children: s.sizes.map((k) => /* @__PURE__ */ jsxs3(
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
                /* @__PURE__ */ jsx5(Check2, { "aria-hidden": true, className: cn("h-4 w-4 shrink-0", k !== s.size && "invisible") }),
                CARD_SIZE_LABELS[k],
                /* @__PURE__ */ jsx5("span", { className: "ml-auto text-xs text-muted-foreground", children: CARD_SIZE_LABELS.share[k] })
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
import { useCallback as useCallback3, useEffect as useEffect4, useState as useState4 } from "react";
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
  const [stretto, setStretto] = useState4(() => mq()?.matches ?? false);
  useEffect4(() => {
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
  const [interno, setInterno] = useState4(defaultCollapsed || forzaChiusa);
  useEffect4(() => {
    if (forzaChiusa) {
      setInterno(true);
      return;
    }
    if (controllato !== void 0 || !store || !chiave) return;
    const salvato = store.get(chiave);
    if (salvato !== void 0) setInterno(!salvato);
  }, [chiave, store, controllato, forzaChiusa]);
  const compatta = attiva && (controllato ?? interno);
  const toggle = useCallback3(() => {
    const next = !compatta;
    if (controllato === void 0) setInterno(next);
    if (store && chiave) store.set(chiave, !next);
    onCollapsedChange?.(next);
  }, [compatta, controllato, store, chiave, onCollapsedChange]);
  return { compatta, toggle };
}

// src/organisms/Card.jsx
import { jsx as jsx6, jsxs as jsxs4 } from "react/jsx-runtime";
var CompattaContext = createContext2(null);
var FillContext = createContext2(false);
function CollapseToggle({ compatta, toggle, orientamento = "vertical", side = "left", idTitolo }) {
  const idVerbo = useId2();
  const Icona = orientamento === "vertical" ? ChevronDown : compatta === (side === "left") ? ChevronRight : ChevronLeft;
  return /* @__PURE__ */ jsxs4(
    "button",
    {
      type: "button",
      onClick: toggle,
      "aria-expanded": !compatta,
      "aria-labelledby": `${idVerbo} ${idTitolo}`,
      "data-card-toggle": "",
      className: "inline-flex h-8 w-8 max-sm:h-11 max-sm:w-11 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      children: [
        /* @__PURE__ */ jsx6("span", { id: idVerbo, className: "sr-only", children: compatta ? CARD_COLLAPSE_LABELS.expand : CARD_COLLAPSE_LABELS.collapse }),
        /* @__PURE__ */ jsx6(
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
    return c.type === Fragment3 && contieneHeader(c.props.children);
  });
}
function piega(children, compatta) {
  return Children.map(children, (c) => {
    if (isValidElement(c) && c.type === CardHeader) return c;
    if (isValidElement(c) && c.type === Fragment3)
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
  const idTitolo = useId2();
  const misura = useCardSize({
    size,
    initial: defaultSize,
    sizes,
    id: store ? collapseId ?? props.id : null,
    onChange: onSizeChange
  });
  const ctx = attiva ? { compatta, toggle, orientamento, idTitolo } : null;
  return /* @__PURE__ */ jsx6(CompattaContext.Provider, { value: ctx, children: /* @__PURE__ */ jsx6(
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
      children: /* @__PURE__ */ jsx6(FillContext.Provider, { value: fill, children: /* @__PURE__ */ jsx6(CardSizeContext.Provider, { value: misura, children: ctx ? piega(children, compatta) : children }) })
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
  return /* @__PURE__ */ jsxs4(
    "div",
    {
      className: cn(
        "flex items-start justify-between gap-4 p-5 pb-0",
        c?.compatta && "pb-5",
        className,
        striscia && "flex-col-reverse items-center gap-2 px-1 py-3"
      ),
      children: [
        /* @__PURE__ */ jsxs4(
          "div",
          {
            className: cn(
              "flex min-w-0 flex-1 flex-wrap justify-between gap-x-4 gap-y-2 [align-items:inherit]",
              striscia && "contents"
            ),
            children: [
              /* @__PURE__ */ jsxs4(
                "div",
                {
                  className: cn(
                    // basis = its longest word: when that does not fit beside them, the actions wrap
                    "min-w-0 flex-[1_1_min-content] space-y-1",
                    striscia && (rail ? "sr-only" : "max-h-80 whitespace-nowrap [writing-mode:vertical-rl] [&>*]:max-h-full [&>*]:truncate")
                  ),
                  children: [
                    title && /* @__PURE__ */ jsx6(CardTitle, { children: title }),
                    description && /* @__PURE__ */ jsx6(CardDescription, { className: cn(striscia && "hidden"), children: description }),
                    children
                  ]
                }
              ),
              actions && !chip && /* @__PURE__ */ jsx6(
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
        (c || chip || misura) && /* @__PURE__ */ jsxs4("div", { className: "flex shrink-0 items-center gap-2", children: [
          chip && /* @__PURE__ */ jsx6(ChipRiassunto, { voci: riassunto, className: "max-sm:hidden" }),
          !striscia && /* @__PURE__ */ jsx6(CardSizeMenu, { idTitolo: c?.idTitolo }),
          c && /* @__PURE__ */ jsx6(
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
        striscia && rail && /* @__PURE__ */ jsx6("div", { "data-side-rail": "", className: "order-first flex flex-col items-center gap-1", children: rail })
      ]
    }
  );
}
function CardTitle({ className, children, id, ...props }) {
  const c = useContext2(CompattaContext);
  const misura = useContext2(CardSizeContext);
  return /* @__PURE__ */ jsx6(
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
  return /* @__PURE__ */ jsx6("p", { ...props, className: cn("text-sm text-muted-foreground", className), children });
}
function CardContent({ className, children, ...props }) {
  const fill = useContext2(FillContext);
  return /* @__PURE__ */ jsx6(
    "div",
    {
      ...props,
      className: cn("p-5", fill && "lg:min-h-0 lg:flex-1 lg:overflow-y-auto", className),
      children
    }
  );
}

// src/organisms/EmptyState.jsx
import { jsx as jsx7, jsxs as jsxs5 } from "react/jsx-runtime";
function EmptyState({
  icon: Icon,
  title,
  titleAs: Title = "h3",
  description,
  action,
  className
}) {
  return /* @__PURE__ */ jsxs5(
    "div",
    {
      className: cn(
        "flex flex-col items-center justify-center gap-3 px-6 py-12 text-center",
        className
      ),
      children: [
        Icon && /* @__PURE__ */ jsx7("span", { className: "flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground", children: /* @__PURE__ */ jsx7(Icon, { className: "h-6 w-6", "aria-hidden": true }) }),
        /* @__PURE__ */ jsxs5("div", { className: "space-y-1", children: [
          /* @__PURE__ */ jsx7(Title, { className: "text-base font-semibold", children: title }),
          description && /* @__PURE__ */ jsx7("p", { className: "max-w-sm text-sm text-muted-foreground", children: description })
        ] }),
        action && /* @__PURE__ */ jsx7("div", { className: "mt-1", children: action })
      ]
    }
  );
}

// src/theme/useTheme.js
import { useCallback as useCallback4, useEffect as useEffect5, useState as useState5 } from "react";
var leggi = () => typeof document !== "undefined" && document.documentElement.classList.contains("dark") ? "dark" : "light";
function useTheme() {
  const [theme, setThemeState] = useState5(leggi);
  useEffect5(() => {
    const obs = new MutationObserver(() => setThemeState(leggi()));
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"]
    });
    return () => obs.disconnect();
  }, []);
  const setTheme = useCallback4((t) => {
    document.documentElement.classList.toggle("dark", t === "dark");
    try {
      localStorage.setItem("theme", t);
    } catch {
    }
    setThemeState(t);
  }, []);
  const toggleTheme = useCallback4(
    () => setTheme(leggi() === "dark" ? "light" : "dark"),
    [setTheme]
  );
  return { theme, setTheme, toggleTheme };
}

// src/segnalazioni/segnalaAttr.js
function segnalaAttr(descrittore) {
  if (!descrittore || typeof descrittore !== "object") return {};
  const { tipo, id, nome, contesto } = descrittore;
  const pulito = {};
  if (tipo !== void 0) pulito.tipo = tipo;
  if (id !== void 0) pulito.id = id;
  if (nome !== void 0) pulito.nome = nome;
  if (contesto !== void 0) pulito.contesto = contesto;
  return { "data-segnala": JSON.stringify(pulito) };
}

// src/grafici/coloriTema.js
var SERIE_TEMA = 8;
var leggi2 = (stile, nome, riserva) => {
  const v = stile?.getPropertyValue(`--${nome}`).trim();
  return v ? v : riserva;
};
var hsl = (v, alfa) => alfa === void 0 ? `hsl(${v})` : `hsl(${v} / ${alfa})`;
function coloriTema(el = typeof document !== "undefined" ? document.documentElement : null) {
  const stile = el && typeof getComputedStyle === "function" ? getComputedStyle(el) : null;
  const serie = Array.from({ length: SERIE_TEMA }, (_, i) => hsl(leggi2(stile, `chart-${i + 1}`, "0 0% 50%")));
  return {
    serie,
    testo: hsl(leggi2(stile, "muted-foreground", "0 0% 45%")),
    primoPiano: hsl(leggi2(stile, "foreground", "0 0% 10%")),
    griglia: hsl(leggi2(stile, "border", "0 0% 90%")),
    sfondoTooltip: hsl(leggi2(stile, "popover", "0 0% 100%")),
    testoTooltip: hsl(leggi2(stile, "popover-foreground", "0 0% 10%")),
    // Role colours of the dashboard kit (life-private#522): neutral ink for
    // every mark, alert only on what needs a look, primary for "oggi".
    neutro: hsl(leggi2(stile, "muted-foreground", "0 0% 45%"), 0.75),
    attenzione: hsl(leggi2(stile, "destructive", "0 70% 50%")),
    primario: hsl(leggi2(stile, "primary", "220 80% 55%")),
    // Commodity colours (owner 08/12/2026): gas orange, luce yellow, always.
    gas: hsl(leggi2(stile, "gas", "25 95% 53%")),
    luce: hsl(leggi2(stile, "luce", "45 97% 58%"))
  };
}
var coloreSerie = (colori, i, tono) => colori.serie[((tono ? tono - 1 : i) % SERIE_TEMA + SERIE_TEMA) % SERIE_TEMA];

// src/lib/periodi.js
var GIORNO = 864e5;
var GRANULARITA = {
  settimana: "settimana",
  week: "settimana",
  mese: "mese",
  month: "mese"
};
var RE_SETTIMANA = /^(\d{4})-W(\d{2})$/;
var RE_MESE = /^(\d{4})-(\d{2})$/;
var RE_ISO = /^(\d{4})-(\d{2})-(\d{2})/;
var mese = (stile) => new Intl.DateTimeFormat("it-IT", { month: stile, timeZone: "UTC" });
var MESE_BREVE = mese("short");
var MESE_LUNGO = mese("long");
var due = (n) => String(n).padStart(2, "0");
function toUtcDay(v) {
  if (v === null || v === void 0 || v === "") return null;
  if (typeof v === "string") {
    const m = RE_ISO.exec(v);
    if (m) return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  }
  const d = v instanceof Date ? v : new Date(v);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
  );
}
function granularita(g) {
  const n = GRANULARITA[g];
  if (!n) throw new Error(`granularit\xE0 sconosciuta: ${g}`);
  return n;
}
function periodOf(date, gran = "mese") {
  const d = toUtcDay(date);
  if (!d) return null;
  if (granularita(gran) === "mese")
    return `${d.getUTCFullYear()}-${due(d.getUTCMonth() + 1)}`;
  const giovedi = new Date(
    d.getTime() + (3 - (d.getUTCDay() + 6) % 7) * GIORNO
  );
  const anno = giovedi.getUTCFullYear();
  const settimana = Math.floor((giovedi - Date.UTC(anno, 0, 1)) / GIORNO / 7) + 1;
  return `${anno}-W${due(settimana)}`;
}
function periodSpan(key) {
  let m = RE_SETTIMANA.exec(key);
  if (m) {
    const gen4 = Date.UTC(+m[1], 0, 4);
    const lunedi1 = gen4 - (new Date(gen4).getUTCDay() + 6) % 7 * GIORNO;
    const start = new Date(lunedi1 + (+m[2] - 1) * 7 * GIORNO);
    return { start, end: new Date(start.getTime() + 7 * GIORNO) };
  }
  m = RE_MESE.exec(key);
  if (m)
    return {
      start: new Date(Date.UTC(+m[1], +m[2] - 1, 1)),
      end: new Date(Date.UTC(+m[1], +m[2], 1))
    };
  throw new Error(`periodo non valido: ${key}`);
}
function periodLabel(key, { breve = false } = {}) {
  const { start, end } = periodSpan(key);
  if (RE_MESE.test(key)) {
    const nome = (breve ? MESE_BREVE : MESE_LUNGO).format(start);
    return `${nome} ${start.getUTCFullYear()}`;
  }
  const fine = new Date(end.getTime() - GIORNO);
  const g1 = start.getUTCDate();
  const g2 = fine.getUTCDate();
  const m1 = MESE_BREVE.format(start);
  const m2 = MESE_BREVE.format(fine);
  const a1 = start.getUTCFullYear();
  const a2 = fine.getUTCFullYear();
  if (breve) return m1 === m2 ? `${g1}\u2013${g2} ${m2}` : `${g1} ${m1}\u2013${g2} ${m2}`;
  if (a1 !== a2) return `${g1} ${m1} ${a1} \u2013 ${g2} ${m2} ${a2}`;
  if (m1 !== m2) return `${g1} ${m1} \u2013 ${g2} ${m2} ${a2}`;
  return `${g1}\u2013${g2} ${m2} ${a2}`;
}
function isPartial(key, { from, to, now = /* @__PURE__ */ new Date() } = {}) {
  const { start, end } = periodSpan(key);
  const ultimo = end.getTime() - GIORNO;
  const dal = toUtcDay(from);
  const al = toUtcDay(to);
  const oggi = now === null ? null : toUtcDay(now);
  if (dal && dal.getTime() > start.getTime()) return true;
  if (al && al.getTime() < ultimo) return true;
  return Boolean(oggi && oggi.getTime() <= ultimo);
}

// src/grafici/configBarre.js
var num = (v) => Number.isFinite(Number(v)) ? Number(v) : 0;
var normalizzaPeriodi = (periodi) => periodi.map((p) => {
  const o = typeof p === "string" ? { key: p } : p;
  return {
    ...o,
    label: o.label ?? periodLabel(o.key, { breve: true }),
    titolo: o.titolo ?? periodLabel(o.key),
    parziale: Boolean(o.parziale)
  };
});
var valoreSerie = (s, p, i) => num(Array.isArray(s.valori) ? s.valori[i] : s.valori?.[p.key]);
var movimentoRidotto = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
function configGraficoBarre({
  periodi = [],
  serie = [],
  colori,
  impilate = true,
  formatValore = formatNumero,
  onPeriodoClick
}) {
  const ps = normalizzaPeriodi(periodi);
  return {
    type: "bar",
    data: {
      labels: ps.map((p) => p.parziale ? `${p.label} *` : p.label),
      datasets: serie.map((s, i) => {
        const colore = coloreSerie(colori, i, s.tono);
        return {
          label: s.label,
          data: ps.map((p, j) => valoreSerie(s, p, j)),
          backgroundColor: colore,
          hoverBackgroundColor: colore,
          borderRadius: 3,
          borderSkipped: impilate ? "start" : false,
          maxBarThickness: 48,
          stack: impilate ? "totale" : void 0
        };
      })
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: movimentoRidotto() ? false : { duration: 250 },
      interaction: { mode: "index", intersect: false },
      onClick: onPeriodoClick ? (_e, elementi) => {
        if (elementi?.length) onPeriodoClick(ps[elementi[0].index].key);
      } : void 0,
      scales: {
        x: {
          stacked: impilate,
          grid: { display: false },
          border: { color: colori.griglia },
          ticks: { color: colori.testo }
        },
        y: {
          stacked: impilate,
          beginAtZero: true,
          grid: { color: colori.griglia },
          border: { display: false },
          ticks: { color: colori.testo, callback: (v) => formatValore(v) }
        }
      },
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: colori.primoPiano,
            usePointStyle: true,
            pointStyle: "rectRounded",
            padding: 16
          },
          // Clicking an entry hides/shows its series (Chart.js default); the
          // pointer tells the user the legend is interactive.
          onHover: (e) => {
            if (e?.native?.target) e.native.target.style.cursor = "pointer";
          },
          onLeave: (e) => {
            if (e?.native?.target) e.native.target.style.cursor = "default";
          }
        },
        tooltip: {
          backgroundColor: colori.sfondoTooltip,
          titleColor: colori.testoTooltip,
          bodyColor: colori.testoTooltip,
          footerColor: colori.testoTooltip,
          borderColor: colori.griglia,
          borderWidth: 1,
          padding: 10,
          usePointStyle: true,
          callbacks: {
            title: (items) => {
              const p = ps[items[0]?.dataIndex];
              return p ? `${p.titolo}${p.parziale ? " (parziale)" : ""}` : "";
            },
            label: (item) => `${item.dataset.label}: ${formatValore(item.parsed.y)}`,
            footer: (items) => `Totale: ${formatValore(items.reduce((a, it) => a + num(it.parsed.y), 0))}`
          }
        }
      }
    }
  };
}

// src/grafici/GraficoBarre.jsx
import { jsx as jsx8, jsxs as jsxs6 } from "react/jsx-runtime";
Chart.register(
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Legend,
  Tooltip
);
function GraficoBarre({
  periodi = [],
  serie = [],
  impilate = true,
  altezza = 320,
  formatValore = formatNumero,
  onPeriodoClick,
  titolo: titolo2 = "Grafico a barre per periodo",
  empty = "Nessun dato nel periodo",
  segnala,
  className
}) {
  const tela = useRef3(null);
  const grafico = useRef3(null);
  const { theme } = useTheme();
  const vuoto2 = periodi.length === 0 || serie.length === 0;
  useEffect6(() => {
    if (vuoto2 || !tela.current) return void 0;
    const config = configGraficoBarre({
      periodi,
      serie,
      colori: coloriTema(),
      impilate,
      formatValore,
      onPeriodoClick
    });
    if (grafico.current) {
      grafico.current.data = config.data;
      grafico.current.options = config.options;
      grafico.current.update();
    } else {
      grafico.current = new Chart(tela.current, config);
    }
    return void 0;
  }, [vuoto2, periodi, serie, impilate, formatValore, onPeriodoClick, theme]);
  useEffect6(() => {
    if (!vuoto2) return void 0;
    grafico.current?.destroy();
    grafico.current = null;
    return void 0;
  }, [vuoto2]);
  useEffect6(
    () => () => {
      grafico.current?.destroy();
      grafico.current = null;
    },
    []
  );
  if (vuoto2)
    return /* @__PURE__ */ jsx8(Card, { className: cn("p-0", className), ...segnalaAttr(segnala), children: /* @__PURE__ */ jsx8(EmptyState, { icon: BarChart3, title: empty }) });
  const ps = normalizzaPeriodi(periodi);
  return /* @__PURE__ */ jsxs6(Card, { className: cn("p-4", className), ...segnalaAttr(segnala), children: [
    /* @__PURE__ */ jsx8("div", { style: { height: altezza }, className: "relative", children: /* @__PURE__ */ jsx8("canvas", { ref: tela, role: "img", "aria-label": titolo2 }) }),
    ps.some((p) => p.parziale) && /* @__PURE__ */ jsx8("p", { className: "mt-2 text-xs text-muted-foreground", children: "* periodo parziale: il filtro lo taglia o non \xE8 ancora chiuso" }),
    /* @__PURE__ */ jsx8("div", { className: "sr-only", children: /* @__PURE__ */ jsxs6("table", { children: [
      /* @__PURE__ */ jsx8("caption", { children: titolo2 }),
      /* @__PURE__ */ jsx8("thead", { children: /* @__PURE__ */ jsxs6("tr", { children: [
        /* @__PURE__ */ jsx8("th", { scope: "col", children: "Periodo" }),
        serie.map((s) => /* @__PURE__ */ jsx8("th", { scope: "col", children: s.label }, s.id ?? s.label))
      ] }) }),
      /* @__PURE__ */ jsx8("tbody", { children: ps.map((p, j) => /* @__PURE__ */ jsxs6("tr", { children: [
        /* @__PURE__ */ jsxs6("th", { scope: "row", children: [
          p.titolo,
          p.parziale ? " (parziale)" : ""
        ] }),
        serie.map((s) => /* @__PURE__ */ jsx8("td", { children: formatValore(
          Number(
            Array.isArray(s.valori) ? s.valori[j] : s.valori?.[p.key]
          ) || 0
        ) }, s.id ?? s.label))
      ] }, p.key)) })
    ] }) })
  ] });
}

// src/grafici/Sparkline.jsx
import { jsx as jsx9, jsxs as jsxs7 } from "react/jsx-runtime";
function Sparkline({
  valori = [],
  larghezza = 80,
  altezza = 28,
  titolo: titolo2,
  adatta = false,
  className
}) {
  const punti = valori.filter((v) => Number.isFinite(v));
  const box = { width: adatta ? "100%" : larghezza, height: altezza };
  if (punti.length < 2)
    return /* @__PURE__ */ jsx9("span", { "aria-hidden": true, className: cn("inline-block", className), style: box });
  const min = Math.min(...punti);
  const max = Math.max(...punti);
  const campo = max - min || 1;
  const pad = 2;
  const xy = punti.map((v, i) => [
    pad + i * (larghezza - 2 * pad) / (punti.length - 1),
    // A flat series sits in the middle instead of on the floor.
    max === min ? altezza / 2 : altezza - pad - (v - min) * (altezza - 2 * pad) / campo
  ]);
  const linea = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const [ux, uy] = xy.at(-1);
  const area = `${linea} L${ux.toFixed(1)},${altezza} L${xy[0][0].toFixed(1)},${altezza} Z`;
  return /* @__PURE__ */ jsxs7(
    "svg",
    {
      viewBox: `0 0 ${larghezza} ${altezza}`,
      ...box,
      preserveAspectRatio: adatta ? "none" : void 0,
      role: titolo2 ? "img" : void 0,
      "aria-label": titolo2,
      "aria-hidden": titolo2 ? void 0 : true,
      className: cn("shrink-0 overflow-visible text-primary", className),
      children: [
        /* @__PURE__ */ jsx9("path", { d: area, fill: "currentColor", opacity: "0.12" }),
        /* @__PURE__ */ jsx9(
          "path",
          {
            d: linea,
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "1.5",
            strokeLinejoin: "round",
            strokeLinecap: "round",
            vectorEffect: "non-scaling-stroke"
          }
        ),
        !adatta && /* @__PURE__ */ jsx9("circle", { cx: ux, cy: uy, r: "2", fill: "currentColor" })
      ]
    }
  );
}

// src/grafici/GraficoPeriodo.jsx
import { useEffect as useEffect8, useRef as useRef5, useState as useState8 } from "react";
import {
  BarController as BarController2,
  BarElement as BarElement2,
  CategoryScale as CategoryScale2,
  Chart as Chart2,
  LinearScale as LinearScale2,
  Tooltip as Tooltip2
} from "chart.js";

// src/molecules/TabellaGrafico.jsx
import { useId as useId3, useState as useState6 } from "react";
import { jsx as jsx10, jsxs as jsxs8 } from "react/jsx-runtime";
function TabellaGrafico({
  titolo: titolo2,
  intestazioneRiga,
  colonne: colonne2 = [],
  righe = [],
  etichette = { mostra: "Mostra la tabella", nascondi: "Nascondi la tabella" },
  className
}) {
  const [aperta, setAperta] = useState6(false);
  const id = useId3();
  return /* @__PURE__ */ jsxs8("div", { className: cn("mt-2 text-xs", className), children: [
    /* @__PURE__ */ jsx10(
      "button",
      {
        type: "button",
        "aria-expanded": aperta,
        "aria-controls": id,
        onClick: () => setAperta((v) => !v),
        className: "rounded-sm text-muted-foreground underline-offset-2 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        children: aperta ? etichette.nascondi : etichette.mostra
      }
    ),
    aperta && /* @__PURE__ */ jsx10("div", { id, className: "mt-2 max-w-full overflow-x-auto", children: /* @__PURE__ */ jsx10(
      TabellaDati,
      {
        titolo: titolo2,
        intestazioneRiga,
        colonne: colonne2,
        righe
      }
    ) })
  ] });
}
function TabellaDati({ titolo: titolo2, intestazioneRiga, colonne: colonne2 = [], righe = [] }) {
  return /* @__PURE__ */ jsxs8("table", { className: "w-full border-collapse text-sm tabular-nums", children: [
    /* @__PURE__ */ jsx10("caption", { className: "sr-only", children: titolo2 }),
    /* @__PURE__ */ jsx10("thead", { children: /* @__PURE__ */ jsxs8("tr", { className: "border-b text-muted-foreground", children: [
      /* @__PURE__ */ jsx10("th", { scope: "col", className: "py-1 pr-3 text-left font-medium", children: intestazioneRiga }),
      colonne2.map((c) => /* @__PURE__ */ jsx10("th", { scope: "col", className: "px-2 py-1 text-right font-medium", children: c }, c))
    ] }) }),
    /* @__PURE__ */ jsx10("tbody", { children: righe.map((r2) => /* @__PURE__ */ jsxs8("tr", { className: "border-b last:border-0", children: [
      /* @__PURE__ */ jsx10("th", { scope: "row", className: "py-1 pr-3 text-left font-normal", children: r2.label }),
      r2.celle.map((c, i) => /* @__PURE__ */ jsx10(
        "td",
        {
          className: cn(
            "px-2 py-1 text-right",
            r2.attenzione && cn("font-semibold", TESTO.danger)
          ),
          children: c
        },
        i
      ))
    ] }, r2.label)) })
  ] });
}

// src/molecules/SuggerimentoDato.jsx
import { useCallback as useCallback5, useEffect as useEffect7, useLayoutEffect as useLayoutEffect2, useRef as useRef4, useState as useState7 } from "react";
import { createPortal as createPortal2 } from "react-dom";
import { jsx as jsx11, jsxs as jsxs9 } from "react/jsx-runtime";
function SuggerimentoDato({ righe, x, y }) {
  const box = useRef4(null);
  const [pos, setPos] = useState7({ left: x, top: y, visibile: false });
  useLayoutEffect2(() => {
    const el = box.current;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const larga = typeof window !== "undefined" ? window.innerWidth : 1024;
    setPos({
      left: Math.min(larga - w - 8, Math.max(8, x - w / 2)),
      top: y - h - 12 < 8 ? y + 16 : y - h - 12,
      visibile: true
    });
  }, [righe, x, y]);
  if (!righe?.length || typeof document === "undefined") return null;
  return createPortal2(
    /* @__PURE__ */ jsx11(
      "div",
      {
        ref: box,
        role: "tooltip",
        "data-suggerimento": "",
        style: { left: pos.left, top: pos.top, visibility: pos.visibile ? "visible" : "hidden" },
        className: "pointer-events-none fixed z-50 max-w-[min(280px,calc(100vw-16px))] rounded-lg border bg-popover p-2.5 text-xs text-popover-foreground shadow-lg",
        children: righe.map(
          (r2, i) => Array.isArray(r2) ? /* @__PURE__ */ jsxs9("div", { className: "flex justify-between gap-4", children: [
            /* @__PURE__ */ jsx11("span", { className: "min-w-0 text-muted-foreground", children: r2[0] }),
            /* @__PURE__ */ jsx11("span", { className: "shrink-0 whitespace-nowrap font-medium tabular-nums", children: r2[1] })
          ] }, i) : /* @__PURE__ */ jsx11("div", { className: cn(i ? "mt-1.5 font-medium" : "mb-1 font-semibold"), children: r2 }, i)
        )
      }
    ),
    document.body
  );
}
var testoRighe = (righe = []) => righe.map((r2) => Array.isArray(r2) ? `${r2[0]} ${r2[1]}` : r2).join(", ");
var chiudiAperto = null;
function useSuggerimentoDato() {
  const [stato, setStato] = useState7(null);
  const nascondi = useCallback5(() => setStato(null), []);
  const mostra = useCallback5(
    (righe, x, y) => {
      if (chiudiAperto && chiudiAperto !== nascondi) chiudiAperto();
      chiudiAperto = nascondi;
      setStato({ righe, x, y });
    },
    [nascondi]
  );
  const aperto = stato !== null;
  useEffect7(() => {
    if (!aperto) return void 0;
    const fuori = (e) => {
      if (!e.target?.closest?.("[data-segno]")) nascondi();
    };
    const esc = (e) => e.key === "Escape" && nascondi();
    document.addEventListener("pointerdown", fuori);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", fuori);
      document.removeEventListener("keydown", esc);
    };
  }, [aperto, nascondi]);
  const segna = (righe) => ({
    "data-segno": "",
    role: "img",
    tabIndex: 0,
    "aria-label": testoRighe(righe),
    onPointerMove: (e) => mostra(righe, e.clientX, e.clientY),
    onPointerDown: (e) => mostra(righe, e.clientX, e.clientY),
    onPointerLeave: (e) => e.pointerType === "mouse" && nascondi(),
    onFocus: (e) => {
      const r2 = e.currentTarget.getBoundingClientRect();
      mostra(righe, r2.left + r2.width / 2, r2.top);
    },
    onBlur: nascondi
  });
  const suggerimento = stato ? /* @__PURE__ */ jsx11(SuggerimentoDato, { ...stato }) : null;
  return { segna, suggerimento, mostra, nascondi };
}

// src/grafici/configPeriodo.js
var movimentoRidotto2 = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var sopra = (p, riferimento) => !p.stima && riferimento != null && riferimento.allarme !== false && p.valore > riferimento.valore;
var riempimento = (p, riferimento, colori, tono) => p.attenzione ? colori.attenzione : p.stima ? "transparent" : sopra(p, riferimento) ? colori.attenzione : tono && colori[tono] || colori.neutro;
var descriviPeriodo = (p, { riferimento, format, parole }) => [
  p.label,
  `${format(p.valore)} ${p.stima ? parole.stima : parole.reale}`,
  riferimento ? `${riferimento.label} ${format(riferimento.valore)}` : null
].filter(Boolean).join(" \xB7 ");
var segnato = (v, format) => {
  const s = format(v);
  return v > 0 && !String(s).startsWith("+") ? `+${s}` : s;
};
var righePeriodo = (p, i, { riferimento, format, parole, dettaglio }) => [
  p.stima ? `${p.label} (${parole.stima})` : p.label,
  [parole.valore ?? "Valore", format(p.valore)],
  ...dettaglio ? dettaglio(p, i) : [],
  ...riferimento ? [
    [riferimento.label, format(riferimento.valore)],
    [
      parole.scarto ?? "Rispetto al riferimento",
      segnato(p.valore - riferimento.valore, format)
    ]
  ] : []
];
var testo = (ctx, s, x, y, colore, allinea = "left", peso = "normal") => {
  ctx.save();
  ctx.font = `${peso} 11px system-ui, sans-serif`;
  ctx.fillStyle = colore;
  ctx.textAlign = allinea;
  ctx.fillText(s, x, y);
  ctx.restore();
};
var pluginAnnotazioni = (o) => ({
  id: "annotazioniPeriodo",
  afterDatasetsDraw(chart) {
    const { ctx, chartArea: a, scales } = chart;
    const barre = chart.getDatasetMeta(0).data;
    const { periodi, riferimento, oggi, anomalia, colori, format } = o;
    ctx.save();
    ctx.setLineDash([3, 2]);
    ctx.strokeStyle = colori.testo;
    ctx.lineWidth = 1;
    periodi.forEach((p, i2) => {
      const b = barre[i2];
      if (!p.stima || !b) return;
      ctx.strokeRect(b.x - b.width / 2, b.y, b.width, b.base - b.y);
    });
    if (riferimento) {
      const y = scales.y.getPixelForValue(riferimento.valore);
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = colori.primoPiano;
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.moveTo(a.left, y);
      ctx.lineTo(a.right, y);
      ctx.stroke();
      ctx.globalAlpha = 1;
      testo(ctx, `${riferimento.label} ${format(riferimento.valore)}`, a.left + 4, y - 5, colori.primoPiano);
    }
    const i = oggi ? periodi.findIndex((p) => p.label === oggi.dopo) : -1;
    if (i >= 0 && barre[i]) {
      const x = barre[i + 1] ? (barre[i].x + barre[i + 1].x) / 2 : a.right;
      ctx.setLineDash([]);
      ctx.strokeStyle = colori.primario;
      ctx.beginPath();
      ctx.moveTo(x, a.top - 4);
      ctx.lineTo(x, a.bottom);
      ctx.stroke();
      testo(ctx, oggi.label, x - 4, a.top - 8, colori.primario, "right", "600");
    }
    const j = anomalia ? periodi.findIndex((p) => p.label === anomalia.da) : -1;
    if (j >= 0 && barre[j]) {
      const b = barre[j];
      const bordo = b.x - b.width / 2 - 4;
      ctx.font = "11px system-ui, sans-serif";
      const largo = ctx.measureText(anomalia.testo).width;
      const entra = largo <= bordo - a.left;
      let y = b.y - 6;
      if (riferimento) {
        const yr = scales.y.getPixelForValue(riferimento.valore) - 5;
        const fineEtichetta = a.left + 4 + ctx.measureText(`${riferimento.label} ${format(riferimento.valore)}`).width;
        const sinistra = entra ? bordo - largo : a.left + 4;
        if (Math.abs(y - yr) < 14 && sinistra < fineEtichetta + 6) y = yr - 14;
      }
      if (entra) testo(ctx, anomalia.testo, bordo, Math.max(y, a.top + 10), colori.attenzione, "right");
      else testo(ctx, anomalia.testo, a.left + 4, a.top + 10, colori.attenzione);
    }
    ctx.restore();
  }
});
function configGraficoPeriodo({
  periodi,
  riferimento,
  oggi,
  anomalia,
  colori,
  format = formatNumero,
  formatAsse = format,
  parole = { reale: "reale", stima: "stima" },
  tono,
  animazione = !movimentoRidotto2(),
  suTooltip
}) {
  const valori = [...periodi.map((p) => p.valore), riferimento?.valore ?? 0];
  const max = Math.max(0, ...valori);
  const min = Math.min(0, ...valori);
  return {
    type: "bar",
    data: {
      labels: periodi.map((p) => p.label),
      datasets: [
        {
          data: periodi.map((p) => p.valore),
          backgroundColor: periodi.map((p) => riempimento(p, riferimento, colori, tono)),
          borderWidth: 0,
          // Rounded only at the free end, upward or downward (negative values).
          borderRadius: 4,
          borderSkipped: "start",
          categoryPercentage: 0.8,
          barPercentage: 0.8
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: animazione ? { duration: 400 } : false,
      layout: { padding: { top: 22, right: 4 } },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: colori.testo, autoSkip: true, maxRotation: 0 }
        },
        y: {
          beginAtZero: true,
          suggestedMax: Math.ceil(max * 1.1),
          suggestedMin: min < 0 ? Math.floor(min * 1.1) : void 0,
          // With negatives the zero line is the axis: drawn in ink.
          grid: { color: (c) => min < 0 && c.tick?.value === 0 ? colori.testo : colori.griglia },
          border: { display: false },
          ticks: { color: colori.testo, maxTicksLimit: 4, callback: (v) => formatAsse(v) }
        }
      },
      plugins: {
        legend: { display: false },
        // suTooltip: the kit's shared tooltip draws it (null = hide).
        tooltip: suTooltip ? {
          enabled: false,
          external: ({ chart, tooltip }) => {
            const i = tooltip.dataPoints?.[0]?.dataIndex;
            if (!tooltip.opacity || i === void 0) return suTooltip(null);
            const r2 = chart.canvas.getBoundingClientRect();
            return suTooltip({ indice: i, x: r2.left + tooltip.caretX, y: r2.top + tooltip.caretY });
          }
        } : {
          displayColors: false,
          backgroundColor: colori.sfondoTooltip,
          titleColor: colori.testoTooltip,
          bodyColor: colori.testoTooltip,
          borderColor: colori.griglia,
          borderWidth: 1,
          callbacks: {
            title: () => "",
            label: (c) => descriviPeriodo(periodi[c.dataIndex], { riferimento, format, parole })
          }
        }
      }
    },
    plugins: [pluginAnnotazioni({ periodi, riferimento, oggi, anomalia, colori, format })]
  };
}

// src/grafici/GraficoPeriodo.jsx
import { jsx as jsx12, jsxs as jsxs10 } from "react/jsx-runtime";
Chart2.register(BarController2, BarElement2, CategoryScale2, LinearScale2, Tooltip2);
var PAROLE = { reale: "reale", stima: "stima" };
function GraficoPeriodo({
  periodi = [],
  riferimento,
  oggi,
  anomalia,
  titolo: titolo2,
  format = formatNumero,
  formatAsse,
  parole = PAROLE,
  dettaglio,
  tono,
  altezza = 220,
  conTabella = true,
  className
}) {
  const tela = useRef5(null);
  const grafico = useRef5(null);
  const [attivo, setAttivo] = useState8(-1);
  const { theme } = useTheme();
  const { mostra: apri, nascondi, suggerimento } = useSuggerimentoDato();
  const dati = useRef5();
  dati.current = { periodi, riferimento, format, parole, dettaglio };
  const suTooltip = useRef5((t) => {
    if (!t) return nascondi();
    const d = dati.current;
    const p = d.periodi[t.indice];
    if (p) apri(righePeriodo(p, t.indice, d), t.x, t.y);
  }).current;
  useEffect8(() => {
    if (!tela.current || !periodi.length) return void 0;
    grafico.current = new Chart2(
      tela.current,
      configGraficoPeriodo({
        periodi,
        riferimento,
        oggi,
        anomalia,
        colori: coloriTema(),
        format,
        formatAsse,
        parole,
        tono,
        suTooltip
      })
    );
    return () => {
      grafico.current?.destroy();
      grafico.current = null;
    };
  }, [periodi, riferimento, oggi, anomalia, format, formatAsse, parole, tono, theme]);
  const mostra = (i) => {
    const g = grafico.current;
    setAttivo(i);
    if (!g) return;
    const el = i >= 0 ? [{ datasetIndex: 0, index: i }] : [];
    g.setActiveElements(el);
    const b = g.getDatasetMeta(0).data[i];
    g.tooltip?.setActiveElements(el, b ? { x: b.x, y: b.y } : { x: 0, y: 0 });
    g.update("none");
  };
  const tasto = (e) => {
    const n = periodi.length;
    const passi = { ArrowRight: 1, ArrowLeft: -1 };
    if (e.key in passi) {
      e.preventDefault();
      mostra(attivo < 0 ? passi[e.key] > 0 ? 0 : n - 1 : (attivo + passi[e.key] + n) % n);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      mostra(e.key === "Home" ? 0 : n - 1);
    } else if (e.key === "Escape") mostra(-1);
  };
  const sintesi = periodi[attivo] ? descriviPeriodo(periodi[attivo], { riferimento, format, parole }) : "";
  return /* @__PURE__ */ jsxs10("figure", { className: cn("m-0 w-full min-w-0", className), children: [
    /* @__PURE__ */ jsx12("div", { style: { height: altezza }, className: "relative", children: /* @__PURE__ */ jsx12(
      "canvas",
      {
        ref: tela,
        role: "img",
        "aria-label": titolo2,
        tabIndex: 0,
        "data-segno": "",
        onKeyDown: tasto,
        onBlur: () => mostra(-1),
        className: "rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      }
    ) }),
    suggerimento,
    /* @__PURE__ */ jsx12("figcaption", { className: "sr-only", children: titolo2 }),
    /* @__PURE__ */ jsx12("p", { className: "sr-only", "aria-live": "polite", children: sintesi }),
    conTabella && /* @__PURE__ */ jsx12(
      TabellaGrafico,
      {
        titolo: titolo2,
        intestazioneRiga: "Periodo",
        colonne: [parole.reale, ...riferimento ? [riferimento.label] : []],
        righe: periodi.map((p) => ({
          label: p.stima ? `${p.label} (${parole.stima})` : p.label,
          attenzione: p.attenzione || sopra(p, riferimento),
          celle: [format(p.valore), ...riferimento ? [format(riferimento.valore)] : []]
        }))
      }
    )
  ] });
}

// src/grafici/SaldoPerPeriodo.jsx
import { useMemo } from "react";

// src/organisms/VisteGrafico.jsx
import { useEffect as useEffect9, useState as useState9 } from "react";

// src/molecules/SegmentedControl.jsx
import { useRef as useRef6 } from "react";
import { jsx as jsx13, jsxs as jsxs11 } from "react/jsx-runtime";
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
  const refs = useRef6([]);
  const vai = (i) => {
    const n = (i + options.length) % options.length;
    onChange?.(options[n].value);
    refs.current[n]?.focus();
  };
  return /* @__PURE__ */ jsx13(
    "div",
    {
      role: "radiogroup",
      "aria-label": ariaLabel,
      className: cn("inline-flex rounded-lg bg-muted p-1", className),
      children: options.map((o, i) => {
        const attivo = o.value === value;
        const Icon = o.icon;
        return /* @__PURE__ */ jsxs11(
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
              Icon && /* @__PURE__ */ jsx13(Icon, { className: "h-3.5 w-3.5", "aria-hidden": true }),
              o.label
            ]
          },
          o.value
        );
      })
    }
  );
}

// src/organisms/VisteGrafico.jsx
import { jsx as jsx14, jsxs as jsxs12 } from "react/jsx-runtime";
var leggiHash = (chiave) => typeof window === "undefined" ? null : new URLSearchParams(window.location.hash.slice(1)).get(chiave);
function scriviHash(chiave, valore2) {
  const p = new URLSearchParams(window.location.hash.slice(1));
  p.set(chiave, valore2);
  window.history.replaceState(null, "", `#${p.toString()}`);
}
function VisteGrafico({
  titolo: titolo2,
  descrizione,
  viste = [],
  vista,
  onVistaChange,
  chiaveHash,
  predefinita,
  sotto,
  riassunto,
  collapseId,
  segnala,
  className
}) {
  const valida2 = (v) => v && viste.some((x) => x.value === v) ? v : void 0;
  const [propria, setPropria] = useState9(
    () => valida2(chiaveHash ? leggiHash(chiaveHash) : null) ?? valida2(predefinita) ?? viste[0]?.value
  );
  const corrente = valida2(vista) ?? propria;
  useEffect9(() => {
    if (!chiaveHash) return void 0;
    const sync = () => {
      const h = leggiHash(chiaveHash);
      if (h && viste.some((x) => x.value === h)) setPropria(h);
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [chiaveHash, viste]);
  const cambia = (v) => {
    setPropria(v);
    if (chiaveHash) scriviHash(chiaveHash, v);
    onVistaChange?.(v);
  };
  const scelta = viste.find((v) => v.value === corrente);
  return /* @__PURE__ */ jsxs12(Card, { collapseId, className, ...segnalaAttr(segnala), children: [
    /* @__PURE__ */ jsx14(
      CardHeader,
      {
        title: titolo2,
        description: descrizione,
        riassunto,
        className: "flex-wrap [&>div:first-child]:basis-40",
        actions: viste.length > 1 && /* @__PURE__ */ jsx14(
          SegmentedControl,
          {
            "aria-label": `Vista: ${titolo2}`,
            options: viste.map(({ value, label }) => ({ value, label })),
            value: corrente,
            onChange: cambia,
            className: "max-w-full flex-wrap"
          }
        )
      }
    ),
    /* @__PURE__ */ jsxs12(CardContent, { className: cn("space-y-3 pt-3"), children: [
      /* @__PURE__ */ jsx14("div", { "data-vista": corrente, className: "min-w-0", children: scelta?.render() }),
      sotto
    ] })
  ] });
}

// src/grafici/SaldoPerPeriodo.jsx
import { jsx as jsx15 } from "react/jsx-runtime";
var conSegno = (v) => `${v > 0 ? "+" : ""}${formatNumero(v)}`;
function saldoPeriodi(periodi, mediaSu = 12) {
  const conSaldo = periodi.map((p) => ({ ...p, valore: p.entrate - p.uscite }));
  const chiusi = conSaldo.filter((p) => !p.stima).slice(-mediaSu);
  const media = chiusi.length ? Math.round(chiusi.reduce((s, p) => s + p.valore, 0) / chiusi.length) : null;
  return {
    periodi: conSaldo,
    riferimento: media == null ? void 0 : { valore: media, label: `media ${chiusi.length} mesi`, allarme: false }
  };
}
var PAROLE2 = { reale: "saldo", stima: "stima", valore: "Saldo", scarto: "Rispetto alla media" };
function SaldoPerPeriodo({
  titolo: titolo2 = "Saldo per mese",
  descrizione,
  viste = [],
  mediaSu = 12,
  oggi,
  format = conSegno,
  altezza,
  ...resto
}) {
  const calcolate = useMemo(
    () => viste.map((v) => ({ ...v, ...saldoPeriodi(v.periodi ?? [], mediaSu) })),
    [viste, mediaSu]
  );
  return /* @__PURE__ */ jsx15(
    VisteGrafico,
    {
      titolo: titolo2,
      descrizione,
      ...resto,
      viste: calcolate.map((v) => ({
        value: v.value,
        label: v.label,
        render: () => /* @__PURE__ */ jsx15(
          GraficoPeriodo,
          {
            periodi: v.periodi,
            riferimento: v.riferimento,
            oggi,
            anomalia: v.anomalia,
            tono: v.tono,
            format,
            parole: PAROLE2,
            altezza,
            dettaglio: (p) => [
              ["Entrate", formatNumero(p.entrate)],
              ["Uscite", formatNumero(p.uscite)]
            ],
            titolo: `${titolo2}: ${v.label}`
          }
        )
      }))
    }
  );
}

// src/molecules/Tooltip.jsx
import {
  Children as Children2,
  cloneElement as cloneElement2,
  useCallback as useCallback6,
  useEffect as useEffect10,
  useId as useId4,
  useRef as useRef7,
  useState as useState10
} from "react";
import { jsx as jsx16, jsxs as jsxs13 } from "react/jsx-runtime";
var DELAY_MS = 150;
var SIDE = {
  top: "bottom-full left-1/2 mb-2 -translate-x-1/2",
  bottom: "top-full left-1/2 mt-2 -translate-x-1/2",
  left: "right-full top-1/2 mr-2 -translate-y-1/2",
  right: "left-full top-1/2 ml-2 -translate-y-1/2"
};
function Tooltip3({
  content,
  side = "top",
  wide = false,
  children
}) {
  const id = useId4();
  const [open, setOpen] = useState10(false);
  const timer = useRef7(null);
  const child = Children2.only(children);
  const show = useCallback6(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), DELAY_MS);
  }, []);
  const hide = useCallback6(() => {
    clearTimeout(timer.current);
    setOpen(false);
  }, []);
  useEffect10(() => () => clearTimeout(timer.current), []);
  const chain = (name, fn) => (e) => {
    child.props[name]?.(e);
    fn(e);
  };
  const proprio = child.props["aria-describedby"];
  const trigger = cloneElement2(child, {
    "aria-describedby": open ? [proprio, id].filter(Boolean).join(" ") : proprio,
    onMouseEnter: chain("onMouseEnter", show),
    onMouseLeave: chain("onMouseLeave", hide),
    onFocus: chain("onFocus", show),
    onBlur: chain("onBlur", hide),
    onKeyDown: chain("onKeyDown", (e) => {
      if (e.key !== "Escape" || !open) return;
      e.preventDefault();
      hide();
    })
  });
  return /* @__PURE__ */ jsxs13("span", { className: "relative inline-flex", children: [
    trigger,
    open && content != null && /* @__PURE__ */ jsx16(
      "span",
      {
        id,
        role: "tooltip",
        className: cn(
          "pointer-events-none absolute z-50 rounded-md bg-foreground px-2 py-1 text-xs text-background shadow-md",
          wide ? "w-max max-w-xs whitespace-normal text-left" : "whitespace-nowrap",
          SIDE[side] || SIDE.top
        ),
        children: content
      }
    )
  ] });
}

// src/grafici/RighePerVoce.jsx
import { jsx as jsx17, jsxs as jsxs14 } from "react/jsx-runtime";
var W = 240;
function RighePerVoce({
  voci: voci2 = [],
  periodi = [],
  oggiIndice,
  titolo: titolo2,
  format = formatNumero,
  altezzaRiga = 40,
  className
}) {
  const n = periodi.length;
  const x = (i) => (i + 0.5) / Math.max(n, 1) * W;
  const h = altezzaRiga;
  return /* @__PURE__ */ jsxs14("figure", { className: cn("m-0 w-full min-w-0", className), children: [
    /* @__PURE__ */ jsx17("figcaption", { className: "sr-only", children: titolo2 }),
    /* @__PURE__ */ jsxs14("div", { className: "grid grid-cols-[minmax(0,max-content)_minmax(0,1fr)_auto] items-end gap-x-3 gap-y-1 text-xs", children: [
      voci2.map((v) => {
        const vs = v.valori;
        const mn = Math.min(...vs);
        const mx = Math.max(...vs);
        const y = (val) => h - 3 - (val - mn) / (mx - mn || 1) * (h - 8);
        const d = vs.map((val, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(val).toFixed(1)}`).join(" ");
        const ultimo = vs[vs.length - 1];
        const accento = v.attenzione ? cn("font-semibold", TESTO.danger) : "text-muted-foreground";
        return /* @__PURE__ */ jsxs14("div", { className: "contents", "data-attenzione": v.attenzione ? "" : void 0, children: [
          /* @__PURE__ */ jsx17("span", { className: cn("max-w-[9rem] truncate pb-1 text-right", accento), title: v.label, children: v.label }),
          /* @__PURE__ */ jsx17(
            Tooltip3,
            {
              content: `${v.label} \xB7 ${periodi[vs.length - 1]} ${format(ultimo)} \xB7 da ${format(mn)} a ${format(mx)}`,
              children: /* @__PURE__ */ jsxs14(
                "svg",
                {
                  role: "img",
                  "aria-label": `${v.label}: ${vs.map((val, i) => `${periodi[i]} ${format(val)}`).join(", ")}`,
                  tabIndex: 0,
                  viewBox: `0 0 ${W} ${h}`,
                  preserveAspectRatio: "none",
                  className: "block w-full rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  style: { height: h },
                  children: [
                    /* @__PURE__ */ jsx17(
                      "line",
                      {
                        x1: "0",
                        x2: W,
                        y1: h - 1,
                        y2: h - 1,
                        stroke: "currentColor",
                        className: "text-border",
                        vectorEffect: "non-scaling-stroke"
                      }
                    ),
                    oggiIndice !== void 0 && oggiIndice < n - 1 && /* @__PURE__ */ jsx17(
                      "line",
                      {
                        x1: x(oggiIndice),
                        x2: W,
                        y1: h - 1,
                        y2: h - 1,
                        stroke: "currentColor",
                        strokeDasharray: "2 3",
                        className: "text-muted-foreground",
                        vectorEffect: "non-scaling-stroke"
                      }
                    ),
                    /* @__PURE__ */ jsx17(
                      "path",
                      {
                        d,
                        fill: "none",
                        stroke: "currentColor",
                        strokeWidth: v.attenzione ? 2.2 : 1.5,
                        strokeLinecap: "round",
                        strokeLinejoin: "round",
                        vectorEffect: "non-scaling-stroke",
                        className: v.attenzione ? "text-destructive" : "text-muted-foreground"
                      }
                    )
                  ]
                }
              )
            }
          ),
          /* @__PURE__ */ jsx17("span", { className: cn("pb-1 text-right tabular-nums", accento), children: format(ultimo) })
        ] }, v.label);
      }),
      /* @__PURE__ */ jsx17("span", { "aria-hidden": "true" }),
      /* @__PURE__ */ jsx17(
        "div",
        {
          "aria-hidden": "true",
          className: "grid text-center text-[11px] text-muted-foreground",
          style: { gridTemplateColumns: `repeat(${Math.max(n, 1)}, minmax(0, 1fr))` },
          children: periodi.map((p, i) => (
            // One label in two (one in four on phones): a column is narrower than "gen".
            /* @__PURE__ */ jsx17(
              "span",
              {
                className: cn("whitespace-nowrap", i % 2 ? "invisible" : i % 4 && "max-sm:invisible"),
                children: p
              },
              p
            )
          ))
        }
      ),
      /* @__PURE__ */ jsx17("span", { "aria-hidden": "true" })
    ] }),
    /* @__PURE__ */ jsx17(
      TabellaGrafico,
      {
        titolo: titolo2,
        intestazioneRiga: "Voce",
        colonne: periodi,
        righe: voci2.map((v) => ({
          label: v.label,
          attenzione: v.attenzione,
          celle: periodi.map((_, i) => i < v.valori.length ? format(v.valori[i]) : "\u2014")
        }))
      }
    )
  ] });
}

// src/grafici/Imbuto.jsx
import { jsx as jsx18, jsxs as jsxs15 } from "react/jsx-runtime";
var pct = (v) => formatNumero(v, { style: "percent", maximumFractionDigits: 1 });
function Imbuto({
  passi = [],
  titolo: titolo2,
  format = formatNumero,
  etichette = { calo: "calo", totale: "Conversione complessiva" },
  className
}) {
  const primo = passi[0]?.valore ?? 0;
  const ultimo = passi[passi.length - 1]?.valore ?? 0;
  return /* @__PURE__ */ jsxs15("figure", { className: cn("m-0 flex w-full min-w-0 flex-col gap-1 text-sm", className), children: [
    /* @__PURE__ */ jsx18("figcaption", { className: "sr-only", children: titolo2 }),
    /* @__PURE__ */ jsx18("ol", { className: "m-0 flex list-none flex-col gap-1 p-0", children: passi.map((s, i) => {
      const prima = i > 0 ? passi[i - 1].valore : s.valore;
      const quota = primo > 0 ? s.valore / primo : 0;
      const forte = s.attenzione ? cn("font-semibold", TESTO.danger) : "text-muted-foreground";
      return /* @__PURE__ */ jsxs15("li", { className: "flex flex-col gap-1", "data-attenzione": s.attenzione ? "" : void 0, children: [
        i > 0 && /* @__PURE__ */ jsxs15("div", { "data-calo": "", className: cn("flex items-center gap-2 py-0.5 pl-3 text-xs tabular-nums", forte), children: [
          /* @__PURE__ */ jsx18("span", { "aria-hidden": "true", className: "h-3 w-px bg-border" }),
          etichette.calo,
          " \u2212",
          format(prima - s.valore),
          " (",
          pct(prima > 0 ? (prima - s.valore) / prima : 0),
          ")"
        ] }),
        /* @__PURE__ */ jsxs15("div", { className: "flex items-baseline justify-between gap-3", children: [
          /* @__PURE__ */ jsx18("span", { className: cn("truncate", s.attenzione && "font-semibold"), children: s.label }),
          /* @__PURE__ */ jsxs15("span", { className: "flex shrink-0 items-baseline gap-2 tabular-nums", children: [
            /* @__PURE__ */ jsx18("span", { className: "font-semibold", children: format(s.valore) }),
            /* @__PURE__ */ jsx18("span", { className: "w-12 text-right text-xs text-muted-foreground", children: pct(quota) })
          ] })
        ] }),
        /* @__PURE__ */ jsx18("div", { className: "h-5 w-full overflow-hidden rounded-sm bg-muted", children: /* @__PURE__ */ jsx18(
          "div",
          {
            className: cn("h-full rounded-sm", s.attenzione ? "bg-destructive" : "bg-muted-foreground/75"),
            style: { width: `${quota * 100}%` }
          }
        ) })
      ] }, s.label);
    }) }),
    passi.length > 1 && /* @__PURE__ */ jsxs15("div", { className: "mt-1 flex items-center justify-between border-t pt-2 text-xs", children: [
      /* @__PURE__ */ jsx18("span", { className: "text-muted-foreground", children: etichette.totale }),
      /* @__PURE__ */ jsx18("span", { className: "font-semibold tabular-nums", children: pct(primo > 0 ? ultimo / primo : 0) })
    ] })
  ] });
}

// src/grafici/MiniCiambella.jsx
import { jsx as jsx19, jsxs as jsxs16 } from "react/jsx-runtime";
var R = 18;
var C = 2 * Math.PI * R;
function MiniCiambella({ quota, titolo: titolo2, attenzione, className }) {
  const v = Math.min(1, Math.max(0, Number.isFinite(quota) ? quota : 0));
  return /* @__PURE__ */ jsxs16(
    "svg",
    {
      role: "img",
      "aria-label": titolo2,
      viewBox: "0 0 48 48",
      className: cn(
        "h-12 w-12 shrink-0",
        attenzione ? "text-destructive" : "text-primary",
        className
      ),
      children: [
        /* @__PURE__ */ jsx19("circle", { cx: "24", cy: "24", r: R, fill: "none", strokeWidth: "7", className: "stroke-muted" }),
        /* @__PURE__ */ jsx19(
          "circle",
          {
            cx: "24",
            cy: "24",
            r: R,
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "7",
            strokeDasharray: `${(v * C).toFixed(2)} ${C.toFixed(2)}`,
            transform: "rotate(-90 24 24)",
            "data-arco": ""
          }
        )
      ]
    }
  );
}

// src/grafici/MiniBarre.jsx
import { Fragment as Fragment4, jsx as jsx20, jsxs as jsxs17 } from "react/jsx-runtime";
function MiniBarre({
  valori = [],
  etichette = [],
  format = formatNumero,
  media,
  anomale = [],
  base = 0,
  suggerimento,
  titolo: titolo2,
  className
}) {
  const { segna, suggerimento: tip } = useSuggerimentoDato();
  const vs = valori.map((v) => Number(v) || 0);
  const max = Math.max(...vs, media?.valore ?? base, base + 1) * 1.05;
  const quota = (v) => Math.max(2, (Math.max(v, base) - base) / (max - base) * 100);
  const n = vs.length;
  const righe = suggerimento ?? ((v, i) => [etichette[i] ?? "", ["Valore", format(v)]]);
  return /* @__PURE__ */ jsxs17("div", { role: "group", "aria-label": titolo2, className: cn("w-full", className), children: [
    /* @__PURE__ */ jsxs17("div", { className: "relative mt-4 flex h-16 items-end gap-0.5", children: [
      vs.map((v, i) => {
        const fine = i === n - 1;
        const acceso = anomale.includes(i);
        const h = quota(v);
        return /* @__PURE__ */ jsxs17("div", { className: "relative flex h-full flex-1 items-end justify-center", children: [
          /* @__PURE__ */ jsx20(
            "div",
            {
              ...segna(righe(v, i)),
              "data-barra": "",
              "data-anomala": acceso ? "" : void 0,
              className: cn(
                "w-3/5 cursor-pointer rounded-t-[4px] outline-none focus-visible:ring-2 focus-visible:ring-ring",
                acceso ? "bg-destructive" : "bg-muted-foreground opacity-75"
              ),
              style: { height: `${h}%` }
            }
          ),
          fine && /* @__PURE__ */ jsx20(
            "span",
            {
              "aria-hidden": true,
              className: cn(
                "pointer-events-none absolute inset-x-0 whitespace-nowrap text-center text-xs font-semibold tabular-nums",
                acceso ? TESTO.danger : "text-foreground"
              ),
              style: { bottom: `calc(${h}% + 2px)` },
              children: format(v)
            }
          )
        ] }, i);
      }),
      media && /* @__PURE__ */ jsxs17(Fragment4, { children: [
        /* @__PURE__ */ jsx20(
          "div",
          {
            "aria-hidden": true,
            "data-media": "",
            className: "pointer-events-none absolute inset-x-0 border-t border-dashed border-foreground opacity-60",
            style: { bottom: `${quota(media.valore)}%` }
          }
        ),
        /* @__PURE__ */ jsxs17(
          "span",
          {
            "aria-hidden": true,
            className: "pointer-events-none absolute left-0.5 whitespace-nowrap text-[10px] text-foreground",
            style: { bottom: `calc(${quota(media.valore)}% + 2px)` },
            children: [
              media.label,
              " ",
              media.testo ?? format(media.valore)
            ]
          }
        )
      ] })
    ] }),
    etichette.length > 0 && /* @__PURE__ */ jsx20("div", { className: "mt-1 flex gap-0.5 text-[11px] text-muted-foreground", "aria-hidden": true, children: vs.map((_, i) => /* @__PURE__ */ jsx20("span", { className: "flex-1 truncate text-center", children: etichette[i] }, i)) }),
    tip
  ] });
}

// src/grafici/MiniLinea.jsx
import { useRef as useRef8 } from "react";

// src/lib/useLarghezza.js
import { useLayoutEffect as useLayoutEffect3, useState as useState11 } from "react";
function useLarghezza(ref, riserva = 300) {
  const [w, setW] = useState11(riserva);
  useLayoutEffect3(() => {
    const el = ref.current;
    if (!el) return void 0;
    const misura = () => {
      const v = el.clientWidth || el.getBoundingClientRect().width;
      if (v > 0) setW(v);
    };
    misura();
    if (typeof ResizeObserver === "undefined") return void 0;
    const ro = new ResizeObserver(misura);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

// src/grafici/MiniLinea.jsx
import { jsx as jsx21, jsxs as jsxs18 } from "react/jsx-runtime";
var SX = 8;
var DX = 26;
var righeDefault = (valori, etichette, format, nome) => (v, i) => [
  nome ? `${nome}, ${etichette[i] ?? ""}` : etichette[i] ?? "",
  ["Valore", format(v)],
  ...i > 0 ? [["Rispetto al periodo prima", `${v - valori[i - 1] > 0 ? "+" : ""}${format(v - valori[i - 1])}`]] : []
];
function MiniLinea({
  valori = [],
  etichette = [],
  format = formatNumero,
  nome,
  suggerimento,
  altezza = 96,
  titolo: titolo2,
  className
}) {
  const box = useRef8(null);
  const W2 = Math.max(200, useLarghezza(box));
  const H = altezza;
  const { segna, suggerimento: tip } = useSuggerimentoDato();
  const n = valori.length;
  if (!n) return null;
  const lo = Math.min(...valori);
  const hi = Math.max(...valori);
  const margine = (hi - lo || Math.abs(hi) || 1) * 0.1;
  const x = (i) => SX + (n > 1 ? i * (W2 - SX - DX) / (n - 1) : (W2 - SX - DX) / 2);
  const y = (v) => H - 18 - (v - lo + margine) / (hi - lo + 2 * margine) * (H - 38);
  const ogni = (W2 - SX - DX) / n < 24 ? 2 : 1;
  const righe = suggerimento ?? righeDefault(valori, etichette, format, nome);
  const ultimo = valori[n - 1];
  return /* @__PURE__ */ jsxs18("div", { ref: box, className: cn("w-full", className), children: [
    /* @__PURE__ */ jsxs18("svg", { role: "group", "aria-label": titolo2, width: W2, height: H, viewBox: `0 0 ${W2} ${H}`, className: "block max-w-full overflow-visible", children: [
      /* @__PURE__ */ jsx21(
        "polyline",
        {
          points: valori.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" "),
          fill: "none",
          strokeWidth: "2",
          className: "stroke-primary"
        }
      ),
      valori.map((v, i) => {
        const fine = i === n - 1;
        return /* @__PURE__ */ jsxs18("g", { children: [
          /* @__PURE__ */ jsx21(
            "circle",
            {
              ...segna(righe(v, i)),
              cx: x(i),
              cy: y(v),
              r: fine ? 4 : 3,
              strokeWidth: "1.5",
              className: cn(
                "cursor-pointer stroke-primary outline-none focus-visible:stroke-foreground focus-visible:[stroke-width:3]",
                fine ? "fill-primary" : "fill-card"
              )
            }
          ),
          (n - 1 - i) % ogni === 0 && /* @__PURE__ */ jsx21("text", { x: x(i), y: H - 3, textAnchor: "middle", fontSize: "10", className: "fill-muted-foreground", "aria-hidden": true, children: etichette[i] })
        ] }, i);
      }),
      /* @__PURE__ */ jsx21(
        "text",
        {
          x: x(n - 1) - 6,
          y: y(ultimo) - 9,
          textAnchor: "end",
          fontSize: "11",
          fontWeight: "600",
          className: "fill-foreground",
          "aria-hidden": true,
          children: format(ultimo)
        }
      )
    ] }),
    tip
  ] });
}

// src/grafici/TortaQuote.jsx
import { jsx as jsx22, jsxs as jsxs19 } from "react/jsx-runtime";
var R2 = 46;
var FILL = { gas: "fill-gas", luce: "fill-luce" };
var percento = (q) => `${Math.round(q * 100)}%`;
var punto = (a) => `${(50 + R2 * Math.cos(a)).toFixed(2)} ${(50 + R2 * Math.sin(a)).toFixed(2)}`;
function TortaQuote({ parti = [], unita, compatta = false, titolo: titolo2, className }) {
  const { segna, suggerimento } = useSuggerimentoDato();
  const totale = parti.reduce((s, p) => s + Math.max(0, Number(p.valore) || 0), 0) || 1;
  let a0 = -Math.PI / 2;
  const fette = parti.map((p) => {
    const q = Math.max(0, Number(p.valore) || 0) / totale;
    const a1 = a0 + q * 2 * Math.PI;
    const d = q >= 0.9999 ? `M50 ${50 - R2} A${R2} ${R2} 0 1 1 49.99 ${50 - R2} Z` : `M50 50 L${punto(a0)} A${R2} ${R2} 0 ${q > 0.5 ? 1 : 0} 1 ${punto(a1)} Z`;
    a0 = a1;
    return { ...p, q, d };
  });
  const titoloRiga = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  return /* @__PURE__ */ jsxs19("div", { className: cn("flex items-center", compatta ? "gap-2" : "justify-between gap-5", className), children: [
    /* @__PURE__ */ jsx22("ul", { className: cn("whitespace-nowrap text-sm", compatta ? "space-y-1" : "space-y-3"), "aria-hidden": true, children: fette.map(
      (f) => compatta ? /* @__PURE__ */ jsxs19("li", { children: [
        /* @__PURE__ */ jsx22(Campione, { tono: f.tono }),
        /* @__PURE__ */ jsx22("b", { className: "tabular-nums", children: formatNumero(f.valore) }),
        " ",
        f.label,
        " ",
        /* @__PURE__ */ jsxs19("span", { className: "text-muted-foreground", children: [
          "\xB7 ",
          percento(f.q)
        ] })
      ] }, f.label) : /* @__PURE__ */ jsxs19("li", { children: [
        /* @__PURE__ */ jsx22("b", { className: "block text-2xl tabular-nums", children: formatNumero(f.valore) }),
        /* @__PURE__ */ jsxs19("span", { className: "text-muted-foreground", children: [
          /* @__PURE__ */ jsx22(Campione, { tono: f.tono }),
          f.label,
          " \xB7 ",
          percento(f.q)
        ] })
      ] }, f.label)
    ) }),
    /* @__PURE__ */ jsx22(
      "svg",
      {
        role: "group",
        "aria-label": titolo2,
        viewBox: "0 0 100 100",
        className: cn("shrink-0 overflow-visible", compatta ? "h-12 w-12" : "h-28 w-28"),
        children: fette.map((f) => /* @__PURE__ */ jsx22(
          "path",
          {
            ...segna([
              titoloRiga(f.label),
              [unita ? titoloRiga(unita) : "Valore", formatNumero(f.valore)],
              ["Quota", percento(f.q)]
            ]),
            d: f.d,
            strokeWidth: "2",
            "data-fetta": f.tono ?? "",
            className: cn(
              "cursor-pointer stroke-card outline-none focus-visible:stroke-foreground",
              FILL[f.tono] ?? "fill-muted-foreground"
            )
          },
          f.label
        ))
      }
    ),
    suggerimento
  ] });
}

// src/grafici/BandeAndamento.jsx
import { useRef as useRef9 } from "react";
import { jsx as jsx23, jsxs as jsxs20 } from "react/jsx-runtime";
var SX2 = 52;
var DX2 = 50;
var TONI = {
  primario: { linea: "stroke-primary", punto: "fill-primary" },
  gas: { linea: "stroke-gas", punto: "fill-gas" },
  luce: { linea: "stroke-luce", punto: "fill-luce" }
};
function BandeAndamento({
  serie = [],
  etichette = [],
  format = formatNumero,
  prefisso,
  vuoti = [],
  altezza = 240,
  titolo: titolo2,
  className
}) {
  const box = useRef9(null);
  const W2 = Math.max(240, useLarghezza(box));
  const H = altezza;
  const { segna, suggerimento } = useSuggerimentoDato();
  const n = etichette.length || serie[0]?.valori.length || 0;
  if (!n || !serie.length) return /* @__PURE__ */ jsx23("div", { ref: box });
  const banda = (H - 18) / serie.length;
  const x = (k) => SX2 + (n > 1 ? k * (W2 - SX2 - DX2) / (n - 1) : 0);
  const passo = n > 1 ? (W2 - SX2 - DX2) / (n - 1) : W2;
  const nomi = etichette.map((m) => String(m).split(" ")[0]);
  const ogni = Math.max(1, Math.ceil((Math.max(0, ...nomi.map((m) => m.length)) * 6 + 6) / passo));
  return /* @__PURE__ */ jsxs20("div", { ref: box, className: cn("w-full", className), children: [
    /* @__PURE__ */ jsxs20("svg", { role: "group", "aria-label": titolo2, width: W2, height: H, viewBox: `0 0 ${W2} ${H}`, className: "block max-w-full overflow-visible", children: [
      vuoti.map(({ da, a, nome }) => {
        const x0 = Math.max(SX2, x(da) - passo / 2);
        const x1 = Math.min(W2 - DX2, x(a) + passo / 2);
        return /* @__PURE__ */ jsxs20("g", { children: [
          /* @__PURE__ */ jsx23("rect", { x: x0, y: 0, width: x1 - x0, height: H - 18, className: "fill-muted" }),
          (nome?.length ?? 0) * 6 <= x1 - x0 ? /* @__PURE__ */ jsx23("text", { x: (x0 + x1) / 2, y: 12, textAnchor: "middle", fontSize: "10", className: "fill-muted-foreground", children: nome }) : /* @__PURE__ */ jsx23("title", { children: nome })
        ] }, da);
      }),
      serie.map((s, r2) => {
        const t = TONI[s.tono] ?? TONI.primario;
        const alto = r2 * banda + 6;
        const basso = alto + banda - 12;
        const noti = s.valori.filter((v) => v != null);
        if (!noti.length) noti.push(0);
        const lo = Math.min(...noti);
        const hi = Math.max(...noti);
        const y = (v) => basso - (v - lo) / (hi - lo || 1) * (basso - alto);
        const nome = prefisso ? `${prefisso} ${s.nome.toLowerCase()}` : s.nome;
        const fine = s.valori.reduce((f, v, k) => v == null ? f : k, -1);
        const tratti = s.valori.reduce((t2, v, k) => {
          if (v == null) return [...t2, []];
          t2[t2.length - 1].push(`${x(k).toFixed(1)},${y(v).toFixed(1)}`);
          return t2;
        }, [[]]);
        return /* @__PURE__ */ jsxs20("g", { "data-banda": s.tono ?? "primario", children: [
          /* @__PURE__ */ jsx23("text", { x: 0, y: (alto + basso) / 2 + 4, fontSize: "11", className: "fill-muted-foreground", "aria-hidden": true, children: s.nome }),
          r2 > 0 && /* @__PURE__ */ jsx23("line", { x1: SX2, x2: W2 - 4, y1: alto - 6, y2: alto - 6, className: "stroke-border" }),
          tratti.map(
            (p, k) => p.length > 1 && /* @__PURE__ */ jsx23("polyline", { points: p.join(" "), fill: "none", strokeWidth: r2 ? 2 : 2.4, className: t.linea }, k)
          ),
          s.valori.map((v, k) => {
            if (v == null) return null;
            const prima = s.valori[k - 1];
            return /* @__PURE__ */ jsx23(
              "circle",
              {
                ...segna([
                  `${nome}, ${etichette[k] ?? ""}`,
                  ["Valore", format(v)],
                  ...prima != null ? [["Rispetto al periodo prima", `${v - prima > 0 ? "+" : ""}${format(v - prima)}`]] : []
                ]),
                cx: x(k),
                cy: y(v),
                r: k === fine ? 4 : 2.6,
                strokeWidth: "1.5",
                className: cn(
                  "cursor-pointer outline-none focus-visible:stroke-foreground focus-visible:[stroke-width:3]",
                  t.linea,
                  k === fine ? t.punto : "fill-card"
                )
              },
              k
            );
          }),
          fine >= 0 && /* @__PURE__ */ jsx23("text", { x: x(fine) + 8, y: y(s.valori[fine]) + 4, fontSize: "11", fontWeight: "600", className: "fill-foreground", "aria-hidden": true, children: format(s.valori[fine]) })
        ] }, s.nome);
      }),
      nomi.map(
        (_, k) => (n - 1 - k) % ogni ? null : /* @__PURE__ */ jsx23("text", { x: x(k), y: H - 3, textAnchor: "middle", fontSize: "10", className: "fill-muted-foreground", "aria-hidden": true, children: nomi[k] }, k)
      )
    ] }),
    suggerimento
  ] });
}

// src/grafici/PaginaReportCampagna.jsx
import { useMemo as useMemo3, useState as useState20 } from "react";
import { BarChart3 as BarChart32 } from "lucide-react";

// src/molecules/AlertStack.jsx
import { useState as useState12 } from "react";
import { AlertTriangle, CheckCircle2, Info, X, XCircle as XCircle2 } from "lucide-react";
import { jsx as jsx24, jsxs as jsxs21 } from "react/jsx-runtime";
var TONI2 = {
  info: { box: "border-border bg-muted", icon: "text-muted-foreground", Icona: Info },
  success: {
    box: "border-success/35 bg-success/10",
    icon: "text-green-700 dark:text-success",
    Icona: CheckCircle2
  },
  warning: {
    box: "border-warning/40 bg-warning/[0.12]",
    icon: "text-amber-600 dark:text-warning",
    Icona: AlertTriangle
  },
  danger: {
    box: "border-destructive/35 bg-destructive/[0.08]",
    icon: "text-red-600 dark:text-red-400",
    Icona: XCircle2
  }
};
function Avviso({ tone = "info", title, children, onClose, className }) {
  const t = TONI2[tone] ?? TONI2.info;
  const urgente = tone === "danger" || tone === "warning";
  return /* @__PURE__ */ jsxs21(
    "div",
    {
      role: urgente ? "alert" : "status",
      "data-avviso": tone,
      className: cn(
        "flex animate-fade-in items-start gap-3 rounded-xl border p-4 text-sm text-foreground",
        t.box,
        className
      ),
      children: [
        /* @__PURE__ */ jsx24(t.Icona, { className: cn("mt-0.5 h-5 w-5 shrink-0", t.icon), "aria-hidden": true }),
        /* @__PURE__ */ jsxs21("div", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          title && /* @__PURE__ */ jsx24("p", { className: "font-semibold", children: title }),
          children && // Under a title the body is secondary; alone it is the message.
          /* @__PURE__ */ jsx24("div", { className: cn(title && "text-xs text-muted-foreground"), children })
        ] }),
        onClose && /* @__PURE__ */ jsx24(
          IconButton_default,
          {
            icon: X,
            label: typeof title === "string" ? `Chiudi: ${title}` : "Chiudi",
            size: "sm",
            onClick: onClose,
            className: "-my-1 -mr-1 shrink-0"
          }
        )
      ]
    }
  );
}

// src/organisms/Alert.jsx
import { jsx as jsx25 } from "react/jsx-runtime";
function Alert(props) {
  return /* @__PURE__ */ jsx25(Avviso, { ...props });
}

// src/templates/Section.jsx
import { useId as useId5 } from "react";
import { jsx as jsx26, jsxs as jsxs22 } from "react/jsx-runtime";
function Section({
  id,
  title,
  description,
  actions,
  riassunto,
  notCollapsible,
  collapseId,
  defaultCollapsed = false,
  collapsed,
  onCollapsedChange,
  store = localCollapseStore,
  className,
  children
}) {
  const attiva = Boolean(title) && !notCollapsible;
  const { compatta, toggle } = useCompatta({
    tipo: "section",
    id: collapseId ?? id,
    attiva,
    defaultCollapsed,
    collapsed,
    onCollapsedChange,
    store
  });
  const idTitolo = useId5();
  return /* @__PURE__ */ jsxs22(
    "section",
    {
      id,
      "data-collapsed": attiva ? String(compatta) : void 0,
      className: cn("space-y-3", className),
      children: [
        (title || description || actions) && /* @__PURE__ */ jsxs22("div", { className: "flex flex-wrap items-start justify-between gap-3", children: [
          /* @__PURE__ */ jsxs22("div", { className: "min-w-0", children: [
            title && /* @__PURE__ */ jsx26("h2", { id: idTitolo, className: "text-lg font-semibold", children: title }),
            description && /* @__PURE__ */ jsx26("p", { className: "text-sm text-muted-foreground", children: description })
          ] }),
          (actions || attiva) && /* @__PURE__ */ jsxs22("div", { className: "flex flex-wrap items-center gap-2", children: [
            actions,
            compatta && /* @__PURE__ */ jsx26(ChipRiassunto, { voci: riassunto, className: "max-sm:hidden" }),
            attiva && /* @__PURE__ */ jsx26(
              CollapseToggle,
              {
                compatta,
                toggle,
                idTitolo
              }
            )
          ] })
        ] }),
        !compatta && children
      ]
    }
  );
}

// src/grafici/report/AndamentoCampagna.jsx
import { History } from "lucide-react";
import { jsx as jsx27, jsxs as jsxs23 } from "react/jsx-runtime";
function AndamentoCampagna({
  periodi = [],
  serie = [],
  inCostruzione,
  titolo: titolo2 = "Andamento della campagna",
  formatValore = formatNumero,
  altezza = 300
}) {
  if (periodi.length < 2)
    return /* @__PURE__ */ jsxs23(Card, { className: "flex items-start gap-3 p-4", role: "status", children: [
      /* @__PURE__ */ jsx27(
        History,
        {
          className: "mt-0.5 h-5 w-5 shrink-0 text-muted-foreground",
          "aria-hidden": true
        }
      ),
      /* @__PURE__ */ jsxs23("div", { className: "space-y-0.5 text-sm", children: [
        /* @__PURE__ */ jsx27("p", { className: "font-medium", children: inCostruzione ?? "Storico in costruzione." }),
        /* @__PURE__ */ jsx27("p", { className: "text-muted-foreground", children: "Il grafico compare dal secondo periodo: per ora i numeri sono nella tabella qui sotto." })
      ] })
    ] });
  return /* @__PURE__ */ jsx27(
    GraficoBarre,
    {
      titolo: titolo2,
      periodi,
      serie,
      impilate: true,
      altezza,
      formatValore
    }
  );
}

// src/grafici/report/FiltriReport.jsx
import { RotateCcw as RotateCcw2 } from "lucide-react";

// src/molecules/CampoData.jsx
import { forwardRef as forwardRef5, useEffect as useEffect12, useId as useId6, useRef as useRef11, useState as useState14 } from "react";
import { CalendarDays } from "lucide-react";

// src/lib/dataIt.js
var RE_IT = /^\s*(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})\s*$/;
var RE_ISO2 = /^(\d{4})-(\d{2})-(\d{2})$/;
var due2 = (n) => String(n).padStart(2, "0");
function parseDataIt(testo2) {
  if (!testo2 || !testo2.trim()) return null;
  const m = RE_IT.exec(testo2);
  if (!m) return void 0;
  const [g, me, a] = [+m[1], +m[2], +m[3]];
  const d = new Date(Date.UTC(a, me - 1, g));
  if (d.getUTCFullYear() !== a || d.getUTCMonth() !== me - 1 || d.getUTCDate() !== g)
    return void 0;
  return `${a}-${due2(me)}-${due2(g)}`;
}
function formatDataIt(iso) {
  const m = RE_ISO2.exec(iso ?? "");
  return m ? `${m[3]}/${m[2]}/${m[1]}` : "";
}
var isoGiorno = (d) => `${d.getUTCFullYear()}-${due2(d.getUTCMonth() + 1)}-${due2(d.getUTCDate())}`;

// src/atoms/Input.jsx
import { forwardRef as forwardRef4 } from "react";
import { jsx as jsx28, jsxs as jsxs24 } from "react/jsx-runtime";
var CAMPO = "w-full rounded-lg border bg-background text-sm text-foreground placeholder:text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground";
var campoClasses = (invalid) => cn(
  CAMPO,
  // Error wired from outside (Field sets aria-invalid) must look invalid without the prop.
  "aria-[invalid=true]:border-destructive aria-[invalid=true]:focus-visible:ring-destructive",
  invalid ? "border-destructive focus-visible:ring-destructive/40" : "border-input hover:border-ring/60 focus-visible:border-ring focus-visible:ring-ring"
);
var Input = forwardRef4(function Input2({ invalid, icon: Icon, className, ...props }, ref) {
  const input = /* @__PURE__ */ jsx28(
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
  return /* @__PURE__ */ jsxs24("div", { className: "relative w-full", children: [
    /* @__PURE__ */ jsx28(
      Icon,
      {
        className: "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground",
        "aria-hidden": true
      }
    ),
    input
  ] });
});

// src/molecules/CalendarioMese.jsx
import { useEffect as useEffect11, useRef as useRef10, useState as useState13 } from "react";
import { ChevronLeft as ChevronLeft2, ChevronRight as ChevronRight2 } from "lucide-react";
import { jsx as jsx29, jsxs as jsxs25 } from "react/jsx-runtime";
var GIORNO2 = 864e5;
var SETTIMANA = ["lu", "ma", "me", "gi", "ve", "sa", "do"];
var TITOLO = new Intl.DateTimeFormat("it-IT", {
  month: "long",
  year: "numeric",
  timeZone: "UTC"
});
var LUNGO = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "full",
  timeZone: "UTC"
});
var daIso = (iso) => iso ? /* @__PURE__ */ new Date(`${iso}T00:00:00Z`) : null;
var primoDelMese = (d) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
var spostaMese = (d, n) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1));
function griglia(mese2) {
  const inizio = mese2.getTime() - (mese2.getUTCDay() + 6) % 7 * GIORNO2;
  return Array.from({ length: 42 }, (_, i) => new Date(inizio + i * GIORNO2));
}
function CalendarioMese({
  value,
  onChange,
  min,
  max,
  oggi = isoGiorno(/* @__PURE__ */ new Date()),
  autoFocus = false,
  className
}) {
  const [fuoco, setFuoco] = useState13(value || oggi);
  const [mese2, setMese] = useState13(() => primoDelMese(daIso(value || oggi)));
  const griglia$ = useRef10(null);
  const daFocalizzare = useRef10(autoFocus);
  useEffect11(() => {
    if (!daFocalizzare.current) return;
    daFocalizzare.current = false;
    griglia$.current?.querySelector(`[data-giorno="${fuoco}"]`)?.focus();
  });
  const fuori = (iso) => min && iso < min || max && iso > max;
  const vai = (iso) => {
    setFuoco(iso);
    setMese(primoDelMese(daIso(iso)));
    daFocalizzare.current = true;
  };
  const sposta = (giorni2) => vai(isoGiorno(new Date(daIso(fuoco).getTime() + giorni2 * GIORNO2)));
  const tasto = (e) => {
    const passi = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (passi[e.key]) {
      e.preventDefault();
      sposta(passi[e.key]);
    } else if (e.key === "PageUp" || e.key === "PageDown") {
      e.preventDefault();
      const d = daIso(fuoco);
      const n = e.key === "PageUp" ? -1 : 1;
      const dest = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1));
      const ultimo = new Date(Date.UTC(dest.getUTCFullYear(), dest.getUTCMonth() + 1, 0)).getUTCDate();
      dest.setUTCDate(Math.min(d.getUTCDate(), ultimo));
      vai(isoGiorno(dest));
    }
  };
  const giorni = griglia(mese2);
  const tabbabile = giorni.some((d) => isoGiorno(d) === fuoco) ? fuoco : isoGiorno(mese2);
  return /* @__PURE__ */ jsxs25("div", { className: cn("w-72 select-none p-3", className), children: [
    /* @__PURE__ */ jsxs25("div", { className: "mb-2 flex items-center justify-between", children: [
      /* @__PURE__ */ jsx29(IconButton_default, { icon: ChevronLeft2, label: "Mese precedente", size: "sm", onClick: () => setMese(spostaMese(mese2, -1)) }),
      /* @__PURE__ */ jsx29("span", { className: "text-sm font-semibold capitalize", "aria-live": "polite", children: TITOLO.format(mese2) }),
      /* @__PURE__ */ jsx29(IconButton_default, { icon: ChevronRight2, label: "Mese successivo", size: "sm", onClick: () => setMese(spostaMese(mese2, 1)) })
    ] }),
    /* @__PURE__ */ jsxs25("div", { role: "grid", "aria-label": TITOLO.format(mese2), ref: griglia$, onKeyDown: tasto, children: [
      /* @__PURE__ */ jsx29("div", { role: "row", className: "grid grid-cols-7 text-center text-xs text-muted-foreground", children: SETTIMANA.map((g) => /* @__PURE__ */ jsx29("span", { role: "columnheader", className: "py-1", children: g }, g)) }),
      [0, 1, 2, 3, 4, 5].map((s) => /* @__PURE__ */ jsx29("div", { role: "row", className: "grid grid-cols-7", children: giorni.slice(s * 7, s * 7 + 7).map((d) => {
        const iso = isoGiorno(d);
        const scelto = iso === value;
        const altroMese = d.getUTCMonth() !== mese2.getUTCMonth();
        const disattivo = fuori(iso);
        return /* @__PURE__ */ jsx29(
          "button",
          {
            type: "button",
            role: "gridcell",
            "data-giorno": iso,
            "aria-selected": scelto,
            "aria-label": LUNGO.format(d),
            "aria-current": iso === oggi ? "date" : void 0,
            disabled: disattivo,
            tabIndex: iso === tabbabile ? 0 : -1,
            onClick: () => onChange?.(iso),
            onFocus: () => setFuoco(iso),
            className: cn(
              "m-0.5 h-8 rounded-md text-sm tabular-nums transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              "disabled:pointer-events-none disabled:opacity-30",
              scelto ? "bg-primary font-semibold text-primary-foreground shadow-sm" : "hover:bg-accent hover:text-accent-foreground",
              !scelto && altroMese && "text-muted-foreground/60",
              !scelto && iso === oggi && "font-semibold text-primary"
            ),
            children: d.getUTCDate()
          },
          iso
        );
      }) }, s))
    ] })
  ] });
}

// src/molecules/CampoData.jsx
import { jsx as jsx30, jsxs as jsxs26 } from "react/jsx-runtime";
var CampoData = forwardRef5(function CampoData2({
  value,
  onChange,
  onValidita,
  min,
  max,
  placeholder = "gg/mm/aaaa",
  invalid,
  disabled,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  id,
  className,
  onBlur: onBlurProp,
  onKeyDown: onKeyDownProp,
  ...rest
}, ref) {
  const [testo2, setTesto] = useState14(formatDataIt(value));
  const [errore, setErrore] = useState14(null);
  const [aperto, setAperto] = useState14(false);
  const radice = useRef11(null);
  const pannello = useId6();
  const pannelloRef = useRef11(null);
  const stile = useFloatingList(radice, aperto, pannelloRef);
  const erroreId = useId6();
  const errato = errore !== null;
  const nonValido = invalid || errato || ariaInvalid === true || ariaInvalid === "true";
  const descritto = [ariaDescribedBy, errore === "formato" ? erroreId : null].filter(Boolean).join(" ") || void 0;
  const segnaErrore = (nuovo) => {
    setErrore(nuovo);
    if (nuovo === null !== (errore === null)) onValidita?.(nuovo === null);
  };
  useEffect12(() => {
    if (!aperto) return void 0;
    const fuori = (e) => {
      if (!radice.current?.contains(e.target)) setAperto(false);
    };
    document.addEventListener("mousedown", fuori);
    return () => document.removeEventListener("mousedown", fuori);
  }, [aperto]);
  const conferma = () => {
    const iso = parseDataIt(testo2);
    const fuoriLimiti = iso && (min && iso < min || max && iso > max);
    if (iso === void 0 || fuoriLimiti) {
      segnaErrore(iso === void 0 ? "formato" : "limiti");
      return;
    }
    segnaErrore(null);
    if (iso !== (value || null)) onChange?.(iso);
  };
  const valorePrima = useRef11(value);
  useEffect12(() => {
    if (valorePrima.current !== value) {
      valorePrima.current = value;
      setTesto(formatDataIt(value));
      segnaErrore(null);
    } else if (errore === "limiti") conferma();
  }, [value, min, max]);
  const scegli = (iso) => {
    setAperto(false);
    segnaErrore(null);
    setTesto(formatDataIt(iso));
    onChange?.(iso);
    radice.current?.querySelector("input")?.focus();
  };
  return /* @__PURE__ */ jsxs26(
    "div",
    {
      ref: radice,
      className: cn("relative w-40", className),
      onKeyDown: (e) => {
        if (e.key === "Escape" && aperto) {
          e.stopPropagation();
          setAperto(false);
          radice.current?.querySelector("input")?.focus();
        }
      },
      children: [
        /* @__PURE__ */ jsx30(
          "input",
          {
            ...rest,
            ref,
            id,
            type: "text",
            inputMode: "numeric",
            autoComplete: "off",
            value: testo2,
            placeholder,
            disabled,
            "aria-label": ariaLabel,
            "aria-describedby": descritto,
            "aria-invalid": nonValido ? "true" : ariaInvalid,
            onChange: (e) => setTesto(e.target.value),
            onBlur: (e) => {
              onBlurProp?.(e);
              conferma();
            },
            onKeyDown: (e) => {
              onKeyDownProp?.(e);
              if (e.key === "Enter") conferma();
              if (e.key === "ArrowDown" && e.altKey) setAperto(true);
            },
            className: cn(
              campoClasses(nonValido),
              "h-9 max-sm:min-h-11 pl-3 pr-9 tabular-nums"
            )
          }
        ),
        errore === "formato" && /* @__PURE__ */ jsx30("span", { id: erroreId, className: "sr-only", children: "Data non valida, usa il formato gg/mm/aaaa" }),
        /* @__PURE__ */ jsx30(
          IconButton_default,
          {
            icon: CalendarDays,
            label: "Apri calendario",
            size: "sm",
            disabled,
            "aria-expanded": aperto,
            "aria-controls": aperto ? pannello : void 0,
            onClick: () => setAperto((a) => !a),
            className: "absolute right-0.5 top-1/2 h-8 w-8 max-sm:min-h-11 max-sm:min-w-11 -translate-y-1/2"
          }
        ),
        aperto && /* @__PURE__ */ jsx30(
          "div",
          {
            ref: pannelloRef,
            id: pannello,
            style: stile ?? { position: "fixed" },
            role: "dialog",
            "aria-label": "Scegli una data",
            className: "z-[70] rounded-lg border bg-popover text-popover-foreground shadow-lg",
            children: /* @__PURE__ */ jsx30(CalendarioMese, { value, onChange: scegli, min, max, autoFocus: true })
          }
        )
      ]
    }
  );
});
var CampoData_default = CampoData;

// src/organisms/BarraFiltriPeriodo.jsx
import { useId as useId7 } from "react";
import { RotateCcw } from "lucide-react";
import { jsx as jsx31, jsxs as jsxs27 } from "react/jsx-runtime";
var GRANULARITA_REPORT = [
  { value: "settimana", label: "Settimana" },
  { value: "mese", label: "Mese" }
];

// src/grafici/report/FiltriReport.jsx
import { jsx as jsx32, jsxs as jsxs28 } from "react/jsx-runtime";
var FILTRI_VUOTI = { dal: null, al: null, granularita: "mese" };
function FiltriReport({
  value = FILTRI_VUOTI,
  onChange,
  predefinito = FILTRI_VUOTI,
  min,
  max,
  className
}) {
  const v = { ...FILTRI_VUOTI, ...value };
  const imposta = (patch) => onChange?.({ ...v, ...patch });
  const invertito = Boolean(v.dal && v.al && v.dal > v.al);
  const p = { ...FILTRI_VUOTI, ...predefinito };
  const modificato = v.dal !== p.dal || v.al !== p.al || v.granularita !== p.granularita;
  const etichetta2 = "text-xs font-medium text-muted-foreground";
  return /* @__PURE__ */ jsxs28("div", { className: cn("space-y-1", className), children: [
    /* @__PURE__ */ jsxs28(
      "div",
      {
        role: "group",
        "aria-label": "Filtri del periodo",
        className: "flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border bg-card px-3 py-2",
        children: [
          /* @__PURE__ */ jsx32("span", { className: etichetta2, children: "Periodo" }),
          /* @__PURE__ */ jsx32("div", { className: "w-36", children: /* @__PURE__ */ jsx32(
            CampoData_default,
            {
              "aria-label": "Dal",
              value: v.dal,
              onChange: (dal) => imposta({ dal }),
              min,
              max: v.al || max,
              invalid: invertito
            }
          ) }),
          /* @__PURE__ */ jsx32("span", { className: etichetta2, "aria-hidden": true, children: "\u2013" }),
          /* @__PURE__ */ jsx32("div", { className: "w-36", children: /* @__PURE__ */ jsx32(
            CampoData_default,
            {
              "aria-label": "Al",
              value: v.al,
              onChange: (al) => imposta({ al }),
              min: v.dal || min,
              max,
              invalid: invertito
            }
          ) }),
          /* @__PURE__ */ jsx32("span", { className: cn(etichetta2, "ml-2"), "aria-hidden": true, children: "Per" }),
          /* @__PURE__ */ jsx32(
            SegmentedControl,
            {
              "aria-label": "Raggruppa per",
              value: v.granularita,
              onChange: (granularita2) => imposta({ granularita: granularita2 }),
              options: GRANULARITA_REPORT
            }
          ),
          /* @__PURE__ */ jsx32(
            Button_default,
            {
              variant: "ghost",
              size: "sm",
              icon: RotateCcw2,
              onClick: () => onChange?.(p),
              disabled: !modificato,
              className: "ml-auto",
              children: "Azzera"
            }
          )
        ]
      }
    ),
    invertito && /* @__PURE__ */ jsx32("p", { role: "alert", className: "text-xs text-destructive", children: "La data iniziale \xE8 dopo quella finale." })
  ] });
}

// src/molecules/Tabs.jsx
import { useId as useId8, useLayoutEffect as useLayoutEffect4, useRef as useRef12, useState as useState15 } from "react";
import { jsx as jsx33, jsxs as jsxs29 } from "react/jsx-runtime";
var tabId = (prefix, id) => prefix ? `${prefix}-tab-${id}` : `tab-${id}`;
var panelId = (prefix, id) => prefix ? `${prefix}-panel-${id}` : `panel-${id}`;
function Tabs({
  value,
  onChange,
  items = [],
  "aria-label": ariaLabel,
  idPrefix,
  controllaPannello,
  className
}) {
  const refs = useRef12([]);
  const listRef = useRef12(null);
  const idAttivo = panelId(idPrefix, value);
  const [pannelloPresente, setPannelloPresente] = useState15(false);
  useLayoutEffect4(() => {
    if (controllaPannello !== void 0) return;
    const doc = listRef.current?.ownerDocument;
    setPannelloPresente(Boolean(doc?.getElementById(idAttivo)));
  });
  const collega = controllaPannello ?? pannelloPresente;
  const [altroADestra, setAltroADestra] = useState15(false);
  const misura = () => {
    const el = listRef.current;
    if (el) setAltroADestra(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  };
  useLayoutEffect4(() => {
    misura();
    if (typeof ResizeObserver === "undefined" || !listRef.current) return void 0;
    const ro = new ResizeObserver(misura);
    ro.observe(listRef.current);
    return () => ro.disconnect();
  }, [items.length]);
  const vai = (i) => {
    const n = (i + items.length) % items.length;
    onChange?.(items[n].id);
    refs.current[n]?.focus();
  };
  return /* @__PURE__ */ jsx33(
    "div",
    {
      ref: listRef,
      role: "tablist",
      "aria-label": ariaLabel,
      onScroll: misura,
      "data-altro-a-destra": altroADestra || void 0,
      className: cn(
        "flex gap-6 overflow-x-auto overflow-y-hidden border-b border-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        altroADestra && "[mask-image:linear-gradient(to_right,black_80%,transparent)]",
        className
      ),
      children: items.map((t, i) => {
        const attiva = t.id === value;
        const Icon = t.icon;
        return /* @__PURE__ */ jsxs29(
          "button",
          {
            ref: (el) => {
              refs.current[i] = el;
            },
            type: "button",
            role: "tab",
            id: tabId(idPrefix, t.id),
            "aria-selected": attiva,
            "aria-controls": attiva && collega ? idAttivo : void 0,
            tabIndex: attiva ? 0 : -1,
            onClick: () => onChange?.(t.id),
            onKeyDown: (e) => {
              if (e.key === "ArrowRight") {
                e.preventDefault();
                vai(i + 1);
              } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                vai(i - 1);
              } else if (e.key === "Home") {
                e.preventDefault();
                vai(0);
              } else if (e.key === "End") {
                e.preventDefault();
                vai(items.length - 1);
              }
            },
            className: cn(
              "-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 py-2.5 text-sm font-medium transition-colors",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              attiva ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
            ),
            children: [
              Icon && /* @__PURE__ */ jsx33(Icon, { className: "h-4 w-4", "aria-hidden": true }),
              t.label,
              t.count != null && /* @__PURE__ */ jsx33("span", { className: "rounded-full bg-muted px-1.5 text-xs tabular-nums text-muted-foreground", children: t.count })
            ]
          },
          t.id
        );
      })
    }
  );
}

// src/grafici/report/IntestazioneCampagna.jsx
import { jsx as jsx34, jsxs as jsxs30 } from "react/jsx-runtime";
function IntestazioneCampagna({
  campagne = [],
  campagna,
  onCampagnaChange,
  titolo: titolo2,
  situazione,
  descrizione,
  meta,
  azioni
}) {
  return /* @__PURE__ */ jsxs30("header", { className: "space-y-4", children: [
    campagne.length > 0 && /* @__PURE__ */ jsxs30("div", { className: "flex flex-wrap items-end gap-x-4 gap-y-1", children: [
      /* @__PURE__ */ jsx34("span", { className: "pb-2.5 text-xs font-medium uppercase tracking-wide text-muted-foreground", children: "Campagna" }),
      /* @__PURE__ */ jsx34(
        Tabs,
        {
          "aria-label": "Campagna",
          value: campagna,
          onChange: onCampagnaChange,
          items: campagne.map((c) => ({ id: c.id, label: c.label })),
          className: "min-w-0 flex-1"
        }
      )
    ] }),
    /* @__PURE__ */ jsxs30("div", { className: "flex flex-wrap items-start justify-between gap-4", children: [
      /* @__PURE__ */ jsxs30("div", { className: "min-w-0 space-y-1", children: [
        /* @__PURE__ */ jsx34("h1", { className: "text-3xl font-bold tracking-tight", children: titolo2 }),
        situazione && /* @__PURE__ */ jsx34("p", { className: "text-sm font-medium text-foreground", children: situazione }),
        descrizione && /* @__PURE__ */ jsx34("p", { className: "max-w-3xl text-sm text-muted-foreground", children: descrizione }),
        meta && /* @__PURE__ */ jsx34("p", { className: "text-xs text-muted-foreground", children: meta })
      ] }),
      azioni && /* @__PURE__ */ jsx34("div", { className: "flex shrink-0 items-center gap-2", children: azioni })
    ] })
  ] });
}

// src/atoms/Badge.jsx
import { jsx as jsx35, jsxs as jsxs31 } from "react/jsx-runtime";
function Badge({
  tone = "neutral",
  dot = false,
  size = "md",
  className,
  children,
  ...props
}) {
  return /* @__PURE__ */ jsxs31(
    "span",
    {
      ...props,
      className: cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        size === "sm" && "h-[22px] gap-1 px-2 py-0",
        TINTE[tone],
        className
      ),
      children: [
        dot && /* @__PURE__ */ jsx35(
          "span",
          {
            className: cn("h-1.5 w-1.5 rounded-full", PIENI[tone]),
            "aria-hidden": true
          }
        ),
        children
      ]
    }
  );
}

// src/molecules/PulsanteEsportaCsv.jsx
import { Download } from "lucide-react";

// src/lib/esportaCsv.js
var BOM = String.fromCharCode(65279);
var SEP = ";";
var DA_QUOTARE = /[;"\r\n]/;
var FORMULA = /^[=+\-@\t\r]/;
var NUMERO = new Intl.NumberFormat("it-IT", {
  useGrouping: false,
  maximumFractionDigits: 10
});
function cella(v) {
  if (v === null || v === void 0) return "";
  if (typeof v === "number") return Number.isFinite(v) ? NUMERO.format(v) : "";
  if (typeof v === "boolean") return v ? "s\xEC" : "no";
  if (v instanceof Date) {
    if (Number.isNaN(v.getTime())) return "";
    const g = String(v.getUTCDate()).padStart(2, "0");
    const m = String(v.getUTCMonth() + 1).padStart(2, "0");
    return `${g}/${m}/${v.getUTCFullYear()}`;
  }
  let s = String(v);
  if (FORMULA.test(s) && !/^-?\d+([.,]\d+)?$/.test(s)) s = `'${s}`;
  return DA_QUOTARE.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
var valore = (c, row) => typeof c.csv === "function" ? c.csv(row) : c.sortAccessor ? c.sortAccessor(row) : row[c.key];
var titolo = (c) => c.csvHeader ?? (typeof c.header === "string" ? c.header : c.key);
function toCsv(rows, columns) {
  const cols = columns.filter((c) => c.csv !== false);
  const righe = [
    cols.map((c) => cella(titolo(c))).join(SEP),
    ...rows.map((r2) => cols.map((c) => cella(valore(c, r2))).join(SEP))
  ];
  return BOM + righe.join("\r\n");
}
function esportaCsv(nomeFile, rows, columns) {
  const nome = /\.csv$/i.test(nomeFile) ? nomeFile : `${nomeFile}.csv`;
  const blob = new Blob([toCsv(rows, columns)], {
    type: "text/csv;charset=utf-8"
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

// src/molecules/PulsanteEsportaCsv.jsx
import { jsx as jsx36 } from "react/jsx-runtime";
function PulsanteEsportaCsv({
  nomeFile = "esportazione",
  rows,
  columns,
  variant = "outline",
  size = "sm",
  children = "Esporta CSV",
  disabled,
  ...props
}) {
  const vuoto2 = Array.isArray(rows) && rows.length === 0;
  return /* @__PURE__ */ jsx36(
    Button_default,
    {
      variant,
      size,
      icon: Download,
      disabled: disabled || vuoto2,
      onClick: () => esportaCsv(nomeFile, typeof rows === "function" ? rows() : rows, columns),
      ...props,
      children
    }
  );
}

// src/molecules/Toggle.jsx
import { useId as useId9 } from "react";
import { jsx as jsx37, jsxs as jsxs32 } from "react/jsx-runtime";
function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
  className,
  id,
  "aria-describedby": describedBy,
  ...rest
}) {
  const uid = useId9();
  const cambia = () => {
    if (!disabled) onChange?.(!checked);
  };
  const descrizione = [describedBy, description ? `${uid}-d` : null].filter(Boolean).join(" ") || void 0;
  return /* @__PURE__ */ jsxs32("div", { className: cn("flex items-start gap-3", className), children: [
    /* @__PURE__ */ jsx37(
      "button",
      {
        "aria-labelledby": label ? `${uid}-l` : void 0,
        ...rest,
        id,
        type: "button",
        role: "switch",
        "aria-checked": !!checked,
        "aria-describedby": descrizione,
        disabled,
        onClick: cambia,
        className: cn(
          "relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors after:absolute after:-inset-3 after:content-['']",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "active:scale-95 disabled:cursor-not-allowed disabled:opacity-60",
          checked ? "bg-primary hover:bg-primary/90" : "bg-input hover:bg-muted-foreground"
        ),
        children: /* @__PURE__ */ jsx37(
          "span",
          {
            "aria-hidden": true,
            className: cn(
              "inline-block h-4 w-4 rounded-full bg-background shadow transition-transform",
              checked ? "translate-x-[18px]" : "translate-x-0.5"
            )
          }
        )
      }
    ),
    (label || description) && /* @__PURE__ */ jsxs32("div", { className: "min-w-0", children: [
      label && /* @__PURE__ */ jsx37(
        "div",
        {
          id: `${uid}-l`,
          onClick: cambia,
          "data-no-row-click": true,
          className: cn(
            "select-none text-sm font-medium text-foreground",
            disabled ? "cursor-not-allowed text-muted-foreground" : "cursor-pointer"
          ),
          children: label
        }
      ),
      description && /* @__PURE__ */ jsx37(
        "div",
        {
          id: `${uid}-d`,
          "data-no-row-click": true,
          className: "text-xs text-muted-foreground",
          children: description
        }
      )
    ] })
  ] });
}

// src/organisms/DataTable.jsx
import { useEffect as useEffect15, useState as useState19 } from "react";
import { ChevronDown as ChevronDown2, ChevronUp, ChevronsUpDown, Inbox } from "lucide-react";

// src/molecules/TopScrollX.jsx
import { useEffect as useEffect13, useRef as useRef13, useState as useState16 } from "react";
import { Fragment as Fragment5, jsx as jsx38, jsxs as jsxs33 } from "react/jsx-runtime";
function TopScrollX({
  children,
  className,
  ariaLabel = "Tabella scorrevole"
}) {
  const topRef = useRef13(null);
  const bodyRef = useRef13(null);
  const syncing = useRef13(false);
  const [scrollWidth, setScrollWidth] = useState16(0);
  const [overflow, setOverflow] = useState16(false);
  useEffect13(() => {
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
  return /* @__PURE__ */ jsxs33(Fragment5, { children: [
    overflow && /* @__PURE__ */ jsx38(
      "div",
      {
        ref: topRef,
        "data-testid": "top-scroll-x",
        onScroll: () => follow(topRef, bodyRef),
        className: "overflow-x-auto overflow-y-hidden border-b",
        "aria-hidden": "true",
        children: /* @__PURE__ */ jsx38("div", { style: { width: scrollWidth, height: 1 } })
      }
    ),
    /* @__PURE__ */ jsx38(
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

// src/organisms/Skeleton.jsx
import { jsx as jsx39, jsxs as jsxs34 } from "react/jsx-runtime";
function Skeleton({ className, ...props }) {
  return /* @__PURE__ */ jsx39(
    "div",
    {
      "aria-hidden": true,
      ...props,
      className: cn("animate-pulse rounded-md bg-muted", className)
    }
  );
}
function SkeletonTable({ rows = 5, cols = 4 }) {
  return /* @__PURE__ */ jsxs34("div", { className: "space-y-3", role: "status", "aria-busy": "true", "aria-label": "Caricamento", children: [
    /* @__PURE__ */ jsx39("span", { className: "sr-only", children: "Caricamento\u2026" }),
    /* @__PURE__ */ jsx39("div", { className: "flex gap-4", children: Array.from({ length: cols }, (_, c) => /* @__PURE__ */ jsx39(Skeleton, { className: "h-4 flex-1" }, c)) }),
    Array.from({ length: rows }, (_, r2) => /* @__PURE__ */ jsx39("div", { className: "flex gap-4", children: Array.from({ length: cols }, (_2, c) => /* @__PURE__ */ jsx39(Skeleton, { className: "h-6 flex-1" }, c)) }, r2))
  ] });
}

// src/organisms/Pagination.jsx
import { ChevronLeft as ChevronLeft3, ChevronRight as ChevronRight3 } from "lucide-react";
import { jsx as jsx40, jsxs as jsxs35 } from "react/jsx-runtime";
function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  className
}) {
  if (total <= pageSize && page <= 1) return null;
  const pagine = Math.max(1, Math.ceil(total / pageSize));
  const p = Math.min(Math.max(1, page), pagine);
  const da = (p - 1) * pageSize + 1;
  const a = Math.min(p * pageSize, total);
  return /* @__PURE__ */ jsxs35(
    "nav",
    {
      "aria-label": "Paginazione",
      className: cn("flex items-center justify-between gap-3", className),
      children: [
        /* @__PURE__ */ jsxs35("p", { "aria-live": "polite", className: "text-sm text-muted-foreground tabular-nums", children: [
          total > 0 ? `${formatNumero(da)}\u2013${formatNumero(a)} di ${formatNumero(total)}` : "Nessun risultato",
          /* @__PURE__ */ jsxs35("span", { className: "sr-only", children: [
            "Pagina ",
            p,
            " di ",
            pagine
          ] })
        ] }),
        /* @__PURE__ */ jsxs35("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsx40(
            Button_default,
            {
              variant: "outline",
              size: "sm",
              icon: ChevronLeft3,
              disabled: page <= 1,
              onClick: () => onPageChange(Math.min(page - 1, pagine)),
              "aria-label": "Pagina precedente",
              className: "max-sm:min-h-11",
              children: "Precedente"
            }
          ),
          /* @__PURE__ */ jsx40(
            Button_default,
            {
              variant: "outline",
              size: "sm",
              iconRight: ChevronRight3,
              disabled: p >= pagine,
              onClick: () => onPageChange(p + 1),
              "aria-label": "Pagina successiva",
              className: "max-sm:min-h-11",
              children: "Successiva"
            }
          )
        ] })
      ]
    }
  );
}

// src/organisms/useSort.js
import { useCallback as useCallback7, useMemo as useMemo2, useState as useState17 } from "react";
function normalizza(v) {
  const x = v instanceof Date ? v.valueOf() : v;
  return typeof x === "number" && Number.isNaN(x) ? null : x;
}
var isNil = (v) => v === null || v === void 0;
function compare(a, b) {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), "it", {
    numeric: true,
    sensitivity: "base"
  });
}
function useSort(rows, { initial = null, accessors = {} } = {}) {
  const [sort, setSort] = useState17(initial);
  const toggle = useCallback7((key) => {
    setSort(
      (prev) => prev && prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }
    );
  }, []);
  const sorted = useMemo2(() => {
    if (!sort) return rows;
    const get = accessors[sort.key] || ((row) => row[sort.key]);
    const sign = sort.dir === "desc" ? -1 : 1;
    return [...rows].sort((ra, rb) => {
      const a = normalizza(get(ra));
      const b = normalizza(get(rb));
      if (isNil(a) && isNil(b)) return 0;
      if (isNil(a)) return 1;
      if (isNil(b)) return -1;
      return sign * compare(a, b);
    });
  }, [rows, sort]);
  return { sorted, sort, toggle };
}

// src/organisms/BarraInline.jsx
import { jsx as jsx41, jsxs as jsxs36 } from "react/jsx-runtime";
var valoreBarra = (c, row) => {
  const v = c.barValue ? c.barValue(row) : c.sortAccessor ? c.sortAccessor(row) : row[c.key];
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
var massimiBarre = (columns, rows) => Object.fromEntries(
  columns.filter((c) => c.bar).map((c) => [c.key, Math.max(0, ...rows.map((r2) => valoreBarra(c, r2)))])
);
function BarraInline({ value, max, children, className }) {
  const pct2 = max > 0 ? Math.min(Math.max(value / max, 0), 1) * 100 : 0;
  const larghezza = pct2 > 0 && pct2 < 2 ? 2 : pct2;
  return /* @__PURE__ */ jsxs36("div", { className: cn("flex items-center justify-end gap-2", className), children: [
    /* @__PURE__ */ jsx41(
      "div",
      {
        className: "h-1.5 min-w-[3rem] flex-1 overflow-hidden rounded-full bg-muted",
        "aria-hidden": true,
        "data-barra": "",
        children: /* @__PURE__ */ jsx41(
          "div",
          {
            className: "h-full rounded-full bg-primary/70 transition-all duration-300",
            style: { width: `${larghezza}%` }
          }
        )
      }
    ),
    /* @__PURE__ */ jsx41("span", { className: "shrink-0 tabular-nums", children })
  ] });
}

// src/organisms/DataTableCards.jsx
import { jsx as jsx42, jsxs as jsxs37 } from "react/jsx-runtime";
var INTERATTIVI = "a,button,input,textarea,select,[role=listbox],[role=option],[role=switch],[role=checkbox],[data-no-row-click]";
function valoreCella(colonna, riga, massimi) {
  const contenuto = colonna.cell ? colonna.cell(riga) : riga[colonna.key] ?? "";
  if (!colonna.bar) return contenuto;
  return /* @__PURE__ */ jsx42(BarraInline, { value: valoreBarra(colonna, riga), max: massimi[colonna.key], children: contenuto });
}
function DataTableCards({
  columns,
  rows,
  rowKey,
  onRowClick,
  massimi
}) {
  const gestisciClic = (event, riga) => {
    const hit = event.target.closest?.(INTERATTIVI);
    if (!hit || !event.currentTarget.contains(hit)) onRowClick(riga);
  };
  return /* @__PURE__ */ jsx42("div", { className: "space-y-3 p-3 sm:hidden", children: rows.map((riga) => /* @__PURE__ */ jsx42(
    Card,
    {
      role: onRowClick ? "button" : void 0,
      tabIndex: onRowClick ? 0 : void 0,
      onClick: onRowClick ? (event) => gestisciClic(event, riga) : void 0,
      onKeyDown: onRowClick ? (event) => {
        if ((event.key === "Enter" || event.key === " ") && event.target === event.currentTarget) {
          event.preventDefault();
          onRowClick(riga);
        }
      } : void 0,
      className: cn(
        "p-4",
        onRowClick && "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      ),
      children: /* @__PURE__ */ jsx42("dl", { className: "space-y-2", children: columns.map((colonna) => /* @__PURE__ */ jsxs37("div", { className: "grid grid-cols-2 gap-3 text-sm", children: [
        /* @__PURE__ */ jsx42("dt", { className: colonna.srOnly ? "sr-only" : "text-muted-foreground", children: colonna.header }),
        /* @__PURE__ */ jsx42("dd", { className: cn("min-w-0 text-right", colonna.srOnly && "col-span-2"), children: valoreCella(colonna, riga, massimi) })
      ] }, colonna.key)) })
    },
    rowKey(riga)
  )) });
}

// src/organisms/DataTableModifica.jsx
import { useEffect as useEffect14, useRef as useRef14, useState as useState18 } from "react";
import { Check as Check3, Pencil } from "lucide-react";
import { jsx as jsx43, jsxs as jsxs38 } from "react/jsx-runtime";
function BarraModifica({ attiva, onToggle, esito }) {
  return /* @__PURE__ */ jsxs38("div", { className: "flex items-center justify-between gap-3 border-b px-3 py-2", children: [
    /* @__PURE__ */ jsx43(
      "p",
      {
        role: "status",
        "aria-live": "polite",
        className: cn("min-h-4 text-xs", esito?.errore ? TESTO.danger : "text-muted-foreground"),
        children: esito?.testo ?? (attiva ? "Clic o Invio modifica, Tab e frecce spostano, Esc annulla." : "")
      }
    ),
    /* @__PURE__ */ jsx43(
      Button_default,
      {
        size: "sm",
        variant: attiva ? "primary" : "outline",
        icon: attiva ? Check3 : Pencil,
        "aria-pressed": attiva,
        onClick: onToggle,
        className: "shrink-0",
        children: attiva ? "Fine" : "Modifica tabella"
      }
    )
  ] });
}
function CellaModificabile({
  attiva,
  riga,
  col,
  valore: valore2,
  etichetta: etichetta2,
  numerico,
  className,
  onSave,
  onEsito,
  children,
  ...resto
}) {
  const [bozza, setBozza] = useState18(null);
  const [fase, setFase] = useState18(null);
  const td = useRef14(null);
  const chiuso = useRef14(true);
  const vivo = useRef14(true);
  const timer = useRef14(null);
  useEffect14(() => {
    vivo.current = true;
    return () => {
      vivo.current = false;
      clearTimeout(timer.current);
    };
  }, []);
  const attuale = String(valore2 ?? "");
  const muovi = (dr, dc) => {
    const corpo = td.current.closest("tbody");
    let prossima;
    if (dc) {
      const celle = [...corpo.querySelectorAll(`[data-riga="${riga}"][data-col]`)];
      prossima = celle[celle.indexOf(td.current) + dc];
    } else {
      prossima = corpo.querySelector(`[data-riga="${riga + dr}"][data-col="${col}"]`);
    }
    (prossima ?? td.current).focus();
  };
  const apri = (testo2) => {
    if (!attiva || fase?.nome === "salvo" || bozza !== null) return;
    chiuso.current = false;
    setBozza(testo2 ?? attuale);
  };
  const salva = (v) => {
    setFase({ nome: "salvo", testo: v });
    onEsito?.("Salvo\u2026");
    Promise.resolve().then(() => onSave(v)).then(
      () => {
        if (!vivo.current) return;
        setFase({ nome: "salvato" });
        onEsito?.(`Salvato: ${etichetta2}.`);
        timer.current = setTimeout(() => setFase(null), 1200);
      },
      (err) => {
        if (!vivo.current) return;
        setFase(null);
        onEsito?.(err?.message ? `Non salvato: ${err.message}` : "Non salvato, riprova.", true);
      }
    );
  };
  const conferma = (dr, dc, sposta) => {
    if (chiuso.current) return;
    chiuso.current = true;
    const v = bozza.trim();
    setBozza(null);
    if (v !== attuale) salva(v);
    if (sposta) muovi(dr, dc);
  };
  const tastoCella = (e) => {
    if (!attiva || bozza !== null || e.target !== e.currentTarget) return;
    const freccia = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (freccia) {
      e.preventDefault();
      muovi(freccia[0], freccia[1]);
    } else if (e.key === "Enter" || e.key === "F2") {
      e.preventDefault();
      e.stopPropagation();
      apri();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      apri(e.key);
    }
  };
  const tastoCampo = (e) => {
    e.stopPropagation();
    if (e.key === "Enter") {
      e.preventDefault();
      conferma(1, 0, true);
    } else if (e.key === "Tab") {
      e.preventDefault();
      conferma(0, e.shiftKey ? -1 : 1, true);
    } else if (e.key === "Escape") {
      e.preventDefault();
      chiuso.current = true;
      setBozza(null);
      td.current.focus();
      onEsito?.("Modifica annullata.");
    }
  };
  return /* @__PURE__ */ jsx43(
    "td",
    {
      ...resto,
      ref: td,
      tabIndex: attiva ? 0 : void 0,
      "data-riga": riga,
      "data-col": col,
      "data-no-row-click": attiva ? "" : void 0,
      "aria-busy": fase?.nome === "salvo" || void 0,
      onClick: () => apri(),
      onKeyDown: tastoCella,
      className: cn(
        className,
        "transition-colors duration-500",
        attiva && "cursor-cell focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-inset focus:ring-ring",
        bozza !== null && "!p-0 ring-2 ring-inset ring-ring",
        fase?.nome === "salvo" && "opacity-60",
        fase?.nome === "salvato" && "bg-success/20"
      ),
      children: bozza !== null ? /* @__PURE__ */ jsx43(
        "input",
        {
          autoFocus: true,
          "aria-label": etichetta2,
          value: bozza,
          inputMode: numerico ? "numeric" : void 0,
          onChange: (e) => setBozza(e.target.value),
          onBlur: () => conferma(0, 0, false),
          onClick: (e) => e.stopPropagation(),
          onKeyDown: tastoCampo,
          className: cn(
            "h-full w-full min-w-24 bg-background px-3 py-2.5 text-sm text-foreground outline-none focus-visible:outline-none",
            numerico && "text-right tabular-nums"
          )
        }
      ) : fase?.nome === "salvo" ? fase.testo : children
    }
  );
}

// src/organisms/DataTable.jsx
import { Fragment as Fragment6, jsx as jsx44, jsxs as jsxs39 } from "react/jsx-runtime";
var INTERATTIVI2 = "a,button,input,textarea,select,[role=listbox],[role=option],[role=switch],[role=checkbox],[data-no-row-click]";
var ALIGN = { left: "text-left", right: "text-right", center: "text-center" };
var JUSTIFY = {
  left: "justify-start",
  right: "justify-end",
  center: "justify-center"
};
var haAvvisatoSenzaCaption = false;
var ambienteNode2 = typeof process !== "undefined" ? process.env : void 0;
function SortIcon({ dir }) {
  const Icon = dir === "asc" ? ChevronUp : dir === "desc" ? ChevronDown2 : ChevronsUpDown;
  return /* @__PURE__ */ jsx44(Icon, { className: cn("h-3.5 w-3.5", !dir && "opacity-40"), "aria-hidden": true });
}
function DataTable({
  columns,
  rows,
  rowKey,
  onRowClick,
  loading = false,
  error,
  onRetry,
  empty,
  initialSort,
  dense = false,
  caption,
  pageSize,
  segnala,
  className,
  mobileCards = false,
  onCellSave
}) {
  const modificabile = Boolean(onCellSave) && columns.some((c) => c.editable);
  const [inModifica, setInModifica] = useState19(false);
  const [esito, setEsito] = useState19(null);
  useEffect15(() => {
    if (!caption && !haAvvisatoSenzaCaption && ambienteNode2 && ambienteNode2.NODE_ENV !== "production") {
      console.warn("DataTable richiede caption per essere accessibile.");
      haAvvisatoSenzaCaption = true;
    }
  }, [caption]);
  const accessors = {};
  columns.forEach((c) => {
    if (c.sortAccessor) accessors[c.key] = c.sortAccessor;
  });
  const { sorted, sort, toggle } = useSort(rows, {
    initial: initialSort,
    accessors
  });
  const [pagina, setPagina] = useState19(1);
  useEffect15(() => setPagina(1), [sort, rows.length]);
  const visibili = pageSize ? sorted.slice((pagina - 1) * pageSize, pagina * pageSize) : sorted;
  const pad = dense ? "px-3 py-1.5" : "px-3 py-2.5";
  const massimi = massimiBarre(columns, rows);
  let body;
  if (error !== void 0 && error !== null) {
    body = /* @__PURE__ */ jsx44(Alert, { tone: "danger", children: /* @__PURE__ */ jsxs39("div", { className: "space-y-3", children: [
      /* @__PURE__ */ jsx44("div", { children: error }),
      onRetry && /* @__PURE__ */ jsx44(Button_default, { onClick: onRetry, children: "Riprova" })
    ] }) });
  } else if (loading && rows.length === 0) {
    body = /* @__PURE__ */ jsx44("div", { className: "p-4", children: /* @__PURE__ */ jsx44(SkeletonTable, { rows: 5, cols: columns.length }) });
  } else if (rows.length === 0) {
    body = empty === void 0 ? /* @__PURE__ */ jsx44(EmptyState, { icon: Inbox, title: "Nessun dato" }) : typeof empty === "string" ? /* @__PURE__ */ jsx44("p", { className: "px-6 py-12 text-center text-sm text-muted-foreground", children: empty }) : empty;
  }
  return /* @__PURE__ */ jsxs39(Card, { className: cn("p-0", className), ...segnalaAttr(segnala), children: [
    body ? body : /* @__PURE__ */ jsxs39(Fragment6, { children: [
      modificabile && /* @__PURE__ */ jsx44(
        BarraModifica,
        {
          attiva: inModifica,
          esito,
          onToggle: () => {
            setInModifica((v) => !v);
            setEsito(null);
          }
        }
      ),
      /* @__PURE__ */ jsx44(
        TopScrollX,
        {
          ariaLabel: caption,
          className: mobileCards ? "hidden sm:block" : void 0,
          children: /* @__PURE__ */ jsxs39("table", { className: "w-full text-sm", "aria-busy": loading, children: [
            caption && /* @__PURE__ */ jsx44("caption", { className: "sr-only", children: caption }),
            /* @__PURE__ */ jsx44("thead", { className: "border-b bg-muted/50 font-medium text-muted-foreground", children: /* @__PURE__ */ jsx44("tr", { children: columns.map((c) => {
              const active = sort && sort.key === c.key ? sort.dir : null;
              const align = ALIGN[c.align] || ALIGN.left;
              return /* @__PURE__ */ jsx44(
                "th",
                {
                  scope: "col",
                  ...segnalaAttr(c.segnala),
                  style: c.width ? { width: c.width } : void 0,
                  "aria-sort": c.sortable ? active === "asc" ? "ascending" : active === "desc" ? "descending" : "none" : void 0,
                  className: cn(
                    pad,
                    "whitespace-nowrap font-medium",
                    align,
                    c.className
                  ),
                  children: c.sortable ? /* @__PURE__ */ jsxs39(
                    "button",
                    {
                      type: "button",
                      onClick: () => toggle(c.key),
                      className: cn(
                        "inline-flex items-center gap-1 rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        JUSTIFY[c.align] || JUSTIFY.left,
                        active && "text-foreground"
                      ),
                      children: [
                        c.header,
                        /* @__PURE__ */ jsx44(SortIcon, { dir: active })
                      ]
                    }
                  ) : c.srOnly ? /* @__PURE__ */ jsx44("span", { className: "sr-only", children: c.header }) : c.header
                },
                c.key
              );
            }) }) }),
            /* @__PURE__ */ jsx44("tbody", { className: "divide-y", children: visibili.map((row, ri) => /* @__PURE__ */ jsx44(
              "tr",
              {
                tabIndex: onRowClick ? 0 : void 0,
                onClick: onRowClick ? (e) => {
                  const hit = e.target.closest?.(INTERATTIVI2);
                  if (hit && e.currentTarget.contains(hit)) return;
                  onRowClick(row);
                } : void 0,
                onKeyDown: onRowClick ? (e) => {
                  if (e.key === "Enter" && e.target === e.currentTarget)
                    onRowClick(row);
                } : void 0,
                className: cn(
                  "transition-colors hover:bg-muted/40",
                  onRowClick && "cursor-pointer focus-visible:outline-none focus-visible:bg-muted/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                ),
                children: columns.map((c, ci) => {
                  const classe = cn(pad, ALIGN[c.align] || ALIGN.left, c.className);
                  const testo2 = c.cell ? c.cell(row) : row[c.key] ?? "";
                  const dentro = c.bar ? /* @__PURE__ */ jsx44(BarraInline, { value: valoreBarra(c, row), max: massimi[c.key], children: testo2 }) : testo2;
                  return modificabile && c.editable ? /* @__PURE__ */ jsx44(
                    CellaModificabile,
                    {
                      ...segnalaAttr(c.segnala),
                      attiva: inModifica,
                      riga: ri,
                      col: ci,
                      valore: c.editValue ? c.editValue(row) : row[c.key],
                      etichetta: `${typeof c.header === "string" ? c.header : c.key}, riga ${ri + 1}`,
                      numerico: c.editType === "number",
                      className: classe,
                      onSave: (value) => onCellSave({ row, key: c.key, value }),
                      onEsito: (testoEsito, errore) => setEsito({ testo: testoEsito, errore }),
                      children: dentro
                    },
                    c.key
                  ) : /* @__PURE__ */ jsx44("td", { ...segnalaAttr(c.segnala), className: classe, children: dentro }, c.key);
                })
              },
              rowKey(row)
            )) })
          ] })
        }
      ),
      mobileCards && /* @__PURE__ */ jsx44(
        DataTableCards,
        {
          columns,
          rows: visibili,
          rowKey,
          onRowClick,
          massimi
        }
      )
    ] }),
    pageSize && !body && /* @__PURE__ */ jsx44(
      Pagination,
      {
        page: pagina,
        pageSize,
        total: sorted.length,
        onPageChange: setPagina,
        className: "border-t px-4 py-2"
      }
    )
  ] });
}

// src/grafici/report/datiReport.js
var ND = "n.d.";
var METRICHE_CAMPAGNA = [
  {
    key: "forniture_attive",
    label: "Forniture attive",
    unita: "numero",
    meglio: "su",
    tono: 1,
    aiuto: "Forniture ancora attive dei beneficiari della campagna."
  },
  {
    key: "storni",
    label: "Storni",
    unita: "numero",
    meglio: "giu",
    tono: 4,
    aiuto: "Bonus stornati: la fornitura \xE8 cessata prima del termine."
  },
  {
    key: "maturati",
    label: "Maturati",
    unita: "numero",
    meglio: "su",
    tono: 3,
    aiuto: "Bonus maturati, cio\xE8 dovuti al beneficiario."
  },
  {
    key: "costo",
    label: "Costo",
    unita: "euro",
    meglio: "giu",
    aiuto: "Quanto \xE8 costata la campagna in bonus riconosciuti."
  },
  {
    key: "margine",
    label: "Margine",
    unita: "euro",
    meglio: "su",
    aiuto: "Il margine delle forniture della campagna."
  },
  {
    key: "guadagno_netto",
    label: "Guadagno netto",
    unita: "euro",
    meglio: "su",
    aiuto: "Margine meno costo: quanto ha reso davvero la campagna."
  }
];
var RE_EURO = /^(bonus_|costo|margine|importo|guadagno|ricavo)/;
var vuoto = (v) => v === null || v === void 0 || typeof v === "number" && Number.isNaN(v);
function numero(v) {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)))
    return Number(v);
  return null;
}
function etichetta(codice) {
  if (!codice) return "";
  const s = String(codice).replace(/_/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}
var normalizzaCampagne = (campagne = []) => campagne.map(
  (c) => typeof c === "string" ? { id: c, label: etichetta(c) } : {
    id: c.id ?? c.codice,
    label: c.label ?? c.nome ?? etichetta(c.id ?? c.codice)
  }
);
function formatta(v, unita = "numero", { centesimi = false } = {}) {
  if (vuoto(v)) return ND;
  const n = numero(v);
  if (n === null) {
    if (typeof v === "boolean") return v ? "s\xEC" : "no";
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return formatData(`${v}T12:00:00Z`);
    return String(v);
  }
  if (unita === "euro")
    return formatNumero(n, {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: centesimi ? 2 : 0,
      minimumFractionDigits: centesimi ? 2 : 0
    });
  return formatNumero(n);
}
function unisciPerGiorno(righe = []) {
  const perGiorno = /* @__PURE__ */ new Map();
  for (const r2 of righe) {
    const k = String(r2.data_riferimento).slice(0, 10);
    const prima = perGiorno.get(k);
    if (!prima) {
      perGiorno.set(k, {
        ...r2,
        data_riferimento: k,
        indicatori: { ...r2.indicatori }
      });
      continue;
    }
    for (const { key } of METRICHE_CAMPAGNA)
      if (vuoto(prima[key]) && !vuoto(r2[key])) prima[key] = r2[key];
    prima.indicatori = { ...r2.indicatori, ...prima.indicatori };
    prima.mensile = Boolean(prima.mensile || r2.mensile);
  }
  return [...perGiorno.values()].sort(
    (a, b) => a.data_riferimento.localeCompare(b.data_riferimento)
  );
}
function voci(giorni, { metriche = METRICHE_CAMPAGNA, etichette = {}, formati = {} } = {}) {
  const viste = /* @__PURE__ */ new Map();
  for (const g of giorni)
    for (const [k, v] of Object.entries(g.indicatori ?? {})) {
      const numerico = numero(v) !== null;
      viste.set(k, (viste.get(k) ?? false) || numerico);
    }
  const indicatori = [...viste].map(([k, numerico]) => ({
    key: `indicatori.${k}`,
    label: etichette[k] ?? etichetta(k),
    unita: numerico ? formati[k] ?? (RE_EURO.test(k) ? "euro" : "numero") : "testo",
    indicatore: true,
    leggi: (g) => g.indicatori?.[k] ?? null
  }));
  return [
    ...metriche.map((m) => ({ ...m, leggi: (g) => g[m.key] ?? null })),
    ...indicatori
  ];
}
function ultimaFoto(giorni, elenco) {
  const ultima = giorni.at(-1);
  if (!ultima) return null;
  const riferimento = [...giorni].reverse().find((g) => g.mensile && g.data_riferimento < ultima.data_riferimento) ?? null;
  const delta = {};
  for (const v of elenco) {
    if (v.unita === "testo" || !riferimento) continue;
    const a = numero(v.leggi(ultima));
    const b = numero(v.leggi(riferimento));
    if (a !== null && b !== null) delta[v.key] = a - b;
  }
  return { ultima, riferimento, delta };
}
var filtra = (giorni, { dal, al } = {}) => giorni.filter(
  (g) => (!dal || g.data_riferimento >= dal) && (!al || g.data_riferimento <= al)
);
function perPeriodo(giorni, granularita2 = "mese") {
  const ultimo = /* @__PURE__ */ new Map();
  for (const g of giorni)
    ultimo.set(periodOf(g.data_riferimento, granularita2), g);
  return [...ultimo].map(([key, riga]) => ({ key, riga }));
}
var serieAndamento = (periodi, elenco) => elenco.map((v, i) => {
  const valori = {};
  for (const p of periodi) {
    const n = numero(v.leggi(p.riga));
    if (n !== null) valori[p.key] = n;
  }
  return { id: v.key, label: v.label, valori, tono: v.tono ?? i + 1 };
});
function variazioni(periodi, elenco) {
  return elenco.filter((v) => v.unita !== "testo").map((v) => {
    const valori = {};
    periodi.forEach((p, i) => {
      const a = numero(v.leggi(p.riga));
      const b = i > 0 ? numero(v.leggi(periodi[i - 1].riga)) : null;
      valori[p.key] = a !== null && b !== null ? a - b : null;
    });
    return {
      id: v.key,
      label: v.label,
      valori,
      format: (n) => (n > 0 ? "+" : "") + formatta(n, v.unita)
    };
  });
}
function andamentoVoce(giorni, voce, n = 12) {
  return perPeriodo(giorni, "mese").map((p) => numero(voce.leggi(p.riga))).filter((x) => x !== null).slice(-n);
}
function prossimaFotoMensile(data) {
  const d = /* @__PURE__ */ new Date(`${String(data).slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return "";
  const m = (d.getUTCMonth() + 1) % 12;
  return `1/${m + 1}`;
}
var situazioneAl = (riga) => riga ? `Situazione al ${formatData(`${riga.data_riferimento}T12:00:00Z`)}` : "Situazione";

// src/grafici/report/StoricoCampagna.jsx
import { Fragment as Fragment7, jsx as jsx45, jsxs as jsxs40 } from "react/jsx-runtime";
function colonneStorico(elenco) {
  return [
    {
      key: "data_riferimento",
      header: "Data",
      sortable: true,
      cell: (r2) => formatData(`${r2.data_riferimento}T12:00:00Z`),
      csv: (r2) => r2.data_riferimento,
      className: "whitespace-nowrap"
    },
    {
      key: "mensile",
      header: "Foto",
      cell: (r2) => r2.mensile ? /* @__PURE__ */ jsx45(Badge, { tone: "primary", children: "mensile" }) : /* @__PURE__ */ jsx45("span", { className: "text-muted-foreground", children: "giornaliera" }),
      csv: (r2) => r2.mensile ? "mensile" : "giornaliera"
    },
    ...elenco.map((v) => {
      const n = (r2) => numero(v.leggi(r2));
      return {
        key: v.key,
        header: v.label,
        align: v.unita === "testo" ? "left" : "right",
        sortable: true,
        sortAccessor: v.unita === "testo" ? (r2) => v.leggi(r2) : n,
        // Bars only where a length means something: non-negative headline counts and costs.
        bar: !v.indicatore && v.key !== "margine" && v.key !== "guadagno_netto",
        barValue: (r2) => n(r2) ?? 0,
        cell: (r2) => formatta(v.leggi(r2), v.unita),
        csv: (r2) => v.unita === "testo" ? v.leggi(r2) : n(r2),
        className: "whitespace-nowrap"
      };
    })
  ];
}
function StoricoCampagna({
  righe = [],
  colonne: colonne2,
  soloMensili,
  onSoloMensili,
  nomeFile = "storico_campagna",
  pageSize = 10
}) {
  return /* @__PURE__ */ jsx45(
    Section,
    {
      title: "Storico delle foto",
      description: "Una riga per foto: lo stato della campagna in quel giorno. Clicca un'intestazione per ordinare.",
      actions: /* @__PURE__ */ jsxs40(Fragment7, { children: [
        /* @__PURE__ */ jsx45(Toggle, { checked: soloMensili, onChange: onSoloMensili, label: "Solo foto mensili" }),
        /* @__PURE__ */ jsx45(PulsanteEsportaCsv, { nomeFile, rows: righe, columns: colonne2 })
      ] }),
      children: /* @__PURE__ */ jsx45(
        DataTable,
        {
          columns: colonne2,
          rows: righe,
          rowKey: (r2) => r2.data_riferimento,
          initialSort: { key: "data_riferimento", dir: "desc" },
          pageSize,
          dense: true,
          caption: "Storico delle foto della campagna",
          empty: soloMensili ? "Nessuna foto mensile nel periodo: togli \xABSolo foto mensili\xBB per vedere quelle giornaliere." : "Nessuna foto nel periodo"
        }
      )
    }
  );
}

// src/grafici/report/TesseraKpi.jsx
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

// src/molecules/InfoTip.jsx
import { HelpCircle } from "lucide-react";
import { jsx as jsx46 } from "react/jsx-runtime";
var LONG = 40;
function InfoTip({
  children,
  label = "Maggiori informazioni",
  side = "top",
  wide
}) {
  const long = wide ?? (typeof children === "string" && children.length > LONG);
  return /* @__PURE__ */ jsx46(Tooltip3, { content: children, side, wide: long, children: /* @__PURE__ */ jsx46(
    "button",
    {
      type: "button",
      "aria-label": label,
      className: "inline-flex h-5 w-5 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      children: /* @__PURE__ */ jsx46(HelpCircle, { className: "h-4 w-4", "aria-hidden": true })
    }
  ) });
}

// src/grafici/report/TesseraKpi.jsx
import { jsx as jsx47, jsxs as jsxs41 } from "react/jsx-runtime";
function TesseraKpi({
  label,
  valore: valore2,
  aiuto,
  delta,
  deltaTesto,
  deltaNota,
  meglio,
  andamento,
  tono,
  loading = false,
  collapseId,
  notCollapsible,
  className
}) {
  const su = delta > 0;
  const giu = delta < 0;
  const buono = meglio && (su || giu) ? meglio === "su" === su : null;
  const Freccia = giu ? ArrowDownRight : ArrowUpRight;
  return /* @__PURE__ */ jsxs41(
    Card,
    {
      className: cn("flex min-h-[8.5rem] flex-col p-4 data-[collapsed=true]:min-h-0", className),
      collapseId,
      notCollapsible,
      children: [
        /* @__PURE__ */ jsx47(CardHeader, { className: "items-center gap-2 p-0", children: /* @__PURE__ */ jsxs41("div", { className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsx47(
            CardTitle,
            {
              className: "truncate text-xs font-medium uppercase leading-normal tracking-wide text-muted-foreground",
              title: label,
              children: label
            }
          ),
          aiuto && /* @__PURE__ */ jsx47(InfoTip, { children: aiuto })
        ] }) }),
        loading ? /* @__PURE__ */ jsx47(Skeleton, { className: "mt-2 h-7 w-24" }) : /* @__PURE__ */ jsx47(
          "p",
          {
            className: cn(
              "mt-1 truncate text-2xl font-semibold tabular-nums tracking-tight",
              tono && TESTO[tono]
            ),
            children: valore2
          }
        ),
        /* @__PURE__ */ jsxs41("div", { className: "mt-auto flex items-end justify-between gap-2 pt-2", children: [
          /* @__PURE__ */ jsxs41("div", { className: "min-w-0 text-xs", children: [
            !loading && deltaTesto ? /* @__PURE__ */ jsxs41(
              "span",
              {
                className: cn(
                  "inline-flex items-center gap-0.5 font-medium tabular-nums",
                  buono === true && TESTO.success,
                  buono === false && TESTO.danger,
                  buono === null && "text-muted-foreground"
                ),
                children: [
                  (su || giu) && /* @__PURE__ */ jsx47(Freccia, { className: "h-3.5 w-3.5", "aria-hidden": true }),
                  deltaTesto
                ]
              }
            ) : null,
            !loading && deltaNota && /* @__PURE__ */ jsx47("span", { className: "block truncate text-muted-foreground", children: deltaNota })
          ] }),
          /* @__PURE__ */ jsx47(
            Sparkline,
            {
              valori: andamento,
              titolo: andamento?.length > 1 ? `Andamento di ${label}` : void 0
            }
          )
        ] })
      ]
    }
  );
}

// src/organisms/MatriceCalore.jsx
import { Inbox as Inbox2 } from "lucide-react";
import { Fragment as Fragment8, jsx as jsx48, jsxs as jsxs42 } from "react/jsx-runtime";
var num2 = (v) => Number.isFinite(Number(v)) ? Number(v) : 0;
var somma = (xs) => xs.reduce((a, b) => a + b, 0);
var percento2 = (v) => formatNumero(v, { style: "percent", maximumFractionDigits: 1 });
var colonne = (periodi) => periodi.map(
  (p) => typeof p === "string" ? { key: p, label: periodLabel(p, { breve: true }), parziale: false } : { label: periodLabel(p.key, { breve: true }), ...p }
);
function intensita(valore2, massimo) {
  if (!(massimo > 0) || !(valore2 > 0)) return 0;
  return Math.sqrt(Math.min(valore2 / massimo, 1));
}
var ALFA_MASSIMA = 0.8;
function Cella({ valore: valore2, massimo, format, nd }) {
  const mancante = nd !== void 0 && (valore2 === null || valore2 === void 0);
  const t = mancante ? 0 : intensita(valore2, massimo);
  const alfa = t > 0 ? 0.08 + (ALFA_MASSIMA - 0.08) * t : 0;
  return /* @__PURE__ */ jsx48(
    "td",
    {
      className: "px-3 py-2 text-right tabular-nums text-foreground transition-colors",
      style: alfa ? { backgroundColor: `hsl(var(--primary) / ${alfa.toFixed(3)})` } : void 0,
      "data-intensita": t.toFixed(3),
      children: mancante ? /* @__PURE__ */ jsx48("span", { className: "text-muted-foreground", children: nd }) : valore2 || nd !== void 0 && valore2 === 0 ? format(valore2) : /* @__PURE__ */ jsx48("span", { className: "text-muted-foreground", children: "\u2013" })
    }
  );
}
function MatriceCalore({
  righe = [],
  periodi = [],
  onRigaClick,
  formatValore = formatNumero,
  etichettaRighe = "Voce",
  totale = true,
  quota = true,
  rigaTotali = true,
  caption,
  scala = "globale",
  nd,
  empty = "Nessun dato nel periodo",
  segnala,
  className
}) {
  const cols = colonne(periodi);
  const grezzo = (r2, k) => {
    const v = r2.valori?.[k];
    return nd !== void 0 && (v === null || v === void 0) ? null : num2(v);
  };
  const valore2 = (r2, k) => num2(r2.valori?.[k]);
  const totaliRiga = righe.map((r2) => somma(cols.map((c) => valore2(r2, c.key))));
  const totaliColonna = cols.map(
    (c) => somma(righe.map((r2) => valore2(r2, c.key)))
  );
  const generale = somma(totaliRiga);
  const massimoDi = (rs) => Math.max(0, ...rs.flatMap((r2) => cols.map((c) => valore2(r2, c.key))));
  const massimo = massimoDi(righe);
  const massimoRiga = (r2) => scala === "riga" ? massimoDi([r2]) : massimo;
  const parziali = cols.some((c) => c.parziale);
  const intest = "px-3 py-2 font-medium whitespace-nowrap";
  if (righe.length === 0 || cols.length === 0)
    return /* @__PURE__ */ jsx48(Card, { className: cn("p-0", className), ...segnalaAttr(segnala), children: /* @__PURE__ */ jsx48(EmptyState, { icon: Inbox2, title: empty }) });
  return /* @__PURE__ */ jsxs42(Card, { className: cn("p-0", className), ...segnalaAttr(segnala), children: [
    /* @__PURE__ */ jsx48(TopScrollX, { ariaLabel: caption || etichettaRighe, className: "scrollbar-thin", children: /* @__PURE__ */ jsxs42("table", { className: "w-full text-sm", children: [
      caption && /* @__PURE__ */ jsx48("caption", { className: "sr-only", children: caption }),
      /* @__PURE__ */ jsx48("thead", { className: "border-b bg-muted/50 text-muted-foreground", children: /* @__PURE__ */ jsxs42("tr", { children: [
        /* @__PURE__ */ jsx48(
          "th",
          {
            scope: "col",
            className: cn(intest, "sticky left-0 bg-card text-left"),
            children: etichettaRighe
          }
        ),
        cols.map((c) => /* @__PURE__ */ jsxs42(
          "th",
          {
            scope: "col",
            className: cn(intest, "text-right"),
            title: c.parziale ? "Periodo parziale" : void 0,
            children: [
              c.label,
              c.parziale && /* @__PURE__ */ jsxs42(Fragment8, { children: [
                /* @__PURE__ */ jsx48("span", { "aria-hidden": true, children: "*" }),
                /* @__PURE__ */ jsx48("span", { className: "sr-only", children: " (parziale)" })
              ] })
            ]
          },
          c.key
        )),
        totale && /* @__PURE__ */ jsx48("th", { scope: "col", className: cn(intest, "text-right"), children: "Totale" }),
        quota && /* @__PURE__ */ jsx48("th", { scope: "col", className: cn(intest, "text-right"), children: "Quota" })
      ] }) }),
      /* @__PURE__ */ jsx48("tbody", { className: "divide-y", children: righe.map((r2, i) => /* @__PURE__ */ jsxs42(
        "tr",
        {
          tabIndex: onRigaClick ? 0 : void 0,
          onClick: onRigaClick ? () => onRigaClick(r2) : void 0,
          onKeyDown: onRigaClick ? (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onRigaClick(r2);
            }
          } : void 0,
          className: cn(
            onRigaClick && "cursor-pointer hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          ),
          children: [
            /* @__PURE__ */ jsx48(
              "th",
              {
                scope: "row",
                className: "sticky left-0 bg-card px-3 py-2 text-left font-medium",
                children: r2.label
              }
            ),
            cols.map((c) => /* @__PURE__ */ jsx48(
              Cella,
              {
                valore: grezzo(r2, c.key),
                massimo: massimoRiga(r2),
                format: r2.format ?? formatValore,
                nd
              },
              c.key
            )),
            totale && /* @__PURE__ */ jsx48("td", { className: "px-3 py-2 text-right font-semibold tabular-nums", children: (r2.format ?? formatValore)(totaliRiga[i]) }),
            quota && /* @__PURE__ */ jsx48("td", { className: "px-3 py-2 text-right tabular-nums text-muted-foreground", children: generale > 0 ? percento2(totaliRiga[i] / generale) : "\u2013" })
          ]
        },
        r2.id ?? r2.label
      )) }),
      rigaTotali && /* @__PURE__ */ jsx48("tfoot", { className: "border-t-2 bg-muted/30 font-semibold", children: /* @__PURE__ */ jsxs42("tr", { children: [
        /* @__PURE__ */ jsx48(
          "th",
          {
            scope: "row",
            className: "sticky left-0 bg-card px-3 py-2 text-left",
            children: "Totale"
          }
        ),
        totaliColonna.map((t, i) => /* @__PURE__ */ jsx48(
          "td",
          {
            className: "px-3 py-2 text-right tabular-nums",
            children: formatValore(t)
          },
          cols[i].key
        )),
        totale && /* @__PURE__ */ jsx48("td", { className: "px-3 py-2 text-right tabular-nums", children: formatValore(generale) }),
        quota && /* @__PURE__ */ jsx48("td", { className: "px-3 py-2 text-right tabular-nums text-muted-foreground", children: generale > 0 ? percento2(1) : "\u2013" })
      ] }) })
    ] }) }),
    parziali && /* @__PURE__ */ jsx48("p", { className: "border-t px-4 py-2 text-xs text-muted-foreground", children: "* periodo parziale: il filtro lo taglia o non \xE8 ancora chiuso" })
  ] });
}

// src/grafici/report/VariazioniCampagna.jsx
import { jsx as jsx49, jsxs as jsxs43 } from "react/jsx-runtime";
var PERIODI_MATRICE = 3;
function VariazioniCampagna({ righe = [], periodi = [] }) {
  if (periodi.length < PERIODI_MATRICE)
    return /* @__PURE__ */ jsxs43("p", { className: "text-sm text-muted-foreground", children: [
      "La matrice delle variazioni compare con almeno ",
      PERIODI_MATRICE,
      " periodi."
    ] });
  return /* @__PURE__ */ jsx49(
    MatriceCalore,
    {
      righe,
      periodi,
      etichettaRighe: "Indicatore",
      caption: "Variazioni per periodo e indicatore",
      scala: "riga",
      nd: ND,
      quota: false,
      rigaTotali: false
    }
  );
}

// src/grafici/PaginaReportCampagna.jsx
import { jsx as jsx50, jsxs as jsxs44 } from "react/jsx-runtime";
var NESSUNA = [];
var IMPILATE = ["forniture_attive", "maturati", "storni"];
var giornoIt = (iso) => formatData(`${iso}T12:00:00Z`);
function PaginaReportCampagna({
  campagne = NESSUNA,
  campagna: campagnaControllata,
  onCampagnaChange,
  righe = NESSUNA,
  caricando = false,
  errore,
  descrizione = "I numeri della campagna, fotografati ogni notte. Solo lettura.",
  etichetteIndicatori,
  formatiIndicatori,
  azioni,
  filtriIniziali = FILTRI_VUOTI,
  oggi
}) {
  const elenco = useMemo3(() => normalizzaCampagne(campagne), [campagne]);
  const [sceltaInterna, setSceltaInterna] = useState20(null);
  const campagna = campagnaControllata ?? sceltaInterna ?? elenco[0]?.id ?? null;
  const scegli = (id) => onCampagnaChange ? onCampagnaChange(id) : setSceltaInterna(id);
  const nome = elenco.find((c) => c.id === campagna)?.label ?? "Report campagna";
  const [filtri, setFiltri] = useState20({ ...FILTRI_VUOTI, ...filtriIniziali });
  const [soloMensili, setSoloMensili] = useState20(null);
  const giorni = useMemo3(
    () => unisciPerGiorno(
      righe.filter(
        (r2) => !r2.campagna || !campagna || r2.campagna === campagna
      )
    ),
    [righe, campagna]
  );
  const tutte = useMemo3(
    () => voci(giorni, {
      etichette: etichetteIndicatori,
      formati: formatiIndicatori
    }),
    [giorni, etichetteIndicatori, formatiIndicatori]
  );
  const foto = useMemo3(() => ultimaFoto(giorni, tutte), [giorni, tutte]);
  const filtrati = useMemo3(() => filtra(giorni, filtri), [giorni, filtri]);
  const periodi = useMemo3(() => {
    const opz = { from: filtri.dal, to: filtri.al, now: oggi ?? /* @__PURE__ */ new Date() };
    return perPeriodo(filtrati, filtri.granularita).map((p) => ({
      ...p,
      parziale: isPartial(p.key, opz)
    }));
  }, [filtrati, filtri, oggi]);
  const impilate = tutte.filter((v) => IMPILATE.includes(v.key));
  const matrice = useMemo3(() => variazioni(periodi, tutte), [periodi, tutte]);
  const ciSonoMensili = filtrati.some((g) => g.mensile);
  const mensili = soloMensili ?? ciSonoMensili;
  const storico = useMemo3(
    () => mensili ? filtrati.filter((g) => g.mensile) : filtrati,
    [filtrati, mensili]
  );
  const colonne2 = useMemo3(() => colonneStorico(tutte), [tutte]);
  const ultima = foto?.ultima;
  const rif = foto?.riferimento;
  const prossima = ultima ? prossimaFotoMensile(ultima.data_riferimento) : "";
  const inCostruzione = `Storico in costruzione, ${giorni.some((g) => g.mensile) ? "prossima" : "prima"} foto mensile il ${prossima}.`;
  const intestazione = /* @__PURE__ */ jsx50(
    IntestazioneCampagna,
    {
      campagne: elenco,
      campagna,
      onCampagnaChange: scegli,
      titolo: nome,
      situazione: ultima ? situazioneAl(ultima) : void 0,
      descrizione,
      meta: rif ? `Variazioni rispetto all'ultima foto mensile, del ${giornoIt(rif.data_riferimento)}.` : void 0,
      azioni
    }
  );
  if (!caricando && !errore && giorni.length === 0)
    return /* @__PURE__ */ jsxs44("div", { className: "space-y-6", children: [
      intestazione,
      /* @__PURE__ */ jsx50(
        EmptyState,
        {
          icon: BarChart32,
          title: "Nessuna foto ancora",
          description: "Le foto della campagna arrivano ogni notte: la prima compare il giorno dopo l'avvio."
        }
      )
    ] });
  return /* @__PURE__ */ jsxs44("div", { className: "space-y-8", children: [
    intestazione,
    errore && /* @__PURE__ */ jsx50(Alert, { tone: "danger", title: "Report non disponibile", children: errore }),
    /* @__PURE__ */ jsx50(
      "section",
      {
        "aria-label": "Indicatori",
        className: "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
        children: (caricando && !ultima ? METRICHE_CAMPAGNA : tutte).map((v) => {
          const d = foto?.delta?.[v.key];
          const valore2 = ultima ? v.leggi(ultima) : null;
          const negativo = v.key === "guadagno_netto" && Number(valore2) < 0;
          return /* @__PURE__ */ jsx50(
            TesseraKpi,
            {
              label: v.label,
              aiuto: v.aiuto,
              loading: caricando && !ultima,
              valore: formatta(valore2, v.unita),
              tono: negativo ? "danger" : void 0,
              delta: d,
              meglio: v.meglio,
              deltaTesto: d === void 0 ? void 0 : `${d > 0 ? "+" : ""}${formatta(d, v.unita)}`,
              deltaNota: d === void 0 ? v.unita === "testo" ? void 0 : "senza confronto" : `dal ${giornoIt(rif.data_riferimento)}`,
              andamento: v.unita === "testo" || !v.leggi ? [] : andamentoVoce(giorni, v)
            },
            v.key
          );
        })
      }
    ),
    /* @__PURE__ */ jsx50(
      FiltriReport,
      {
        value: filtri,
        onChange: setFiltri,
        predefinito: { ...FILTRI_VUOTI, ...filtriIniziali }
      }
    ),
    /* @__PURE__ */ jsx50(
      Section,
      {
        title: "Andamento",
        description: "Una barra per periodo: lo stato all'ultima foto del periodo, non una somma. * = periodo non ancora chiuso o tagliato dal filtro.",
        children: /* @__PURE__ */ jsx50(
          AndamentoCampagna,
          {
            periodi,
            serie: serieAndamento(periodi, impilate),
            inCostruzione,
            titolo: `Andamento di ${nome}`
          }
        )
      }
    ),
    /* @__PURE__ */ jsx50(
      StoricoCampagna,
      {
        righe: storico,
        colonne: colonne2,
        soloMensili: mensili,
        onSoloMensili: setSoloMensili,
        nomeFile: `report_${campagna ?? "campagna"}`
      }
    ),
    /* @__PURE__ */ jsx50(
      Section,
      {
        title: "Variazioni per periodo",
        description: "Di quanto \xE8 cambiato ogni indicatore rispetto alla foto del periodo prima; il colore \xE8 proporzionale al valore della riga. Totale = variazione netta nell'intervallo.",
        children: /* @__PURE__ */ jsx50(VariazioniCampagna, { righe: matrice, periodi })
      }
    )
  ] });
}
export {
  AndamentoCampagna,
  BandeAndamento,
  FILTRI_VUOTI,
  FiltriReport,
  GraficoBarre,
  GraficoPeriodo,
  Imbuto,
  IntestazioneCampagna,
  METRICHE_CAMPAGNA,
  MiniBarre,
  MiniCiambella,
  MiniLinea,
  ND,
  PERIODI_MATRICE,
  PaginaReportCampagna,
  RighePerVoce,
  SERIE_TEMA,
  SaldoPerPeriodo,
  Sparkline,
  StoricoCampagna,
  TesseraKpi,
  TortaQuote,
  VariazioniCampagna,
  colonneStorico,
  coloreSerie,
  coloriTema,
  conSegno,
  configGraficoBarre,
  configGraficoPeriodo,
  formatta as formattaReport,
  movimentoRidotto2 as movimentoRidotto,
  normalizzaPeriodi,
  saldoPeriodi,
  ultimaFoto,
  unisciPerGiorno,
  variazioni as variazioniReport,
  voci as vociReport
};
