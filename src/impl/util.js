/*
  This is just a junk drawer, containing anything used across multiple classes.
  Because Luxon is small(ish), this should stay small and we won't worry about splitting
  it up into, say, parsingUtil.js and basicUtil.js and so on. But they are divided up by feature area.
*/

import { InvalidArgumentError } from "../errors.js";
import Settings from "../settings.js";
import { dayOfWeek, isoWeekdayToLocal } from "./conversions.js";

/**
 * @private
 */

// TYPES

/**
 * @param {unknown} o
 * @returns {o is undefined}
 * @ensures result === (o === undefined)
 */
export function isUndefined(o) {
  return typeof o === "undefined";
}

/**
 * @param {unknown} o
 * @returns {o is number}
 * @ensures implies(o === null || o === undefined, !result)
 * @ensures result === (typeof o === "number")
 */
export function isNumber(o) {
  return typeof o === "number";
}

/**
 * @param {unknown} o
 * @returns {o is number}
 * @ensures result === Number.isInteger(o)
 */
export function isInteger(o) {
  return typeof o === "number" && o % 1 === 0;
}

/**
 * @param {unknown} o
 * @returns {o is string}
 * @ensures result === (typeof o === "string")
 */
export function isString(o) {
  return typeof o === "string";
}

export function isDate(o) {
  return Object.prototype.toString.call(o) === "[object Date]";
}

// CAPABILITIES

export function hasRelative() {
  try {
    return typeof Intl !== "undefined" && !!Intl.RelativeTimeFormat;
  } catch (e) {
    return false;
  }
}

export function hasLocaleWeekInfo() {
  try {
    return (
      typeof Intl !== "undefined" &&
      !!Intl.Locale &&
      ("weekInfo" in Intl.Locale.prototype || "getWeekInfo" in Intl.Locale.prototype)
    );
  } catch (e) {
    return false;
  }
}

// OBJECTS AND ARRAYS

export function maybeArray(thing) {
  return Array.isArray(thing) ? thing : [thing];
}

export function bestBy(arr, by, compare) {
  if (arr.length === 0) {
    return undefined;
  }
  return arr.reduce((best, next) => {
    const pair = [by(next), next];
    if (!best) {
      return pair;
    } else if (compare(best[0], pair[0]) === best[0]) {
      return best;
    } else {
      return pair;
    }
  }, null)[1];
}

export function pick(obj, keys) {
  return keys.reduce((a, k) => {
    a[k] = obj[k];
    return a;
  }, {});
}

export function hasOwnProperty(obj, prop) {
  return Object.prototype.hasOwnProperty.call(obj, prop);
}

export function validateWeekSettings(settings) {
  if (settings == null) {
    return null;
  } else if (typeof settings !== "object") {
    throw new InvalidArgumentError("Week settings must be an object");
  } else {
    if (
      !integerBetween(settings.firstDay, 1, 7) ||
      !integerBetween(settings.minimalDays, 1, 7) ||
      !Array.isArray(settings.weekend) ||
      settings.weekend.some((v) => !integerBetween(v, 1, 7))
    ) {
      throw new InvalidArgumentError("Invalid week settings");
    }
    return {
      firstDay: settings.firstDay,
      minimalDays: settings.minimalDays,
      weekend: Array.from(settings.weekend),
    };
  }
}

// NUMBERS AND STRINGS

/**
 * @param {unknown} thing
 * @param {number} bottom
 * @param {number} top
 * @returns {boolean}
 * @ensures implies(result, Number.isInteger(thing))
 * @ensures implies(typeof thing === "number" && Number.isInteger(thing), result === (bottom <= thing && thing <= top))
 */
export function integerBetween(thing, bottom, top) {
  return isInteger(thing) && thing >= bottom && thing <= top;
}

// x % n but takes the sign of n instead of x
/**
 * @param {int} x
 * @param {int} n
 * @returns {int}
 * @requires 1 <= n && n <= 1000000 && -1000000000 <= x && x <= 1000000000
 * @ensures 0 <= result && result < n
 * @ensures implies(0 <= x && x < n, result === x)
 * @ensures implies(-n <= x && x < 0, result === x + n)
 */
