const { styleText } = require("node:util");

const axeCore = require("axe-core");
const merge = require("lodash.merge");
const { printReceived, matcherHint } = require("jest-matcher-utils");

const AXE_RULES_COLOR = axeCore.getRules(["cat.color"]);

/**
 * Converts a HTML string or HTML element to a mounted HTML element.
 * @param {Element | string} a HTML element or a HTML string
 * @returns {[Element, function]} a HTML element and a function to restore the document
 */
function mount(html) {
  if (isHTMLElement(html)) {
    if (document.body.contains(html)) {
      return [html, () => undefined];
    }

    html = html.outerHTML;
  }

  if (isHTMLString(html)) {
    const originalHTML = document.body.innerHTML;
    const restore = () => {
      document.body.innerHTML = originalHTML;
    };

    document.body.innerHTML = html;
    return [document.body, restore];
  }

  if (typeof html === "string") {
    throw new Error(`html parameter ("${html}") has no elements`);
  }

  throw new Error(`html parameter should be an HTML string or an HTML element`);
}

/**
 * Resolves a CSS selector string relative to the mounted root element.
 * @param {string} selector CSS selector string
 * @param {Element} element mounted root element
 * @returns {Element[]} matching elements within or equal to element
 */
function scopeSelector(selector, element) {
  const matches = Array.from(element.querySelectorAll(selector));
  if (typeof element.matches === "function" && element.matches(selector)) {
    matches.unshift(element);
  }
  return matches;
}

/**
 * Scopes string selectors in an axe context include value to the mounted element.
 * Non-string selectors (DOM nodes, NodeLists, frame selectors, labelled selectors)
 * are preserved as-is.
 * @param {*} include axe-core context include value
 * @param {Element} element mounted root element
 * @returns {*} scoped include value
 */
function scopeInclude(include, element) {
  if (typeof include === "string") {
    return scopeSelector(include, element);
  }

  if (Array.isArray(include)) {
    return include.flatMap((selector) =>
      typeof selector === "string"
        ? scopeSelector(selector, element)
        : [selector],
    );
  }

  return include;
}

/**
 * Builds the axe-core context argument from the mounted element and optional context overrides.
 * @param {Element} element mounted root element
 * @param {object} [runnerContext] default context from configureAxe
 * @param {object} [additionalContext] per-call context override
 * @returns {Element | object} context argument for axe-core#run
 */
function resolveContext(element, runnerContext, additionalContext) {
  if (!runnerContext && !additionalContext) {
    return element;
  }

  const context = { ...runnerContext, ...additionalContext };
  if (context.include === undefined) {
    return { ...context, include: [element] };
  }

  const include = scopeInclude(context.include, element);
  if (Array.isArray(include) && include.length === 0) {
    throw new Error("No elements found for include in page Context");
  }

  return { ...context, include };
}

/**
 * Small wrapper for axe-core#run that enables promises (required for Jest),
 * default options and injects html to be tested
 * @param {object} [options] default options to use in all instances
 * @param {object} [options.globalOptions] Global axe-core configuration (See https://github.com/dequelabs/axe-core/blob/develop/doc/API.md#api-name-axeconfigure)
 * @param {object} [options.context] Default axe-core context configuration (include/exclude) (See https://github.com/dequelabs/axe-core/blob/develop/doc/API.md#context-parameter)
 * @param {object} [options.*] Any other property will be passed as the runner configuration (See https://github.com/dequelabs/axe-core/blob/develop/doc/API.md#options-parameter)
 * @returns {function} returns instance of axe
 */
