import {wrapString} from '@augment-vir/common';
import {interpolationSafeWindowsPath, runShellCommand} from '@augment-vir/node';
import {type UniversalTestContext} from '@augment-vir/test';
import {existsSync} from 'node:fs';
import {
    createPrismaMigrationsDirPath,
    createPrismaSchemaFilePath,
    prismaConfigFilePath,
} from './file-paths.js';
import {type PrismaAdapterType} from './prisma-adapter-type.js';
import {prismaAdapterTypeEnvVarName, testNameEnvVarName} from './prisma-config-setup.js';
import {getTestName} from './test-name.js';

export async function createMigrationSql({
    forceEmpty,
    prismaAdapterType,
    test,
}: {
    prismaAdapterType: PrismaAdapterType;
    test: Readonly<UniversalTestContext> | string | undefined;
    forceEmpty: boolean;
}) {
    const migrationsDirPath = createPrismaMigrationsDirPath(prismaAdapterType, test);
    const hasMigrations = existsSync(migrationsDirPath);

    const diffCommand = [
        'prisma',
        'migrate',
        'diff',
        '--config',
        wrapString({
            value: interpolationSafeWindowsPath(prismaConfigFilePath),
            wrapper: "'",
        }),
        ...(hasMigrations && !forceEmpty
            ? [
                  '--from-migrations',
                  wrapString({
                      value: interpolationSafeWindowsPath(migrationsDirPath),
                      wrapper: "'",
                  }),
              ]
            : ['--from-empty']),
        '--to-schema',
        wrapString({
            value: interpolationSafeWindowsPath(createPrismaSchemaFilePath(prismaAdapterType)),
            wrapper: "'",
        }),
        '--script',
        '--exit-code',
    ].join(' ');

    const output = await runShellCommand(diffCommand, {
        hookUpToConsole: false,
        rejectOnError: false,
        env: {
            ...process.env,
            [prismaAdapterTypeEnvVarName]: prismaAdapterType,
            [testNameEnvVarName]: getTestName(test),
        },
    });

    if (output.exitCode === 0) {
        throw new Error('Failed to create database setup SQL: there is nothing to setup.');
    } else if (output.exitCode === 1) {
        throw new Error(output.stderr);
    }

    return output.stdout.trim();
}