export function floorMod(x, n) {
  return x - n * Math.floor(x / n);
}

/**
 * @param {int} input
 * @param {int} [n]
 * @returns {string}
 * @requires 0 <= n && n <= 6
 * @ensures result.startsWith("-") === (input < 0)
 * @ensures result.length >= n
 * @ensures /^-?[0-9]+$/.test(result)
 * @ensures implies(n === 2 && 0 <= input && input <= 9, result === "0" + input)
 * @ensures implies(n === 2 && 10 <= input && input <= 99, result === "" + input)
 */
export function padStart(input, n = 2) {
  const isNeg = input < 0;
  let padded;
  if (isNeg) {
    padded = "-" + ("" + -input).padStart(n, "0");
  } else {
    padded = ("" + input).padStart(n, "0");
  }
  return padded;
}

/**
 * @param {string | null | undefined} string
 * @returns {number | undefined}
 * @ensures (result === undefined) === (string === undefined || string === null || string === "")
 */
export function parseInteger(string) {
  if (isUndefined(string) || string === null || string === "") {
    return undefined;
  } else {
    return parseInt(string, 10);
  }
}

/**
 * @param {string | null | undefined} string
 * @returns {number | undefined}
 * @ensures (result === undefined) === (string === undefined || string === null || string === "")
 */
export function parseFloating(string) {
  if (isUndefined(string) || string === null || string === "") {
    return undefined;
  } else {
    return parseFloat(string);
  }
}

/**
 * @param {string | null | undefined} fraction
 * @returns {number | undefined}
 * @ensures (result === undefined) === (fraction === undefined || fraction === null || fraction === "")
 */
export function parseMillis(fraction) {
  // Return undefined (instead of 0) in these cases, where fraction is not set
  if (isUndefined(fraction) || fraction === null || fraction === "") {
    return undefined;
  } else {
    const f = parseFloat("0." + fraction) * 1000;
    return Math.floor(f);
  }
}

/**
 * @param {number} number
 * @param {string} rounding
 * @returns {number}
 * @ensures implies(rounding === "floor", result === Math.floor(number) || Number.isNaN(number))
 * @ensures implies(rounding === "ceil", result === Math.ceil(number) || Number.isNaN(number))
 * @ensures implies(rounding === "expand" && number > 0, result === Math.ceil(number))
 * @ensures implies(rounding === "expand" && number < 0, result === Math.floor(number))
 * @ensures implies(rounding === "trunc" || rounding === "round", Number.isInteger(result) || !Number.isFinite(number))
 * @ensures rounding === "expand" || rounding === "trunc" || rounding === "round" || rounding === "floor" || rounding === "ceil"
 */
export function roundToInteger(number, rounding) {
  switch (rounding) {
    case "expand":
      return number > 0 ? Math.ceil(number) : Math.floor(number);
    case "trunc":
      return Math.trunc(number);
    case "round":
      return Math.round(number);
    case "floor":
      return Math.floor(number);
    case "ceil":
      return Math.ceil(number);
    default:
      throw new RangeError(`Value rounding ${rounding} is out of range`);
  }
}

export function roundTo(number, digits, rounding = "round") {
  const factor = 10 ** digits;
  return roundToInteger(number * factor, rounding) / factor;
}

/**
 * @param {number} val
 * @returns {number}
 * @ensures Object.is(result, val) || Number.isInteger(result)
 */
export function snapFloatingPoint(val) {
  const r = Math.round(val);
  /** @assert Number.isInteger(r) || !Number.isFinite(val) */
  return Math.abs(val - r) < 4 * Number.EPSILON * Math.max(1, Math.abs(r)) ? r : val;
}

// DATE BASICS

/**
 * @param {int} year
 * @returns {boolean}
 * @ensures result === ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0)
 */
export function isLeapYear(year) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

