import zod from 'zod'

import idSchema from './lib/id.zod.ts'
import itemSchema from './lib/item.zod.ts'

const targetSchema = zod.union([
  zod.string().nonempty().describe('name of the audit target, like a local folder'),
  zod.strictObject({
    owner: zod.string().nonempty(),
    repo: zod.string().nonempty(),
    revision: zod.string().nonempty().optional().describe('revision that was audited, like a commit SHA'),
  }),
])
const reviewSchema = zod.strictObject({
  state: zod.enum(['open', 'resolved', 'rejected']).optional(),
  visible: zod.boolean().optional(),
  comment: zod.string().optional(),
})
const schema = zod.strictObject({
  target: targetSchema.optional(),
  author: zod.string().nonempty().optional().describe('person or model that produced the report'),
  metadata: zod.json().optional().describe('additional report data in any JSON-compatible form'),
  entries: zod.record(idSchema, itemSchema.extend(reviewSchema.shape)),
})

export default schema
