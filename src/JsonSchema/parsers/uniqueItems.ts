// Sort object keys at each level. Array order is significant in JSON.
export const uniqueItems = `values => new Set(values.map(item =>
	JSON.stringify(item, (_, value) =>
		value !== null && typeof value === 'object' && !Array.isArray(value)
			? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]]))
			: value
	)
)).size === values.length`;