/**
 * @param {int} year
 * @returns {int}
 * @ensures result === (year % 400 === 0 || (year % 4 === 0 && year % 100 !== 0) ? 366 : 365)
 */
export function daysInYear(year) {
  return isLeapYear(year) ? 366 : 365;
}

const monthLengths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/**
 * @param {int} year
 * @param {int} month
 * @returns {int}
 * @requires -300000 <= year && year <= 300000 && -1000000 <= month && month <= 1000000
 * @ensures 28 <= result && result <= 31
 * @ensures implies(month === 4 || month === 6 || month === 9 || month === 11, result === 30)
 * @ensures implies(month === 1 || month === 3 || month === 5 || month === 7 || month === 8 || month === 10 || month === 12, result === 31)
 * @ensures implies(month === 2, result === (year % 400 === 0 || (year % 4 === 0 && year % 100 !== 0) ? 29 : 28))
 */
export function daysInMonth(year, month) {
  const modMonth = floorMod(month - 1, 12) + 1,
    modYear = year + Math.floor((month - 1) / 12);

  if (modMonth === 2) {
    return isLeapYear(modYear) ? 29 : 28;
  } else {
    return monthLengths[modMonth - 1];
  }
}

// convert a calendar object to a local timestamp (epoch, but with the offset baked in)
export function objToLocalTS(obj) {
  let d = Date.UTC(
    obj.year,
    obj.month - 1,
    obj.day,
    obj.hour,
    obj.minute,
    obj.second,
    obj.millisecond
  );

  // for legacy reasons, years between 0 and 99 are interpreted as 19XX; revert that
  if (obj.year < 100 && obj.year >= 0) {
    d = new Date(d);
    // set the month and day again, this is necessary because year 2000 is a leap year, but year 100 is not
    // so if obj.year is in 99, but obj.day makes it roll over into year 100,
    // the calculations done by Date.UTC are using year 2000 - which is incorrect
    d.setUTCFullYear(obj.year, obj.month - 1, obj.day);
  }
  return +d;
}

// adapted from moment.js: https://github.com/moment/moment/blob/000ac1800e620f770f4eb31b5ae908f6167b0ab2/src/lib/units/week-calendar-utils.js
function firstWeekOffset(year, minDaysInFirstWeek, startOfWeek) {
  const fwdlw = isoWeekdayToLocal(dayOfWeek(year, 1, minDaysInFirstWeek), startOfWeek);
  return -fwdlw + minDaysInFirstWeek - 1;
}

export function weeksInWeekYear(weekYear, minDaysInFirstWeek = 4, startOfWeek = 1) {
  const weekOffset = firstWeekOffset(weekYear, minDaysInFirstWeek, startOfWeek);
  const weekOffsetNext = firstWeekOffset(weekYear + 1, minDaysInFirstWeek, startOfWeek);
  return (daysInYear(weekYear) - weekOffset + weekOffsetNext) / 7;
}

export function untruncateYear(year) {
  return expandYear(year, Settings.twoDigitCutoffYear);
}

/**
 * @param {int} year
 * @param {number} cutoffYear
 * @returns {int}
 * @requires year >= 0
 * @ensures implies(year > 99, result === year)
 * @ensures implies(year <= 99 && year > cutoffYear, result === 1900 + year)
 * @ensures implies(year <= 99 && year <= cutoffYear, result === 2000 + year)
 */
export function expandYear(year, cutoffYear) {
  if (year > 99) {
    return year;
  } else return year > cutoffYear ? 1900 + year : 2000 + year;
}

// PARSING

export function parseZoneInfo(ts, offsetFormat, locale, timeZone = null) {
  const date = new Date(ts),
    intlOpts = {
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    };

  if (timeZone) {
    intlOpts.timeZone = timeZone;
  }

  const modified = { timeZoneName: offsetFormat, ...intlOpts };

  const parsed = new Intl.DateTimeFormat(locale, modified)
    .formatToParts(date)
    .find((m) => m.type.toLowerCase() === "timezonename");
  return parsed ? parsed.value : null;
}

