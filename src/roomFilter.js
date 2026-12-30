export function parseMinCapacity(rawValue) {
  if (rawValue === null || rawValue === undefined) {
    return {valid: true, minCapacity: null, error: ''};
  }
  const trimmed = String(rawValue).trim();
  if (trimmed === '') {
    return {valid: true, minCapacity: null, error: ''};
  }
  if (!/^\d+$/.test(trimmed)) {
    return {
      valid: false,
      minCapacity: null,
      error: 'Số người dự họp không hợp lệ. Vui lòng nhập số nguyên dương (ví dụ: 8).',
    };
  }
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return {
      valid: false,
      minCapacity: null,
      error: 'Số người dự họp không hợp lệ. Vui lòng nhập số nguyên dương (ví dụ: 8).',
    };
  }
  return {valid: true, minCapacity: parsed, error: ''};
}
