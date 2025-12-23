import {assertWrap} from '@augment-vir/assert';
import {PrismaAdapterType} from './prisma-adapter-type.js';
import {
    createPrismaConfig,
    prismaAdapterTypeEnvVarName,
    testNameEnvVarName,
} from './prisma-config-setup.js';

const adapterType = assertWrap.isEnumValue(
    process.env[prismaAdapterTypeEnvVarName],
    PrismaAdapterType,
);
const testName = process.env[testNameEnvVarName];

export default createPrismaConfig(adapterType, testName);
