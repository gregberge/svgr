import * as path from 'path'
import { webpack, ModuleOptions } from 'webpack'
// @ts-ignore
import MemoryFs from 'memory-fs'

function compile(rules: ModuleOptions['rules']) {
  const compiler = webpack({
    mode: 'development',
    context: __dirname,
    entry: './__fixtures__/icon.svg',
    output: {
      path: __dirname,
      filename: 'bundle.js',
    },
    module: { rules },
    externals: { preact: 'preact' },
  })

  compiler.outputFileSystem = new MemoryFs()

  return new Promise((resolve, reject) => {
    compiler.run((err, stats) => {
      if (err) reject(err)
      else {
        resolve(
          stats
            ?.toJson({ source: true })
            ?.modules?.find(({ name }) => name === './__fixtures__/icon.svg')
            ?.source,
        )
      }
    })
  })
}

describe('webpack loader', () => {
  it('transforms file (typescript: true)', async () => {
    const source = await compile([
      {
        test: /\.svg$/,
        use: [
          {
            loader: path.resolve(__dirname, '..'),
            options: {
              typescript: true,
            },
          },
        ],
      },
    ])

    expect(source).toMatchSnapshot()
  })

  it('transforms file', async () => {
    const source = await compile([
      {
        test: /\.svg$/,
        use: [
          {
            loader: path.resolve(__dirname, '..'),
            options: {
              expandProps: false,
            },
          },
        ],
      },
    ])

    expect(source).toMatchSnapshot()
  })

  it('transforms file', async () => {
    const source = await compile([
      {
        test: /\.svg$/,
        use: [
          {
            loader: path.resolve(__dirname, '..'),
            options: {
              expandProps: false,
            },
          },
        ],
      },
    ])

    expect(source).toMatchSnapshot()
  })

  it.each([false, true])(
    'uses the Preact factory (typescript: %s)',
    async (typescript) => {
      const source = await compile([
        {
          test: /\.svg$/,
          use: [
            {
              loader: path.resolve(__dirname, '..'),
              options: { jsxRuntime: 'classic-preact', typescript },
            },
          ],
        },
      ])

      expect(source).toContain('from "preact"')
      expect(source).toMatch(/\bh\(["']svg["']/)
      expect(source).not.toContain('React.createElement')
    },
  )

  it('uses the Preact factory with the runtime set in an SVGR config file', async () => {
    const source = await compile([
      {
        test: /\.svg$/,
        use: [
          {
            loader: path.resolve(__dirname, '..'),
            options: {
              configFile: path.join(__dirname, '__fixtures__/preact.svgrrc.json'),
            },
          },
        ],
      },
    ])

    expect(source).toContain('from "preact"')
    expect(source).toMatch(/\bh\(["']svg["']/)
    expect(source).not.toContain('React.createElement')
  })

  it('supports url-loader', async () => {
    const source = await compile([
      {
        test: /\.svg$/,
        use: [
          {
            loader: path.resolve(__dirname, '..'),
            options: {
              expandProps: false,
            },
          },
          'url-loader',
        ],
      },
    ])

    expect(source).toMatchSnapshot()
  })

  it('transforms file (babel: false)', async () => {
    const source = await compile([
      {
        test: /\.svg$/,
        use: [
          {
            loader: 'babel-loader',
            options: {
              babelrc: false,
              presets: ['@babel/preset-react'],
            },
          },
          {
            loader: path.resolve(__dirname, '..'),
            options: {
              babel: false,
              expandProps: false,
            },
          },
        ],
      },
    ])

    expect(source).toMatchSnapshot()
  })
})
