const path = require('path');
const { cpSync, existsSync } = require('node:fs');
const { loadEnvFile } = require('node:process');

for (const filename of ['.env.local', '.env']) {
  if (existsSync(filename)) loadEnvFile(filename);
}
const HtmlWebpackPlugin = require('html-webpack-plugin');
const webpack = require('webpack');

module.exports = (_env, argv) => ({
  entry: './src/main.tsx',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'assets/[name].[contenthash:8].js',
    publicPath: '/',
    clean: true,
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.js', '.jsx'],
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@content': path.resolve(__dirname, 'content'),
    },
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: {
          loader: 'ts-loader',
          options: {
            transpileOnly: true,
          },
        },
        exclude: /node_modules/,
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader', 'postcss-loader'],
      },
    ],
  },
  plugins: [
    {
      apply(compiler) {
        compiler.hooks.afterEmit.tap('CopyPublicAssets', () => {
          if (argv.mode === 'production' && existsSync('public')) {
            cpSync('public', compiler.options.output.path, { recursive: true });
          }
        });
      },
    },
    new HtmlWebpackPlugin({
      template: './index.webpack.html',
    }),
    new webpack.DefinePlugin({
      'import.meta.env': JSON.stringify({
        MODE: argv.mode || 'development',
        DEV: argv.mode === 'development',
        VITE_FIREBASE_EMULATOR_HOST: process.env.VITE_FIREBASE_EMULATOR_HOST || '',
        VITE_CERTIFICATE_ISSUANCE_ENABLED: process.env.VITE_CERTIFICATE_ISSUANCE_ENABLED || 'false',
        VITE_FIREBASE_PROGRESS_MODE: process.env.VITE_FIREBASE_PROGRESS_MODE || '',
        VITE_USE_FIREBASE_EMULATORS: process.env.VITE_USE_FIREBASE_EMULATORS || (argv.mode === 'production' ? 'false' : 'true'),
        VITE_FIREBASE_API_KEY: process.env.VITE_FIREBASE_API_KEY || 'demo-api-key',
        VITE_FIREBASE_AUTH_DOMAIN: process.env.VITE_FIREBASE_AUTH_DOMAIN || 'careerpluse-agentic-ai-dev.firebaseapp.com',
        VITE_FIREBASE_PROJECT_ID: process.env.VITE_FIREBASE_PROJECT_ID || 'careerpluse-agentic-ai-dev',
        VITE_FIREBASE_STORAGE_BUCKET: process.env.VITE_FIREBASE_STORAGE_BUCKET || 'careerpluse-agentic-ai-dev.appspot.com',
        VITE_FIREBASE_MESSAGING_SENDER_ID: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '000000000000',
        VITE_FIREBASE_APP_ID: process.env.VITE_FIREBASE_APP_ID || '1:000000000000:web:0000000000000000000000',
      }),
    }),
  ],
  devServer: {
    historyApiFallback: true,
    port: 5173,
    hot: true,
  },
});
