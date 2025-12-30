const {baseConfig} = require('@virmator/spellcheck/configs/cspell.config.base.cjs');

module.exports = {
    ...baseConfig,
    ignorePaths: [
        ...baseConfig.ignorePaths,
        'src/generated/',
    ],
    words: [
        ...baseConfig.words,
        'sindresorhus',
    ],
};
