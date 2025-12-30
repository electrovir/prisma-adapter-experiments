/* eslint-disable sonarjs/no-hardcoded-passwords */

import {assert} from '@augment-vir/assert';
import {describe, it} from '@augment-vir/test';
import {runMigrationTest} from '../util/migration-test.mock.js';
import {PrismaAdapterType} from '../util/prisma-adapter-type.js';
import {createCsvPrismaClient} from './prisma-csv.client.js';

describe(createCsvPrismaClient.name, () => {
    it('reads and writes', async (testContext) => {
        const csvPrismaClient = await createCsvPrismaClient(testContext);

        assert.isEmpty(await csvPrismaClient.user.findMany());

        await csvPrismaClient.user.create({
            data: {
                email: 'test@example.com',
                password: 'test password',
            },
            select: {
                id: true,
            },
        });

        assert.isNotEmpty(await csvPrismaClient.user.findMany());
    });

    it('creates migrations', async (testContext) => {
        await runMigrationTest(PrismaAdapterType.Csv, testContext);
    });
});
