import type { PyError } from '../grading/harness'

/** Plain-English help for the errors Grade 10 learners meet most. */
export function explain(err: PyError): string {
  const m = err.message
  switch (err.type) {
    case 'SyntaxError':
      if (/never closed|was never closed/.test(m)) return 'A bracket or quote is opened but not closed. Check the end of the line Python points to, or the line just above it.'
      if (/unterminated string/.test(m)) return 'Some text is missing its closing quote mark.'
      if (/invalid syntax\. Perhaps you forgot a comma/.test(m)) return 'Python found two values side by side. Text needs quotes around it, and separate items need commas.'
      if (/expected ':'/.test(m)) return 'Lines that start a block (if, elif, else, for, while, def) must end with a colon :'
      return 'Python could not understand this line. Look for a missing bracket, quote, colon or comma.'
    case 'IndentationError':
    case 'TabError':
      return 'The spaces at the start of a line are wrong. Code inside if, for, while and def must be indented by 4 spaces, and lines in the same block must line up.'
    case 'NameError': {
      const name = /name '(.+?)' is not defined/.exec(m)?.[1]
      return name
        ? `Python doesn't know anything called "${name}". Check the spelling and capital letters, make sure it is created before this line, and put quotes around it if it is meant to be text.`
        : 'You used a name before giving it a value. Check spelling and capitals.'
    }
    case 'UnboundLocalError':
      return 'Inside a function, you changed a variable that was created outside it. Add a global line for it, or pass it in as a parameter.'
    case 'TypeError':
      if (/can only concatenate str/.test(m) || /unsupported operand type\(s\) for \+: 'int' and 'str'/.test(m))
        return 'You tried to join text and a number with +. Convert the number with str(), or use an f-string.'
      if (/not supported between instances of 'str' and 'int'/.test(m)) return 'You compared text with a number. input() always gives text; convert it with int() or float() first.'
      if (/missing \d+ required positional argument/.test(m)) return 'A function was called with too few values. Check how many parameters it needs.'
      if (/takes \d+ positional argument/.test(m)) return 'A function was called with too many values. Check how many parameters it has.'
      return 'An operation was used on the wrong type of value. Check whether each value is a number, text or list.'
    case 'ValueError':
      if (/invalid literal for int\(\)/.test(m)) return 'int() was given text that is not a whole number. Check the Program input, or use float() for decimals.'
      if (/could not convert string to float/.test(m)) return 'float() was given text that is not a number. Check the Program input.'
      return 'A value had the right type but an unusable content.'
    case 'ZeroDivisionError':
      return 'The program divided by zero. Check the value you divide by before dividing.'
    case 'IndexError':
      return 'You asked for a position that is not in the list. Positions start at 0 and the last one is len(list) - 1.'
    case 'KeyError':
      return 'That key is not in the dictionary. Use .get(key, default) or check with "in" first.'
    case 'EOFError':
      return 'Your program called input() more times than there are lines in the Program input box. Add more lines, or check your loop.'
    case 'AttributeError':
      return 'That value has no such method or property. Check the spelling, and whether it is a list, text or number.'
    case 'AssertionError':
      return m || 'A check on your program failed.'
    case 'RecursionError':
      return 'A function kept calling itself without stopping.'
    default:
      return ''
  }
}
