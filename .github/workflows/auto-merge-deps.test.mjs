import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const workflow = readFileSync(
	new URL('./auto-merge-deps.yml', import.meta.url),
	'utf8',
);
const AsyncFunction = (async () => {}).constructor;
const script = new AsyncFunction(
	'context',
	'github',
	workflow.split('script: |')[1],
);
const repo = { id: 1 };
const run = { head_branch: 'deps', head_sha: 'abc', head_repository: repo };
const pr = {
	number: 1,
	node_id: 'PR',
	head: { repo, sha: 'abc', ref: 'deps' },
	base: { repo },
	user: { login: 'dependabot[bot]' },
	title: "Update team's dependencies",
	labels: [{ name: 'dependencies' }, { name: 'patch' }],
};

for (const [name, data, expected, event = run] of [
	['patch', [pr], 1],
	[
		'minor',
		[{ ...pr, labels: [{ name: 'dependencies' }, { name: 'minor' }] }],
		1,
	],
	['none', [], 0],
	['ambiguous', [pr, pr], 0],
	['stale', [pr], 0, { ...run, head_sha: 'old' }],
	['different branch', [pr], 0, { ...run, head_branch: 'other' }],
	['fork run', [pr], 0, { ...run, head_repository: { id: 2 } }],
	['fork PR', [{ ...pr, head: { ...pr.head, repo: { id: 2 } } }], 0],
	['human', [{ ...pr, user: { login: 'person' } }], 0],
	['unspecified', [{ ...pr, labels: pr.labels.slice(0, 1) }], 0],
	['unrelated', [{ ...pr, labels: pr.labels.slice(1) }], 0],
	...['major', 'security'].map((name) => [
		name,
		[{ ...pr, labels: [...pr.labels, { name }] }],
		0,
	]),
]) {
	test(name, async () => {
		let mutations = 0;
		let comments = 0;
		await script(
			{
				repo: { owner: 'owner', repo: 'repo' },
				payload: { repository: repo, workflow_run: event },
			},
			{
				rest: {
					pulls: {
						list: ({ head }) => {
							assert.equal(head, `owner:${event.head_branch}`);
							return { data };
						},
					},
					issues: { createComment: () => comments++ },
				},
				graphql: (_, variables) => {
					assert.equal(variables.pullRequestId, pr.node_id);
					mutations++;
				},
			},
		);
		assert.equal(mutations, expected);
		assert.equal(comments, expected);
	});
}
