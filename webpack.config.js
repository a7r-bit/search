const path = require('path');
const webpack = require('webpack');
const CopyPlugin = require('copy-webpack-plugin');

module.exports = {
    entry: { main: path.join(__dirname, 'src/main.ts') },

    target: 'node',
    mode: 'production',

    optimization: { minimize: false },

    devtool: false,

    externals: [],

    resolve: {
        extensions: ['.ts', '.js'],
        // v7 Prisma-клиент импортирует "./internal/*.js" — разрешать как .ts
        extensionAlias: {
            '.js': ['.ts', '.js'],
        },
    },

    module: {
        rules: [
            {
                test: /\.ts$/,
                use: {
                    loader: 'ts-loader',
                    options: {
                        getCustomTransformers: (program) => ({
                            before: [require('@nestjs/swagger/plugin').before({}, program)],
                        }),
                    },
                },
                exclude: /node_modules/,
            },
        ],
    },

    plugins: [
        new CopyPlugin({
            patterns: [
                {
                    from: 'src/modules/file-provider/protos/*.proto',
                    to: 'modules/file-provider/protos/[name][ext]',
                },
                // @nestjs/swagger раздаёт UI-ассеты из __dirname пакета swagger-ui-dist
                // (absolute-path.js). В бандле __dirname = dist/, поэтому файлы нужно
                // положить в корень dist — иначе /docs/* → 404.

                {
                    from: 'node_modules/swagger-ui-dist/{swagger-ui-bundle.js,swagger-ui.css,swagger-ui-standalone-preset.js,favicon-16x16.png,favicon-32x32.png,oauth2-redirect.html}',
                    to: 'swagger-assets/[name][ext]',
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
