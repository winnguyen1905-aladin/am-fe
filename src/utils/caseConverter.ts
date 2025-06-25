/**
 * Converts snake_case keys to camelCase recursively in objects and arrays
 * @param {any} data - The data to convert
 * @returns {any} - The converted data
 */
export const snakeToCamel = (data: any): any => {
  if (data === null || data === undefined) {
    return data;
  }

  if (Array.isArray(data)) {
    return data.map(snakeToCamel);
  }

  if (typeof data === 'object' && data.constructor === Object) {
    const newObj: Record<string, any> = {};
    for (const key in data) {
      if (data.hasOwnProperty(key)) {
        const camelKey = key.replace(/_([a-z])/g, (_match, p1) => p1.toUpperCase());
        newObj[camelKey] = snakeToCamel(data[key]);
      }
    }
    return newObj;
  }

  return data;
};

/**
 * Converts camelCase keys to snake_case recursively in objects and arrays
 * @param {any} data - The data to convert
 * @returns {any} - The converted data
 */
export const camelToSnake = (data: any): any => {
  if (data === null || data === undefined) {
    return data;
  }

  if (Array.isArray(data)) {
    return data.map(camelToSnake);
  }

  if (typeof data === 'object' && data.constructor === Object) {
    const newObj: Record<string, any> = {};
    for (const key in data) {
      if (data.hasOwnProperty(key)) {
        const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
        newObj[snakeKey] = camelToSnake(data[key]);
      }
    }
    return newObj;
  }

  return data;
};

// Convert a single string from snake_case to camelCase
export const snakeKeyToCamel = (str: string): string => {
  return str.replace(/_([a-z])/g, (_match, p1) => p1.toUpperCase());
};

// Convert a single string from camelCase to snake_case
export const camelKeyToSnake = (str: string): string => {
  return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
};