// signedOffset('-5', '30') -> -330
export function signedOffset(offHourStr, offMinuteStr) {
  let offHour = parseInt(offHourStr, 10);

  // don't || this because we want to preserve -0
  if (Number.isNaN(offHour)) {
    offHour = 0;
  }

  const offMin = parseInt(offMinuteStr, 10) || 0;
  return offsetInMinutes(offHour < 0 || Object.is(offHour, -0), offHour, offMin);
}

/**
 * @param {boolean} isWest whether the offset has a minus sign, also with zero hours
 * @param {int} hours
 * @param {int} minutes
 * @returns {int}
 * @requires -99 <= hours && hours <= 99 && 0 <= minutes && minutes <= 99
 * @requires hours === 0 || isWest === (hours < 0)
 * @ensures isWest ? result <= 0 : result >= 0
 * @ensures Math.abs(result) === Math.abs(hours) * 60 + minutes
 */
export function offsetInMinutes(isWest, hours, minutes) {
  return hours * 60 + (isWest ? -minutes : minutes);
}

// COERCION

export function asNumber(value) {
  const numericValue = toFiniteNumber(value);
  if (numericValue === undefined) throw new InvalidArgumentError(`Invalid unit value ${value}`);
  return numericValue;
}

/**
 * @param {unknown} value
 * @returns {number | undefined}
 * @ensures result === undefined || Number.isFinite(result)
 * @ensures implies(typeof value === "number" && Number.isFinite(value), Object.is(result, value))
 * @ensures implies(typeof value === "boolean" || value === "", result === undefined)
 */
export function toFiniteNumber(value) {
  const numericValue = Number(value);
  if (typeof value === "boolean" || value === "" || !Number.isFinite(numericValue))
    return undefined;
  return numericValue;
}

export function normalizeObject(obj, normalizer) {
  const normalized = {};
  for (const u in obj) {
    if (hasOwnProperty(obj, u)) {
      const v = obj[u];
      if (v === undefined || v === null) continue;
      normalized[normalizer(u)] = asNumber(v);
    }
  }
  return normalized;
}

/**
 * Returns the offset's value as a string
 * @param {number} ts - Epoch milliseconds for which to get the offset
 * @param {string} format - What style of offset to return.
 *                          Accepts 'narrow', 'short', or 'techie'. Returning '+6', '+06:00', or '+0600' respectively
 * @return {string}
 * @ignore
 */
/**
 * @param {int} offset
 * @param {string} format
 * @returns {string}
 * @requires -6000 < offset && offset < 6000
 * @ensures result.startsWith(offset >= 0 ? "+" : "-")
 * @ensures implies(format === "short", result.length >= 6 && result.includes(":"))
 * @ensures implies(format === "techie", result.length >= 5)
 * @ensures implies(format === "narrow" && offset % 60 === 0, !result.includes(":"))
 */
export function formatOffset(offset, format) {
  const hours = Math.trunc(Math.abs(offset) / 60),
    minutes = Math.trunc(Math.abs(offset % 60)),
    sign = offset >= 0 ? "+" : "-";

  if (format === "short") return `${sign}${padStart(hours, 2)}:${padStart(minutes, 2)}`;
  if (format === "narrow") return `${sign}${hours}${minutes > 0 ? `:${minutes}` : ""}`;
  if (format === "techie") return `${sign}${padStart(hours, 2)}${padStart(minutes, 2)}`;
  throw new RangeError(`Value format ${format} is out of range for property format`);
}

/**
 * @param {{hour: number, minute: number, second: number, millisecond: number}} obj
 * @returns {{hour: number, minute: number, second: number, millisecond: number}}
 * @ensures Object.is(result.hour, obj.hour) && Object.is(result.minute, obj.minute)
 * @ensures Object.is(result.second, obj.second) && Object.is(result.millisecond, obj.millisecond)
 */
export function timeObject(obj) {
  return {
    hour: obj.hour,
    minute: obj.minute,
    second: obj.second,
    millisecond: obj.millisecond,
  };
}
