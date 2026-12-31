import type { ZodTuple } from 'zod';
import type { Builder } from '../Builder/index.js';
import { ZodBuilder } from './BaseBuilder.js';

/**
 * Fluent TupleBuilder: represents z.tuple() schema.
 * Accepts an array of schemas representing tuple items.
 */
export class TupleBuilder extends ZodBuilder<
	ZodTuple,
	'tuple',
	[items: Builder[]]
> {
	readonly typeKind = 'tuple' as const;
	private readonly _items: Builder[];
	private _rest?: Builder;

	rest(schema: Builder): this {
		this._rest = schema;
		return this;
	}

	constructor(version: 'v3' | 'v4' = 'v4', items: Builder[] = []) {
		super(version, items);
		this._items = items;
	}

	protected override base(): string {
		const itemStrings = this._items.map((item) => item.text());
		const tuple = `z.tuple([${itemStrings.join(',')}])`;
		return this._rest ? `${tuple}.rest(${this._rest.text()})` : tuple;
	}
}
