import {check} from '@augment-vir/assert';
import {type UniversalTestContext, extractTestNameAsDir} from '@augment-vir/test';

export function getTestName(
    test: Readonly<UniversalTestContext> | string | undefined,
): string | undefined {
    return check.isString(test) ? test : test ? extractTestNameAsDir(test) : undefined;
}
