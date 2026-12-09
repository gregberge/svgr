import { one } from './one'
import * as t from '@babel/types'
import type { RootNode, ElementNode } from 'svg-parser'
import type { Helpers } from './helpers'

/* Transform the children of `parent`. */
export const all = (
  helpers: Helpers,
  parent: RootNode | ElementNode,
): (t.JSXElement | t.JSXExpressionContainer)[] => {
  const nodes = parent.children || []
  const { length } = nodes
  const values = []
  let index = -1

  while (++index < length) {
    const node = nodes[index]
    if (typeof node === 'string') {
      // svg-parser represents CDATA as raw strings, not escaped text nodes.
      if (parent.type === 'element') {
        values.push(t.jsxExpressionContainer(t.stringLiteral(node)))
      }
    } else {
      const result = one(helpers, node, parent)
      values.push(result)
    }
  }

  return values.filter(Boolean) as (t.JSXElement | t.JSXExpressionContainer)[]
}
