const path = require('path');
const webpack = require('webpack');
const CopyPlugin = require('copy-webpack-plugin');

module.exports = {
    entry: { main: path.join(__dirname, 'src/main.ts') },

    target: 'node',
    mode: 'production',

    // Бэкенд: без минификации — Nest пишет в логи constructor.name,
    // а Swagger строит схемы по именам классов (иначе "a", "c", "s" + Duplicate DTO)
    optimization: { minimize: false },

    devtool: false,

    // Nest CLI по умолчанию подмешивает externals: [nodeExternals()]
    // (поверхностное слияние defaultOptions и этого конфига). Пустой массив =
    // полный бандл в dist/main.js, иначе в контейнере без node_modules
    // падает require('@nestjs/core').
    externals: [],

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
        // NestJS лениво требует опциональные транспорты/peers, которые не
        // установлены (kafkajs, mqtt, nats, amqplib, amqp-connection-manager,
        // @nestjs/websockets/socket-module, class-transformer/storage).
        // В полном бандле их require ломает сборку — заменяем пустым модулем
        // (то же делает IgnorePlugin из дефолтов Nest CLI).
        new webpack.IgnorePlugin({
            resourceRegExp:
                /^(kafkajs|mqtt|nats|amqplib|amqp-connection-manager|@nestjs\/websockets\/socket-module|class-transformer\/storage)$/,
        }),
    ],

    output: {
        path: path.join(__dirname, 'dist'),
        filename: '[name].js',
    },

    performance: { hints: false },

    node: { __dirname: false, __filename: false },
};