function configureAxe(options = {}) {
  const {
    globalOptions = {},
    context: runnerContext,
    ...runnerOptions
  } = options;

  // Set the global configuration for axe-core
  // https://github.com/dequelabs/axe-core/blob/develop/doc/API.md#api-name-axeconfigure
  const { rules = [], ...otherGlobalOptions } = globalOptions;

  // Color contrast checking doesnt work in a jsdom environment.
  // So we need to identify them and disable them by default.
  const defaultRules = AXE_RULES_COLOR.map(({ ruleId: id }) => ({
    id,
    enabled: false,
  }));

  axeCore.configure({
    rules: [...defaultRules, ...rules],
    ...otherGlobalOptions,
  });

  /**
   * Small wrapper for axe-core#run that enables promises (required for Jest),
   * default options and injects html to be tested
   * @param {string} html requires a html string to be injected into the body
   * @param {object} [additionalOptions] aXe options to merge with default options
   * @param {object} [additionalOptions.context] axe-core context configuration (include/exclude) to scope the run
   * @returns {promise} returns promise that will resolve with axe-core#run results object
   */
  return function axe(html, additionalOptions = {}) {
    const { context: additionalContext, ...callOptions } =
      additionalOptions ?? {};
    const [element, restore] = mount(html);
    const options = merge({}, runnerOptions, callOptions);

    return new Promise((resolve, reject) => {
      try {
        const context = resolveContext(
          element,
          runnerContext,
          additionalContext,
        );
        axeCore.run(context, options, (err, results) => {
          restore();
          if (err) reject(err);
          resolve(results);
        });
      } catch (err) {
        restore();
        reject(err);
      }
    });
  };
}

/**
 * Checks if the HTML parameter provided is a HTML element.
 * @param {Element} a HTML element or a HTML string
 * @returns {boolean} true or false
 */
function isHTMLElement(html) {
  return !!html && typeof html === "object" && typeof html.tagName === "string";
}

/**
 * Checks that the HTML parameter provided is a string that contains HTML.
 * @param {string} a HTML element or a HTML string
 * @returns {boolean} true or false
 */
function isHTMLString(html) {
  return typeof html === "string" && /(<([^>]+)>)/i.test(html);
}

/**
 * Filters all violations by user impact
 * @param {object} violations result of the accessibilty check by axe
 * @param {array} impactLevels defines which impact level should be considered (e.g ['critical'])
 * The level of impact can be "minor", "moderate", "serious", or "critical".
 * @returns {object} violations filtered by impact level
 */
function filterViolations(violations, impactLevels) {
  if (impactLevels && impactLevels.length > 0) {
    return violations.filter((v) => impactLevels.includes(v.impact));
  }
  return violations;
}

/**
 * Custom Jest expect matcher, that can check aXe results for violations.
 * @param {object} object requires an instance of aXe's results object
 * (https://github.com/dequelabs/axe-core/blob/develop-2x/doc/API.md#results-object)
 * @returns {object} returns Jest matcher object
 */
const toHaveNoViolations = {
  toHaveNoViolations(results) {
    if (typeof results.violations === "undefined") {
      throw new Error(
        "Unexpected aXe results object. No violations property found.\nDid you change the `reporter` in your aXe configuration?",
      );
    }

    const violations = filterViolations(
      results.violations,
      results.toolOptions ? results.toolOptions.impactLevels : [],
    );

    const reporter = (violations) => {
      if (violations.length === 0) {
        return [];
      }

      const lineBreak = "\n\n";
      const horizontalLine = "\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500";

      return violations
        .map((violation) => {
          const errorBody = violation.nodes
            .map((node) => {
              const selector = node.target.join(", ");
              const expectedText =
                `Expected the HTML found at $('${selector}') to have no violations:` +
                lineBreak;
              return (
                expectedText +
                styleText("grey", node.html) +
                lineBreak +
                `Received:` +
                lineBreak +
                printReceived(`${violation.help} (${violation.id})`) +
                lineBreak +
                styleText("yellow", node.failureSummary) +
                lineBreak +
                (violation.helpUrl
                  ? `You can find more information on this issue here: \n${styleText("blue", violation.helpUrl)}`
                  : "")
              );
            })
            .join(lineBreak);

          return errorBody;
        })
        .join(lineBreak + horizontalLine + lineBreak);
    };

    const formatedViolations = reporter(violations);
    const pass = formatedViolations.length === 0;

    const message = () => {
      if (pass) {
        return;
      }
      return `${matcherHint(".toHaveNoViolations")}\n\n${formatedViolations}`;
    };

    return { actual: violations, message, pass };
  },
};

module.exports = {
  configureAxe,
  axe: configureAxe(),
  toHaveNoViolations,
};
