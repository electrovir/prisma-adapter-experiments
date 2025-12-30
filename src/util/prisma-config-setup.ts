import {defineConfig} from 'prisma/config';
import {
    createPrismaMigrationsDirPath,
    createPrismaSchemaFilePath,
    getDatabaseFilePath,
} from './file-paths.js';
import {type PrismaAdapterType} from './prisma-adapter-type.js';

export const prismaAdapterTypeEnvVarName = 'PRISMA_ADAPTER_TYPE';
export const testNameEnvVarName = 'TEST_NAME';

export function createPrismaConfig(
    prismaAdapterType: PrismaAdapterType,
    testName: string | undefined,
) {
    return defineConfig({
        schema: createPrismaSchemaFilePath(prismaAdapterType),
        migrations: {
            path: createPrismaMigrationsDirPath(prismaAdapterType, testName),
        },
        datasource: {
            url: `file:${getDatabaseFilePath(prismaAdapterType, testName)}`,
        },
    });
}
