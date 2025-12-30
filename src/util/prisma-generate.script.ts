import {getEnumValues, log, wrapString} from '@augment-vir/common';
import {interpolationSafeWindowsPath, runShellCommand} from '@augment-vir/node';
import {prismaConfigFilePath, repoRootDirPath} from './file-paths.js';
import {PrismaAdapterType} from './prisma-adapter-type.js';
import {prismaAdapterTypeEnvVarName} from './prisma-config-setup.js';

async function generateAll() {
    await Promise.all(
        getEnumValues(PrismaAdapterType).map(async (prismaAdapterType) => {
            log.faint(`Generating ${prismaAdapterType}...`);
            await runShellCommand(
                `prisma generate --config ${wrapString({
                    value: interpolationSafeWindowsPath(prismaConfigFilePath),
                    wrapper: "'",
                })}`,
                {
                    rejectOnError: true,
                    cwd: repoRootDirPath,
                    hookUpToConsole: true,
                    env: {
                        ...process.env,
                        [prismaAdapterTypeEnvVarName]: prismaAdapterType,
                    },
                },
            );
        }),
    );
}

try {
    await generateAll();
    log.success('All generated.');
    process.exit(0);
} catch (error) {
    log.error(error);
    process.exit(1);
}
