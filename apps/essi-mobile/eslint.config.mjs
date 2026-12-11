import baseConfig from "../../eslint.base.config.mjs";
import ngNative from '@ng-native/eslint-plugin';

export default [
    ...baseConfig,
    { ignores: ['.expo/', 'ios/', 'android/', 'dist/'] },
    ...ngNative.configs.recommended
];
