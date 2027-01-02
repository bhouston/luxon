import Zone from "../zone.js";

/**
 * A zone that failed to parse. You should never need to instantiate this.
 * @implements {Zone}
 */
export default class InvalidZone extends Zone {
  constructor(zoneName) {
    super();
    /** @private @type {string} */
    this.zoneName = zoneName;
  }

  /**
   * @override
   * @returns {string}
   * @ensures result === "invalid"
   */
  get type() {
    return "invalid";
  }

  /**
   * @override
   * @returns {string}
   * @ensures result === this.zoneName
   */
  get name() {
    return this.zoneName;
  }

  /**
   * @override
   * @returns {boolean}
   * @ensures result === false
   */
  get isUniversal() {
    return false;
  }

  /**
   * @override
   * @returns {string | null}
   * @ensures result === null
   */
  offsetName() {
    return null;
  }

  /**
   * @override
   * @returns {string}
   * @ensures result === ""
   */
  formatOffset() {
    return "";
  }

  /**
   * @override
   * @returns {number}
   * @ensures Number.isNaN(result)
   */
  offset() {
    return NaN;
  }

  /**
   * @override
   * @returns {boolean}
   * @ensures result === false
   */
  equals() {
    return false;
  }

  /**
   * @override
   * @returns {boolean}
   * @ensures result === false
   */
  get isValid() {
    return false;
  }
}
