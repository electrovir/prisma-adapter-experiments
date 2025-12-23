/* eslint-disable sonarjs/no-hardcoded-passwords */

import {assert} from '@augment-vir/assert';
import {describe, it} from '@augment-vir/test';
import {createSqlitePrismaClient} from './prisma-sqlite.client.js';

describe(createSqlitePrismaClient.name, () => {
    it('reads and writes', async (testContext) => {
        const sqlitePrismaClient = await createSqlitePrismaClient(testContext);

        assert.isEmpty(await sqlitePrismaClient.user.findMany());

        await sqlitePrismaClient.user.create({
            data: {
                email: 'test@example.com',
                password: 'test password',
            },
        });

        assert.isNotEmpty(await sqlitePrismaClient.user.findMany());
    });
});
