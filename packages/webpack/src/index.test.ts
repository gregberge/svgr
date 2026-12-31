import * as path from 'path'
import { webpack, ModuleOptions, Stats } from 'webpack'
// @ts-ignore
import MemoryFs from 'memory-fs'

const icon = './__fixtures__/icon.svg'
const loader = path.resolve(__dirname, '..')

function compileWithStats(rules: ModuleOptions['rules'], entry = icon) {
  const compiler = webpack({
    mode: 'development',
    context: __dirname,
    entry,
    output: {
      path: __dirname,
      filename: 'bundle.js',
    },
    module: { rules },
  })

  compiler.outputFileSystem = new MemoryFs()

  return new Promise<Stats>((resolve, reject) => {
    compiler.run((err, stats) => {
      if (err) reject(err)
      else if (!stats || stats.hasErrors()) reject(new Error(stats?.toString()))
      else resolve(stats)
    })
  })
}

async function compileSource(rules: ModuleOptions['rules']) {
  const stats = await compileWithStats(rules)
  return stats
    .toJson({ source: true })
    .modules?.find(({ name }) => name === icon)?.source
}

describe('webpack loader', () => {
  const configDir = path.resolve(__dirname, '../../../__fixtures__/withSvgrRc')
  const configFile = path.join(configDir, '.svgrrc')
  const configuredSvg = path.join(configDir, 'file.svg')

  it('tracks the discovered SVGR config as a file dependency', async () => {
    const stats = await compileWithStats(
      [{ test: /\.svg$/, loader }],
      configuredSvg,
    )

    expect(stats.compilation.fileDependencies.has(configFile)).toBe(true)
  })

  it('tracks an explicit relative configFile with url-loader', async () => {
    const options = { configFile: path.relative(process.cwd(), configFile) }
    const stats = await compileWithStats([
      { test: /\.svg$/, use: [{ loader, options }, 'url-loader'] },
    ])

    expect(stats.compilation.fileDependencies.has(configFile)).toBe(true)
  })

  it('ignores the config file when runtimeConfig is disabled', async () => {
    const options = { runtimeConfig: false, configFile }
    const stats = await compileWithStats(
      [{ test: /\.svg$/, loader, options }],
      configuredSvg,
    )

    expect(stats.compilation.fileDependencies.has(configFile)).toBe(false)
  })

  it('transforms file (typescript: true)', async () => {
    const source = await compileSource([
      {
        test: /\.svg$/,
        use: [
          {
            loader,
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
    const source = await compileSource([
      {
        test: /\.svg$/,
        use: [
          {
            loader,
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
    const source = await compileSource([
      {
        test: /\.svg$/,
        use: [
          {
            loader,
            options: {
              expandProps: false,
            },
          },
        ],
      },
    ])

    expect(source).toMatchSnapshot()
  })

  it('supports url-loader', async () => {
    const source = await compileSource([
      {
        test: /\.svg$/,
        use: [
          {
            loader,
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
    const source = await compileSource([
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
            loader,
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
