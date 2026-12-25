import type { PrivateExercise } from '../src/content/types'

/** Reference solutions and hidden checks for src/content/grade10.extra.ts. Never imported by the web app. */
export const grade10ExtraPrivate: PrivateExercise[] = [
  // 3.1
  {
    code: 'CS10.3.1-E04',
    solution: 'print("Python is a programming language.")\n# print("Python is a kind of snake only.")\nprint("It is used in schools all over Kenya.")\n',
    hiddenTests: [{ id: 'h1', kind: 'assert', label: 'The wrong line is kept as a comment', check: 'assert "#" in __source__ and "snake" in __source__, "Comment the line out with # instead of deleting it"', hidden: true }],
  },
  {
    code: 'CS10.3.1-E05',
    solution: 'item = input("Item: ")\nprice = input("Price: ")\nprint("Item: " + item)\nprint("Price: KSh " + price)\n',
    hiddenTests: [{ id: 'h1', kind: 'io', label: 'Two-word item', stdin: 'Uji wa wimbi\n15', expected: 'Item: Uji wa wimbi\nPrice: KSh 15', hidden: true }],
  },
  {
    code: 'CS10.3.1-E06',
    solution: 'day = input()\nmonth = input()\nyear = input()\nprint(day, month, year, sep="/")\n',
    hiddenTests: [{ id: 'h1', kind: 'io', label: 'Leading zeros kept', stdin: '05\n01\n2027', expected: '05/01/2027', hidden: true }],
  },
  {
    code: 'CS10.3.1-E07',
    solution: 'age = int(input("How old are you? "))\nprint(f"Next year you will be {age + 1}")\n',
    hiddenTests: [{ id: 'h1', kind: 'io', label: 'Age 99', stdin: '99', expected: 'Next year you will be 100', hidden: true }],
  },
  {
    code: 'CS10.3.1-E08',
    solution: 'first = input()\nsurname = input()\nprint(first[0].upper() + "." + surname[0].upper() + ".")\n',
    hiddenTests: [{ id: 'h1', kind: 'io', label: 'Mixed case', stdin: 'zawadi\nWanjiku', expected: 'Z.W.', hidden: true }],
  },
  // 3.2
  {
    code: 'CS10.3.2-E04',
    solution: 'length = int(input())\nwidth = int(input())\nprint(2 * (length + width))\n',
    hiddenTests: [{ id: 'h1', kind: 'io', label: 'Long narrow plot', stdin: '120\n5', expected: '250', hidden: true }],
  },
  {
    code: 'CS10.3.2-E05',
    solution: 'learners = int(input())\nprint((learners + 13) // 14)\n',
    hiddenTests: [
      { id: 'h1', kind: 'io', label: 'One over a full load', stdin: '15', expected: '2', hidden: true },
      { id: 'h2', kind: 'io', label: 'Just one learner', stdin: '1', expected: '1', hidden: true },
      { id: 'h3', kind: 'io', label: 'Exactly 14', stdin: '14', expected: '1', hidden: true },
    ],
  },
  {
    code: 'CS10.3.2-E06',
    solution: 'distance = float(input())\ntime = float(input())\nprint(round(distance / time, 1))\n',
    hiddenTests: [{ id: 'h1', kind: 'io', label: 'Short trip', stdin: '12.5\n0.25', expected: '50.0', hidden: true }],
  },
  {
    code: 'CS10.3.2-E07',
    solution: 'n = int(input())\ntotal = n * (n + 1) // 2\nprint(total)\n',
    hiddenTests: [
      { id: 'h1', kind: 'io', label: 'n is 1', stdin: '1', expected: '1', hidden: true },
      { id: 'h2', kind: 'io', label: 'n is 7', stdin: '7', expected: '28', hidden: true },
    ],
  },
  {
    code: 'CS10.3.2-E08',
    solution: 'distance = int(input())\nspeed = int(input())\nminutes = distance * 60 // speed\nprint(f"{minutes // 60} hours {minutes % 60} minutes")\n',
    hiddenTests: [
      { id: 'h1', kind: 'io', label: 'Rounds down', stdin: '100\n70', expected: '1 hours 25 minutes', hidden: true },
      { id: 'h2', kind: 'io', label: 'Whole hours', stdin: '240\n80', expected: '3 hours 0 minutes', hidden: true },
    ],
  },
  // 3.3
  {
    code: 'CS10.3.3-E05',
    solution: 'n = int(input())\nprint(n % 2 == 0)\n',
    hiddenTests: [
      { id: 'h1', kind: 'io', label: 'Zero is even', stdin: '0', expected: 'True', hidden: true },
      { id: 'h2', kind: 'io', label: 'Negative odd', stdin: '-3', expected: 'False', hidden: true },
    ],
  },
  {
    code: 'CS10.3.3-E06',
    solution: 'card = input()\nbooks = int(input())\nprint(card == "yes" and books < 3)\n',
    hiddenTests: [
      { id: 'h1', kind: 'io', label: 'Card and 2 books', stdin: 'yes\n2', expected: 'True', hidden: true },
      { id: 'h2', kind: 'io', label: 'No card and many books', stdin: 'no\n5', expected: 'False', hidden: true },
    ],
  },
  {
    code: 'CS10.3.3-E07',
    solution: 'balance = int(input())\nreceived = int(input())\nsent = int(input())\nbalance += received\nbalance -= sent\nprint(balance)\n',
    hiddenTests: [
      { id: 'h1', kind: 'io', label: 'Send everything', stdin: '200\n300\n500', expected: '0', hidden: true },
      { id: 'h2', kind: 'assert', label: 'Uses += and -=', stdin: '1\n1\n1', check: 'assert "+=" in __source__ and "-=" in __source__, "Update balance with += and -="', hidden: true },
    ],
  },
  {
    code: 'CS10.3.3-E08',
    solution: 'import keyword\n\nword = input()\nprint(word.isidentifier() and not keyword.iskeyword(word))\n',
    hiddenTests: [
      { id: 'h1', kind: 'io', label: 'Starts with underscore', stdin: '_count', expected: 'True', hidden: true },
      { id: 'h2', kind: 'io', label: 'Contains a hyphen', stdin: 'first-name', expected: 'False', hidden: true },
      { id: 'h3', kind: 'io', label: 'Keyword in capitals is fine', stdin: 'If', expected: 'True', hidden: true },
    ],
  },
  // 3.4
  {
    code: 'CS10.3.4-E07',
    solution: 'n = int(input())\nfor i in range(n, 0, -1):\n    print(i)\nprint("Liftoff!")\n',
    hiddenTests: [{ id: 'h1', kind: 'io', label: 'From 0', stdin: '0', expected: 'Liftoff!', hidden: true }],
  },
  {
    code: 'CS10.3.4-E08',
    solution: 'n = int(input())\nfor i in range(1, n + 1):\n    if i % 15 == 0:\n        print("Harambee")\n    elif i % 3 == 0:\n        print("Hara")\n    elif i % 5 == 0:\n        print("mbee")\n    else:\n        print(i)\n',
    hiddenTests: [
      { id: 'h1', kind: 'io', label: 'Up to 30 ends with Harambee', stdin: '30', expected: '1\n2\nHara\n4\nmbee\nHara\n7\n8\nHara\nmbee\n11\nHara\n13\n14\nHarambee\n16\n17\nHara\n19\nmbee\nHara\n22\n23\nHara\nmbee\n26\nHara\n28\n29\nHarambee', hidden: true },
    ],
  },
  // 3.5
  {
    code: 'CS10.3.5-E08',
    solution: 'def top_learner(marks):\n    best_name = None\n    best_mark = None\n    for name in marks:\n        if best_mark is None or marks[name] > best_mark:\n            best_name = name\n            best_mark = marks[name]\n    return best_name\n',
    hiddenTests: [
      { id: 'h1', kind: 'function', label: 'A tie keeps the first', call: 'top_learner({"Faith": 90, "George": 90, "Hellen": 70})', expected: '"Faith"', hidden: true },
      { id: 'h2', kind: 'function', label: 'Top mark is last', call: 'top_learner({"Ian": 10, "Joy": 20, "Kevin": 99})', expected: '"Kevin"', hidden: true },
    ],
  },
  // 3.6
  {
    code: 'CS10.3.6-E05',
    solution: 'def to_usd(ksh, rate=129):\n    return round(ksh / rate, 2)\n',
    hiddenTests: [{ id: 'h1', kind: 'function', label: 'Rounds to 2 places', call: 'to_usd(1000)', expected: '7.75', hidden: true }],
  },
  {
    code: 'CS10.3.6-E06',
    solution: 'def average(nums):\n    if len(nums) == 0:\n        return 0\n    return round(sum(nums) / len(nums), 2)\n',
    hiddenTests: [
      { id: 'h1', kind: 'function', label: 'Rounds to 2 places', call: 'average([1, 2, 2])', expected: '1.67', hidden: true },
      { id: 'h2', kind: 'function', label: 'One number', call: 'average([45])', expected: '45.0', hidden: true },
    ],
  },
  {
    code: 'CS10.3.6-E07',
    solution: 'def double(n):\n    return n * 2\n\nresult = double(5) + 4\nprint(result)\n',
    hiddenTests: [{ id: 'h1', kind: 'function', label: 'double(0) returns 0', call: 'double(0)', expected: '0', hidden: true }],
  },
  {
    code: 'CS10.3.6-E08',
    solution: 'def factorial(n):\n    if n == 0:\n        return 1\n    return n * factorial(n - 1)\n',
    hiddenTests: [
      { id: 'h1', kind: 'function', label: 'factorial(10)', call: 'factorial(10)', expected: '3628800', hidden: true },
      { id: 'h2', kind: 'assert', label: 'Uses recursion', check: 'assert __source__.count("factorial(") >= 2, "factorial should call itself"', hidden: true },
    ],
  },
]
