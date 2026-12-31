import { expect, it } from 'vitest';
import { z } from 'zod';
import { jsonSchemaToZod } from '../../src/index.js';

const cases: [Parameters<typeof jsonSchemaToZod>[0], unknown[], unknown[]][] = [
	[
		{
			type: 'array',
			prefixItems: [{ type: 'integer' }],
			items: { type: 'string' },
		},
		[[1], [1, 'a', 'b']],
		[[1, 2], ['a']],
	],
	[
		{ type: 'array', prefixItems: [{ type: 'integer' }], items: true },
		[[1, {}]],
		[[false]],
	],
	[
		{ type: 'array', prefixItems: [{ type: 'integer' }], items: false },
		[[1]],
		[[1, 2]],
	],
	[{ const: { a: 1 } }, [{ a: 1 }], [{}, { a: 2 }, { a: 1, b: 2 }]],
	[{ const: [1, 2] }, [[1, 2]], [1, [2, 1], [1, 2, 3]]],
	[{ enum: [[1, 2]] }, [[1, 2]], [1, [1]]],
	[{ enum: ['x', { x: [1, null] }] }, ['x', { x: [1, null] }], [{ x: [1, 2] }]],
	[
		{ type: 'array', uniqueItems: true, items: { type: 'integer' } },
		[[1, 2]],
		[[1, 1]],
	],
	[
		{ type: 'array', uniqueItems: true },
		[
			[
				[1, 2],
				[2, 1],
			],
		],
		[
			[
				{ a: 1, b: [2] },
				{ b: [2], a: 1 },
			],
		],
	],
	[
		{
			type: 'array',
			prefixItems: [{ type: 'integer' }],
			items: true,
			uniqueItems: true,
		},
		[[1, 2]],
		[[1, 1]],
	],
	[{ const: [] }, [[]], [null, [1]]],
	[{ type: 'array', uniqueItems: false }, [[1, 1]], []],
];

for (const [schema, valid, invalid] of cases) {
	it(`validates ${JSON.stringify(schema)}`, () => {
		const code = jsonSchemaToZod(schema);
		const validator = new Function('z', 'return ' + code)(z);
		for (const input of valid)
			expect(validator.safeParse(input).success).toBe(true);
		for (const input of invalid)
			expect(validator.safeParse(input).success).toBe(false);
	});
}
