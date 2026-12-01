const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');

module.exports = {
    entry: { main: path.join(__dirname, 'src/main.ts') },

    target: 'node',
    mode: 'production',

    // Бэкенд: без минификации — Nest пишет в логи constructor.name,
    // а Swagger строит схемы по именам классов (иначе "a", "c", "s" + Duplicate DTO)
    optimization: { minimize: false },

    devtool: false,

    resolve: {
        extensions: ['.ts', '.js'],
        // v7 Prisma-клиент импортирует "./internal/*.js" — разрешать как .ts
        extensionAlias: {
            '.js': ['.ts', '.js'],
        },
    },

    module: {
        rules: [{ test: /\.ts$/, use: 'ts-loader', exclude: /node_modules/ }],
    },

    plugins: [
        new CopyPlugin({
            patterns: [
                {
                    from: 'src/modules/file-provider/protos/*.proto',
                    to: 'modules/file-provider/protos/[name][ext]',
                },
            ],
        }),
    ],

    output: {
        path: path.join(__dirname, 'dist'),
        filename: '[name].js',
    },

    performance: { hints: false },

    node: { __dirname: false, __filename: false },
};
