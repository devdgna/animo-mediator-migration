import { AgentContext, JsonTransformer, TagsBase } from '@credo-ts/core'
import { BaseDrizzleRecordAdapter, DrizzleAdapterRecordValues, DrizzleDatabase } from '@credo-ts/drizzle-storage'
import type { DidCommEncryptedMessage } from '@credo-ts/didcomm'
import { MessageRecord } from '../../storage/MessageRecord.js'
import * as postgres from './postgres.js'
import * as sqlite from './sqlite.js'

type DrizzleMessageRecordAdapterValues = DrizzleAdapterRecordValues<(typeof sqlite)['messageRecord']>

export class DrizzleMessageRecordAdapter extends BaseDrizzleRecordAdapter<
  MessageRecord,
  typeof postgres.messageRecord,
  typeof postgres,
  typeof sqlite.messageRecord,
  typeof sqlite
> {
  public constructor(database: DrizzleDatabase<typeof postgres, typeof sqlite>) {
    super(database, { postgres: postgres.messageRecord, sqlite: sqlite.messageRecord }, MessageRecord)
  }

  public override async insert(agentContext: AgentContext, record: MessageRecord): Promise<void> {
    // Handle records with missing createdAt (legacy data migration)
    if (!record.createdAt) {
      record.createdAt = new Date()
    }
    return super.insert(agentContext, record)
  }

  public getValues(record: MessageRecord) {
    const { connectionId, ...customTags } = record.getTags()

    return {
      connectionId,
      message: record.message as unknown as Record<string, unknown>,
      customTags,
    }
  }

  public toRecord(values: DrizzleMessageRecordAdapterValues): MessageRecord {
    const { customTags, message, ...remainingValues } = values

    const record = JsonTransformer.fromJSON(
      { ...remainingValues, message: message as DidCommEncryptedMessage },
      MessageRecord
    )
    if (customTags) record.setTags(customTags as TagsBase)

    return record
  }
}
