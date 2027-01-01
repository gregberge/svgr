/* eslint-disable no-console */
import { promises as fs } from 'fs'
import { red } from 'chalk'
import { transform, Config, State } from '@svgr/core'
import svgo from '@svgr/plugin-svgo'
import jsx from '@svgr/plugin-jsx'
import prettier from '@svgr/plugin-prettier'
// @ts-ignore
import camelCase from 'camelcase'
// @ts-ignore
import dashify from 'dashify'
import { snakeCase } from 'snake-case'

export function transformFilename(
  filename: string,
  filenameCase: string,
): string {
  switch (filenameCase) {
    case 'kebab':
      return dashify(filename.replace(/_/g, '-'), { condense: true })
    case 'camel':
      return camelCase(filename)
    case 'pascal':
      return camelCase(filename, { pascalCase: true })
    case 'snake':
      return snakeCase(filename)
    default:
      throw new Error(`Unknown --filename-case ${filenameCase}`)
  }
}

export const convert = (
  code: string,
  config: Config,
  state: Partial<State>,
): string => {
  return transform.sync(code, config, {
    ...state,
    caller: {
      name: '@svgr/cli',
      defaultPlugins: [svgo, jsx, prettier],
    },
  })
}

export const convertFile = async (
  filePath: string,
  config: Config = {},
): Promise<string> => {
  const code = await fs.readFile(filePath, 'utf-8')
  return convert(code, config, { filePath })
}

export const exitError = (error: string): never => {
  console.error(red(error))
  process.exit(1)
}

export const politeWrite = (data: string, silent?: boolean): void => {
  if (!silent) {
    process.stdout.write(data)
  }
}

export const formatExportName = (name: string): string => {
  // Use invalid identifier characters as word boundaries in the export only.
  const separated = name
    .trim()
    .replace(/[^\p{ID_Continue}$\u200C\u200D]/gu, '-')
  const identifier =
    /^\d/.test(separated) && !separated.includes('-')
      ? separated
      : camelCase(separated, { pascalCase: true }).replace(/-/g, '')

  return /^[$_\p{ID_Start}]/u.test(identifier) ? identifier : `Svg${identifier}`
}
