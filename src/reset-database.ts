import {runShellCommand} from '@augment-vir/node';
import {extractTestNameAsDir, type UniversalTestContext} from '@augment-vir/test';
import {rm} from 'node:fs/promises';
import {prismaConfigFilePath, repoRootDirPath} from './file-paths.js';
import {type PrismaAdapterType} from './prisma-adapter-type.js';
import {
    getDatabaseFilePath,
    prismaAdapterTypeEnvVarName,
    testNameEnvVarName,
} from './prisma-config-setup.js';

export async function resetDatabase(
    prismaAdapterType: PrismaAdapterType,
    testContext: Readonly<UniversalTestContext> | undefined,
) {
    await rm(getDatabaseFilePath(prismaAdapterType, testContext), {
        force: true,
    });

    const command = `prisma db push --accept-data-loss --force-reset --config '${prismaConfigFilePath}'`;

    await runShellCommand(command, {
        rejectOnError: true,
        cwd: repoRootDirPath,
        env: {
            ...process.env,
            [prismaAdapterTypeEnvVarName]: prismaAdapterType,
            [testNameEnvVarName]: testContext ? extractTestNameAsDir(testContext) : '',
        },
    });
}
