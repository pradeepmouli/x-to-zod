import type { ZodLiteral } from 'zod';
import { ZodBuilder } from './BaseBuilder.js';
import type { Serializable } from './types.js';

// Zod v4 treats an array passed to literal() as alternatives, not a value.
export function jsonLiteral(value: Serializable): string {
	if (Array.isArray(value)) {
		return `z.tuple([${value.map(jsonLiteral).join(', ')}])`;
	}
	if (value !== null && typeof value === 'object') {
		const fields = Object.entries(value).map(
			([key, child]) => `[${JSON.stringify(key)}]: ${jsonLiteral(child)}`,
		);
		return `z.object({${fields.join(', ')}}).strict()`;
	}
	return `z.literal(${JSON.stringify(value)})`;
}

/**
 * Fluent LiteralBuilder: represents z.literal() schema.
 */
export class LiteralBuilder extends ZodBuilder<
	ZodLiteral,
	'literal',
	[value: Serializable]
> {
	readonly typeKind = 'literal' as const;
	private readonly _value: Serializable;

	constructor(version: 'v3' | 'v4' = 'v4', value: Serializable = null) {
		super(version, value);
		this._value = value;
	}

	protected override base(): string {
		return jsonLiteral(this._value);
	}
}
