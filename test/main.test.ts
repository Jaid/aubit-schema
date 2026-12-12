import {expect, test} from 'bun:test'

import schema, {documentJsonSchema, documentSchema, jsonSchema, reportJsonSchema, reportSchema} from '#src/main.ts'

test('parses valid Aubit data and applies defaults', () => {
  const result = schema.parse({entries: {sample: {
    title: 'A valid finding title',
    category: 'correctness',
  }}})
  expect(result.entries.sample.priority).toBe(3)
})
test('rejects invalid categories', () => {
  expect(schema.safeParse({entries: {sample: {
    title: 'A valid finding title',
    category: 'not-a-category',
  }}}).success).toBe(false)
})
test('exports JSON Schema', () => {
  expect(jsonSchema.type).toBe('object')
  expect(jsonSchema.properties).toHaveProperty('entries')
})
const finding = {
  title: 'A valid finding title',
  category: 'correctness',
}
test('a report accepts unreviewed artifact entries without adding review defaults', () => {
  const artifact = {entries: {sample: finding}}
  expect(reportSchema.parse(artifact)).toEqual(schema.parse(artifact))
})
test('reports carry their own target, author and free-form metadata', () => {
  const report = {
    target: {
      owner: 'Jaid',
      repo: 'mage',
      revision: 'abc1234',
    },
    author: 'GPT-6.3 Astra',
    metadata: {
      effort: 'max',
      measurements: [1, null, {cached: false}],
    },
    entries: {},
  }
  expect(reportSchema.parse(report)).toEqual(report)
  expect(schema.safeParse(report).success).toBe(false)
  const document = {
    entries: {},
    target: 'local checkout',
    metadata: ['in progress'],
    collection: {other: report},
  }
  expect(documentSchema.parse(document)).toEqual(document)
  for (const exported of [reportJsonSchema, documentJsonSchema]) {
    expect(exported.required).toEqual(['entries'])
    for (const field of ['target', 'author', 'metadata']) {
      expect(exported.properties).toHaveProperty(field)
      expect(jsonSchema.properties).not.toHaveProperty(field)
    }
  }
})
test('a repository revision is optional but report fields are strict', () => {
  const target = {
    owner: 'Jaid',
    repo: 'slop.gallery',
  }
  const report = {
    entries: {},
    target,
  }
  expect(reportSchema.parse(report)).toEqual(report)
  for (const invalid of [{target: {repo: 'mage'}}, {target: {owner: 'Jaid'}}, {target: {
    ...target,
    revision: 1,
  }}, {target: {
    ...target,
    branch: 'main',
  }}, {author: 1}, {metadata: {invalid: 1n}}, {extra: {}}]) {
    expect(reportSchema.safeParse({
      ...report,
      ...invalid,
    }).success).toBe(false)
  }
})
test('review metadata belongs to individual report entries', () => {
  const entries = {
    first: {
      ...finding,
      state: 'resolved',
      visible: false,
      comment: 'Fixed upstream.',
    },
    second: {
      ...finding,
      state: 'open',
    },
    third: {
      ...finding,
      state: 'rejected',
    },
    fourth: {
      ...finding,
      visible: true,
    },
  }
  expect(reportSchema.parse({entries}).entries).toMatchObject(entries)
  for (const review of [{state: 'open'}, {visible: false}, {comment: 'Fixed upstream.'}]) {
    expect(schema.safeParse({entries: {sample: {
      ...finding,
      ...review,
    }}}).success).toBe(false)
  }
})
test('report entries enforce review types, artifact constraints and strict keys', () => {
  for (const invalid of [{state: 'closed'}, {visible: 'false'}, {comment: null}, {review: {}}, {title: 'short'}]) {
    expect(reportSchema.safeParse({entries: {sample: {
      ...finding,
      ...invalid,
    }}}).success).toBe(false)
  }
  expect(reportSchema.safeParse({entries: {_invalid: finding}}).success).toBe(false)
})
