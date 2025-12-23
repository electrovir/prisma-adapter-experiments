import {check} from '@augment-vir/assert';
import {type UniversalTestContext, extractTestNameAsDir} from '@augment-vir/test';
import {join} from 'node:path';
import {defineConfig} from 'prisma/config';
import {dbDirPath, migrationsDirPath, prismaSchemaFilePaths} from './file-paths.js';
import {type PrismaAdapterType} from './prisma-adapter-type.js';

export const prismaAdapterTypeEnvVarName = 'PRISMA_ADAPTER_TYPE';
export const testNameEnvVarName = 'TEST_NAME';

export function getDatabaseFilePath(
    prismaAdapterType: PrismaAdapterType,
    test: Readonly<UniversalTestContext> | string | undefined,
) {
    const dbName = check.isString(test) ? test : test ? extractTestNameAsDir(test) : 'dev';
    return join(dbDirPath, prismaAdapterType, `${dbName}.db`);
}

export function createPrismaConfig(
    prismaAdapterType: PrismaAdapterType,
    testName: string | undefined,
) {
    const databasePath = getDatabaseFilePath(prismaAdapterType, testName);

    return defineConfig({
        schema: prismaSchemaFilePaths[prismaAdapterType],
        migrations: {
            path: migrationsDirPath,
        },
        datasource: {
            url: `file:${databasePath}`,
        },
    });
}
