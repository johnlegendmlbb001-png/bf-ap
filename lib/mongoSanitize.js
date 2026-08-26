/**
 * Lightweight NoSQL Injection Protection Utility
 * Prevents MongoDB operator injection ($ne, $gt, $regex, $where, etc.)
 * and dot-notation property traversal.
 */

/**
 * Recursively checks if an object contains any MongoDB query operators ($ or .)
 * @param {any} obj - The input data to check (JSON body, query params, etc.)
 * @returns {boolean} - Returns true if malicious operators ($ or .) are detected, false if safe.
 */
export function hasNoSqlInjection(obj) {
  if (obj === null || typeof obj !== "object") {
    return false;
  }

  if (Array.isArray(obj)) {
    for (const item of obj) {
      if (hasNoSqlInjection(item)) {
        return true;
      }
    }
    return false;
  }

  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      // Block any key starting with '$' or containing '.'
      if (key.startsWith("$") || key.includes(".")) {
        return true;
      }

      if (typeof obj[key] === "object" && hasNoSqlInjection(obj[key])) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Recursively strips all keys starting with '$' or containing '.' from an object.
 * @param {any} obj - The input object to clean.
 * @returns {any} - The sanitized clean copy.
 */
export function sanitizeMongoInput(obj) {
  if (obj === null || typeof obj !== "object") {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(sanitizeMongoInput);
  }

  const sanitized = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      if (!key.startsWith("$") && !key.includes(".")) {
        sanitized[key] = sanitizeMongoInput(obj[key]);
      }
    }
  }
  return sanitized;
}

/**
 * Validates that a value is strictly a primitive string and not empty.
 * @param {any} val
 * @returns {boolean}
 */
export function isSafeString(val) {
  return typeof val === "string" && val.trim().length > 0;
}
