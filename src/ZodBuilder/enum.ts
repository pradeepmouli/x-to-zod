import { jsonLiteral } from './literal.js';
import type { ZodEnum } from 'zod';
import type { Serializable } from './types.js';
import { ZodBuilder } from './BaseBuilder.js';

/**
 * Fluent EnumBuilder: wraps a Zod enum schema string and provides chainable methods.
 */
export class EnumBuilder extends ZodBuilder<ZodEnum, 'enum', []> {
	readonly typeKind = 'enum' as const;
	private readonly _values: Serializable[] | readonly Serializable[];

	constructor(
		version: 'v3' | 'v4' = 'v4',
		values: Serializable[] | readonly Serializable[] = [],
	) {
		super(version);
		this._values = values;
	}

	protected override base(): string {
		if (this._values.length === 0) {
			return 'z.never()';
		} else if (this._values.length === 1) {
			return jsonLiteral(this._values[0]);
		} else if (this._values.every((x) => typeof x === 'string')) {
			// All strings - use z.enum()
			return `z.enum([${this._values.map((x) => JSON.stringify(x))}])`;
		} else {
			const literals = this._values.map(jsonLiteral);
			return `z.union([${literals.join(', ')}])`;
		}
	}
}
