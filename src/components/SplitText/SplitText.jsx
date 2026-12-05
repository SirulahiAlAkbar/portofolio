import { createElement } from 'react'

/**
 * Wraps text in overflow masks that GSAP animates (`.line-inner`).
 *  - lines: array of strings/nodes → one mask per line (headlines)
 *  - text:  string → one mask per word (paragraphs, wraps naturally)
 */
export default function SplitText({ as = 'span', lines, text, className, lineClassName, ...rest }) {
  if (lines) {
    return createElement(
      as,
      { className, ...rest },
      lines.map((line, i) => (
        <span className={`line-mask ${lineClassName || ''}`} key={i}>
          <span className="line-inner">{line}</span>
        </span>
      )),
    )
  }
  const words = String(text).split(' ')
  return createElement(
    as,
    { className, 'aria-label': text, ...rest },
    words.map((w, i) => (
      <span className="line-mask" style={{ display: 'inline-block' }} key={i} aria-hidden="true">
        <span className="line-inner">
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      </span>
    )),
  )
}
