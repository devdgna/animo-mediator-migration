import { AgentContext, JsonTransformer, TagsBase } from '@credo-ts/core'

import { BaseDrizzleRecordAdapter, DrizzleAdapterRecordValues, DrizzleDatabase } from '@credo-ts/drizzle-storage'
import { PushNotificationsFcmRecord } from '../../push-notifications/fcm/repository/PushNotificationsFcmRecord.js'
import * as postgres from './postgres.js'
import * as sqlite from './sqlite.js'

type DrizzlePushNotificationsFcmAdapterValues = DrizzleAdapterRecordValues<(typeof sqlite)['pushNotificationsFcm']>
export class DrizzlePushNotificationsFcmRecordAdapter extends BaseDrizzleRecordAdapter<
  PushNotificationsFcmRecord,
  typeof postgres.pushNotificationsFcm,
  typeof postgres,
  typeof sqlite.pushNotificationsFcm,
  typeof sqlite
> {
  public constructor(database: DrizzleDatabase<typeof postgres, typeof sqlite>) {
    super(
      database,
      { postgres: postgres.pushNotificationsFcm, sqlite: sqlite.pushNotificationsFcm },
      PushNotificationsFcmRecord
    )
  }

  public override async insert(agentContext: AgentContext, record: PushNotificationsFcmRecord): Promise<void> {
    // Handle records with missing createdAt (legacy data migration)
    if (!record.createdAt) {
      record.createdAt = new Date()
    }
    return super.insert(agentContext, record)
  }

  public getValues(record: PushNotificationsFcmRecord) {
    const { connectionId, ...customTags } = record.getTags()

    return {
      connectionId,
      deviceToken: record.deviceToken,
      devicePlatform: record.devicePlatform,
      firebaseProjectId: record.firebaseProjectId,
      customTags,
    }
  }

  public toRecord(values: DrizzlePushNotificationsFcmAdapterValues): PushNotificationsFcmRecord {
    const { customTags, ...remainingValues } = values

    const record = JsonTransformer.fromJSON(remainingValues, PushNotificationsFcmRecord)
    if (customTags) record.setTags(customTags as TagsBase)

    return record
  }
}
