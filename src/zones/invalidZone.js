import Zone from "../zone.js";

/**
 * A zone that failed to parse. You should never need to instantiate this.
 * @implements {Zone}
 */
export default class InvalidZone extends Zone {
  constructor(zoneName) {
    super();
    /**  @private */
    this.zoneName = zoneName;
  }

  /**
   * @override
   * @returns {string}
   */
  get type() {
    return "invalid";
  }

  /** @override **/
  get name() {
    return this.zoneName;
  }

  /**
   * @override
   * @returns {boolean}
   */
  get isUniversal() {
    return false;
  }

  /**
   * @override
   * @returns {string | null}
   */
  offsetName() {
    return null;
  }

  /**
   * @override
   * @returns {string}
   */
  formatOffset() {
    return "";
  }

  /**
   * @override
   * @returns {number}
   */
  offset() {
    return NaN;
  }

  /**
   * @override
   * @returns {boolean}
   */
  equals() {
    return false;
  }

  /**
   * @override
   * @returns {boolean}
   */
  get isValid() {
    return false;
  }
}
