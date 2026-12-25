import type { Exercise } from './types'

/**
 * More practice for each Grade 10 sub-strand, so every sub-strand has at least 8 exercises.
 * Appended to the last unit of each sub-strand (see grade10.ts). Solutions and hidden checks
 * are in content-private/grade10.extra.private.ts.
 */
export const grade10Extra: Record<string, Exercise[]> = {
  // ---------------- 3.1 Computer Programming Concepts ----------------
  '3.1': [
    {
      code: 'CS10.3.1-E04',
      title: 'Comment it out',
      difficulty: 'core',
      prompt: `This program prints one line too many. **Don't delete it**: turn the wrong line into a comment with \`#\` so Python skips it.

The output should be:

\`\`\`
Python is a programming language.
It is used in schools all over Kenya.
\`\`\``,
      starter: 'print("Python is a programming language.")\nprint("Python is a kind of snake only.")\nprint("It is used in schools all over Kenya.")\n',
      hints: ['A line that starts with # is a comment. Python ignores it.', 'Put # at the start of the second line.'],
      tests: [{ id: 't1', kind: 'io', label: 'Prints the two correct lines', stdin: '', expected: 'Python is a programming language.\nIt is used in schools all over Kenya.' }],
    },
    {
      code: 'CS10.3.1-E05',
      title: 'Canteen receipt',
      difficulty: 'core',
      prompt: `Read the name of an item and its price, then print a two-line receipt.

**Input:** two lines: the item, then the price.
**Output:**

\`\`\`
Item: <item>
Price: KSh <price>
\`\`\`

For the input \`Mandazi\` and \`20\` the output is:

\`\`\`
Item: Mandazi
Price: KSh 20
\`\`\``,
      starter: 'item = input("Item: ")\nprice = input("Price: ")\n# print the receipt\n',
      sampleInput: 'Mandazi\n20',
      hints: ['You need two print() calls.', 'print("Item: " + item) prints the first line.'],
      tests: [
        { id: 't1', kind: 'io', label: 'Mandazi for 20', stdin: 'Mandazi\n20', expected: 'Item: Mandazi\nPrice: KSh 20' },
        { id: 't2', kind: 'io', label: 'Chapati for 30', stdin: 'Chapati\n30', expected: 'Item: Chapati\nPrice: KSh 30' },
      ],
    },
    {
      code: 'CS10.3.1-E06',
      title: 'Write the date',
      difficulty: 'core',
      prompt: `Read a day, a month and a year (one per line) and print them as a date with slashes between them.

For \`25\`, \`12\` and \`2026\` the output is:

\`\`\`
25/12/2026
\`\`\`

**Tip:** \`print()\` can take several values and a \`sep\` that goes between them: \`print(a, b, sep="-")\`.`,
      starter: 'day = input()\nmonth = input()\nyear = input()\nprint(day, month, year)\n',
      sampleInput: '25\n12\n2026',
      hints: ['Right now print() puts spaces between the values.', 'Add sep="/" inside print().'],
      tests: [
        { id: 't1', kind: 'io', label: 'Christmas 2026', stdin: '25\n12\n2026', expected: '25/12/2026' },
        { id: 't2', kind: 'io', label: 'Madaraka Day', stdin: '1\n6\n2027', expected: '1/6/2027' },
      ],
    },
    {
      code: 'CS10.3.1-E07',
      title: 'Fix the age bug',
      difficulty: 'core',
      prompt: `This program should say how old someone will be next year, but it crashes with a **TypeError**. Run it, read the error, and fix it.

For the input \`15\` the output is:

\`\`\`
Next year you will be 16
\`\`\``,
      starter: 'age = input("How old are you? ")\nprint("Next year you will be " + age + 1)\n',
      sampleInput: '15',
      hints: ['input() always gives text. Text and a number can’t be added.', 'Turn the input into a number with int(), then use an f-string: f"Next year you will be {age + 1}"'],
      tests: [
        { id: 't1', kind: 'io', label: '15 becomes 16', stdin: '15', expected: 'Next year you will be 16' },
        { id: 't2', kind: 'io', label: '9 becomes 10', stdin: '9', expected: 'Next year you will be 10' },
      ],
    },
    {
      code: 'CS10.3.1-E08',
      title: 'Initials',
      difficulty: 'challenge',
      prompt: `Read a first name and a surname (one per line) and print the initials in capitals with a full stop after each.

For \`brian\` and \`kiprotich\` the output is:

\`\`\`
B.K.
\`\`\`

**Tip:** \`name[0]\` is the first letter of \`name\`, and \`"a".upper()\` gives \`"A"\`.`,
      starter: 'first = input()\nsurname = input()\n',
      sampleInput: 'brian\nkiprotich',
      hints: ['first[0] is the first letter.', 'Join them: first[0].upper() + "." + surname[0].upper() + "."'],
      tests: [
        { id: 't1', kind: 'io', label: 'brian kiprotich', stdin: 'brian\nkiprotich', expected: 'B.K.' },
        { id: 't2', kind: 'io', label: 'Already capitals', stdin: 'Amina\nChebet', expected: 'A.C.' },
      ],
    },
  ],

  // ---------------- 3.2 Program Development ----------------
  '3.2': [
    {
      code: 'CS10.3.2-E04',
      title: 'Fence the shamba',
      difficulty: 'core',
      prompt: `A farmer wants to fence a rectangular shamba. Read the length and the width in metres (whole numbers) and print how many metres of fence are needed.

**Perimeter** = 2 × (length + width)

For \`30\` and \`20\` the output is \`100\`.`,
      starter: 'length = int(input())\nwidth = int(input())\n',
      sampleInput: '30\n20',
      hints: ['Work out the perimeter, then print it.', 'print(2 * (length + width))'],
      tests: [
        { id: 't1', kind: 'io', label: '30 by 20', stdin: '30\n20', expected: '100' },
        { id: 't2', kind: 'io', label: 'Square 15', stdin: '15\n15', expected: '60' },
      ],
    },
    {
      code: 'CS10.3.2-E05',
      title: 'Matatu trips',
      difficulty: 'core',
      prompt: `A school matatu carries **14** learners at a time. Read the number of learners going on a trip and print how many trips are needed.

Think it through first: 14 learners need 1 trip, 15 learners need 2, 28 need 2, 29 need 3.

For \`30\` the output is \`3\`.`,
      starter: 'learners = int(input())\n',
      sampleInput: '30',
      hints: ['learners // 14 rounds down, but a part-full matatu still needs a trip.', 'Adding 13 before dividing rounds up: (learners + 13) // 14'],
      tests: [
        { id: 't1', kind: 'io', label: '30 learners', stdin: '30', expected: '3' },
        { id: 't2', kind: 'io', label: 'Exactly 28', stdin: '28', expected: '2' },
      ],
    },
    {
      code: 'CS10.3.2-E06',
      title: 'Average speed',
      difficulty: 'core',
      prompt: `A bus travels from Bomet to Nairobi. Read the distance in kilometres and the time in hours (both can have decimals) and print the average speed in km/h, rounded to 1 decimal place.

**Speed** = distance ÷ time

For \`230\` and \`4\` the output is \`57.5\`.`,
      starter: 'distance = float(input())\ntime = float(input())\n',
      sampleInput: '230\n4',
      hints: ['speed = distance / time', 'print(round(speed, 1))'],
      tests: [
        { id: 't1', kind: 'io', label: '230 km in 4 hours', stdin: '230\n4', expected: '57.5' },
        { id: 't2', kind: 'io', label: '100 km in 1.5 hours', stdin: '100\n1.5', expected: '66.7' },
      ],
    },
    {
      code: 'CS10.3.2-E07',
      title: 'From pseudocode',
      difficulty: 'core',
      prompt: `Turn this pseudocode into Python.

\`\`\`
START
  INPUT n
  total ← n × (n + 1) ÷ 2
  OUTPUT total
STOP
\`\`\`

It adds up all the whole numbers from 1 to n. Print \`total\` as a whole number: for \`10\` the output is \`55\`.`,
      starter: '# Write the program from the pseudocode\n',
      sampleInput: '10',
      hints: ['n = int(input())', 'Use // so the answer stays a whole number: n * (n + 1) // 2'],
      tests: [
        { id: 't1', kind: 'io', label: 'n is 10', stdin: '10', expected: '55' },
        { id: 't2', kind: 'io', label: 'n is 100', stdin: '100', expected: '5050' },
      ],
    },
    {
      code: 'CS10.3.2-E08',
      title: 'Journey time',
      difficulty: 'challenge',
      prompt: `Read a distance in km and a speed in km/h (whole numbers) and print how long the journey takes in hours and minutes, rounding down to the whole minute.

For \`150\` km at \`60\` km/h the output is:

\`\`\`
2 hours 30 minutes
\`\`\`

Plan it before you code: work out the total minutes first.`,
      starter: 'distance = int(input())\nspeed = int(input())\n',
      sampleInput: '150\n60',
      hints: ['Total minutes = distance × 60 ÷ speed. Use // to round down.', 'Then hours = minutes // 60 and the rest = minutes % 60.'],
      tests: [
        { id: 't1', kind: 'io', label: '150 km at 60', stdin: '150\n60', expected: '2 hours 30 minutes' },
        { id: 't2', kind: 'io', label: 'Under an hour', stdin: '20\n80', expected: '0 hours 15 minutes' },
      ],
    },
  ],

  // ---------------- 3.3 Identifiers and Operators ----------------
  '3.3': [
    {
      code: 'CS10.3.3-E05',
      title: 'Even or odd',
      difficulty: 'core',
      prompt: `Read a whole number and print \`True\` if it is even, or \`False\` if it is odd. Use the **modulus** operator \`%\` and a comparison, not an if statement.

For \`8\` the output is \`True\`.`,
      starter: 'n = int(input())\n',
      sampleInput: '8',
      hints: ['n % 2 is the remainder when n is divided by 2.', 'print(n % 2 == 0)'],
      tests: [
        { id: 't1', kind: 'io', label: '8 is even', stdin: '8', expected: 'True' },
        { id: 't2', kind: 'io', label: '7 is odd', stdin: '7', expected: 'False' },
      ],
    },
    {
      code: 'CS10.3.3-E06',
      title: 'Can they borrow a book?',
      difficulty: 'core',
      prompt: `The library lends a book only if the learner **has a library card** and has **fewer than 3 books** out already.

Read \`yes\` or \`no\` (has a card?), then the number of books they have out. Print \`True\` or \`False\` using \`and\`.

For \`yes\` and \`1\` the output is \`True\`.`,
      starter: 'card = input()\nbooks = int(input())\n',
      sampleInput: 'yes\n1',
      hints: ['card == "yes" is True or False.', 'print(card == "yes" and books < 3)'],
      tests: [
        { id: 't1', kind: 'io', label: 'Card and 1 book', stdin: 'yes\n1', expected: 'True' },
        { id: 't2', kind: 'io', label: 'No card', stdin: 'no\n0', expected: 'False' },
        { id: 't3', kind: 'io', label: 'Card but 3 books', stdin: 'yes\n3', expected: 'False' },
      ],
    },
    {
      code: 'CS10.3.3-E07',
      title: 'M-Pesa balance',
      difficulty: 'core',
      prompt: `Read three whole numbers: a starting balance, an amount received, and an amount sent. Update \`balance\` using the **assignment operators** \`+=\` and \`-=\`, then print it.

For \`500\`, \`1200\` and \`300\` the output is \`1400\`.`,
      starter: 'balance = int(input())\nreceived = int(input())\nsent = int(input())\n# update balance with += and -=\nprint(balance)\n',
      sampleInput: '500\n1200\n300',
      hints: ['balance += received adds to balance.', 'Then balance -= sent.'],
      tests: [
        { id: 't1', kind: 'io', label: 'Receive then send', stdin: '500\n1200\n300', expected: '1400' },
        { id: 't2', kind: 'io', label: 'Nothing received', stdin: '1000\n0\n250', expected: '750' },
      ],
    },
    {
      code: 'CS10.3.3-E08',
      title: 'Is it a valid identifier?',
      difficulty: 'challenge',
      prompt: `A variable name (an **identifier**) must start with a letter or \`_\`, can only contain letters, digits and \`_\`, and can't be a Python keyword like \`if\` or \`for\`.

Read a word and print \`True\` if it can be used as a variable name, otherwise \`False\`.

**Tip:** \`"total".isidentifier()\` checks the first two rules. For keywords, \`import keyword\` gives you \`keyword.iskeyword(word)\`.`,
      starter: 'import keyword\n\nword = input()\n',
      sampleInput: 'total_marks',
      hints: ['Both rules must hold, so use and.', 'Keywords fail, so use not keyword.iskeyword(word).'],
      tests: [
        { id: 't1', kind: 'io', label: 'total_marks', stdin: 'total_marks', expected: 'True' },
        { id: 't2', kind: 'io', label: 'Starts with a digit', stdin: '2nd_term', expected: 'False' },
        { id: 't3', kind: 'io', label: 'A keyword', stdin: 'while', expected: 'False' },
      ],
    },
  ],

  // ---------------- 3.4 Control Structures ----------------
  '3.4': [
    {
      code: 'CS10.3.4-E07',
      title: 'Countdown',
      difficulty: 'core',
      prompt: `Read a whole number n and count down from n to 1, one number per line, then print \`Liftoff!\`.

For \`3\` the output is:

\`\`\`
3
2
1
Liftoff!
\`\`\``,
      starter: 'n = int(input())\n',
      sampleInput: '3',
      hints: ['range(n, 0, -1) counts down from n to 1.', 'Print Liftoff! after the loop, not inside it.'],
      tests: [
        { id: 't1', kind: 'io', label: 'From 3', stdin: '3', expected: '3\n2\n1\nLiftoff!' },
        { id: 't2', kind: 'io', label: 'From 1', stdin: '1', expected: '1\nLiftoff!' },
      ],
    },
    {
      code: 'CS10.3.4-E08',
      title: 'Harambee',
      difficulty: 'challenge',
      prompt: `Read n and print the numbers from 1 to n, one per line, but:

- for multiples of 3 print \`Hara\`
- for multiples of 5 print \`mbee\`
- for multiples of both 3 and 5 print \`Harambee\`

For \`5\` the output is:

\`\`\`
1
2
Hara
4
mbee
\`\`\``,
      starter: 'n = int(input())\n',
      sampleInput: '15',
      hints: ['Check “both” first: if i % 15 == 0.', 'Then elif i % 3 == 0, elif i % 5 == 0, else print the number.'],
      tests: [
        { id: 't1', kind: 'io', label: 'Up to 5', stdin: '5', expected: '1\n2\nHara\n4\nmbee' },
        { id: 't2', kind: 'io', label: 'Up to 15', stdin: '15', expected: '1\n2\nHara\n4\nmbee\nHara\n7\n8\nHara\nmbee\n11\nHara\n13\n14\nHarambee' },
      ],
    },
  ],

  // ---------------- 3.5 Containers ----------------
  '3.5': [
    {
      code: 'CS10.3.5-E08',
      title: 'Top of the class',
      difficulty: 'core',
      prompt: `Complete \`top_learner(marks)\`. \`marks\` is a dictionary of learner names and marks. Return the **name** of the learner with the highest mark. If two learners tie, return the one that comes first in the dictionary.

\`\`\`python
top_learner({"Amina": 72, "Brian": 85, "Cynthia": 64})   # "Brian"
\`\`\``,
      starter: 'def top_learner(marks):\n    pass\n',
      hints: ['Keep track of the best name and the best mark as you loop with for name in marks:', 'Only replace the best when a mark is greater than (not equal to) the best so far.'],
      tests: [
        { id: 't1', kind: 'function', label: 'Brian has the top mark', call: 'top_learner({"Amina": 72, "Brian": 85, "Cynthia": 64})', expected: '"Brian"' },
        { id: 't2', kind: 'function', label: 'Only one learner', call: 'top_learner({"Zawadi": 50})', expected: '"Zawadi"' },
      ],
    },
  ],

  // ---------------- 3.6 Functions ----------------
  '3.6': [
    {
      code: 'CS10.3.6-E05',
      title: 'Shillings to dollars',
      difficulty: 'core',
      prompt: `Complete \`to_usd(ksh, rate)\`. It returns the amount in US dollars, rounded to 2 decimal places. \`rate\` is how many shillings make one dollar and should **default to 129**.

\`\`\`python
to_usd(1290)        # 10.0
to_usd(500, 125)    # 4.0
\`\`\``,
      starter: 'def to_usd(ksh):\n    pass\n',
      hints: ['Add the parameter with a default value: def to_usd(ksh, rate=129):', 'return round(ksh / rate, 2)'],
      tests: [
        { id: 't1', kind: 'function', label: 'Default rate', call: 'to_usd(1290)', expected: '10.0' },
        { id: 't2', kind: 'function', label: 'Given rate', call: 'to_usd(500, 125)', expected: '4.0' },
      ],
    },
    {
      code: 'CS10.3.6-E06',
      title: 'Average of a list',
      difficulty: 'core',
      prompt: `Complete \`average(nums)\`. Return the average of the numbers in the list, rounded to 2 decimal places. For an **empty list**, return \`0\` instead of crashing.

\`\`\`python
average([70, 80, 90])   # 80.0
average([])             # 0
\`\`\``,
      starter: 'def average(nums):\n    pass\n',
      hints: ['sum(nums) / len(nums) gives the average.', 'Check if len(nums) == 0 first and return 0.'],
      tests: [
        { id: 't1', kind: 'function', label: 'Three marks', call: 'average([70, 80, 90])', expected: '80.0' },
        { id: 't2', kind: 'function', label: 'Empty list', call: 'average([])', expected: '0' },
      ],
    },
    {
      code: 'CS10.3.6-E07',
      title: 'Return, don’t print',
      difficulty: 'core',
      prompt: `\`double(n)\` **prints** the answer, so the program below can't use it and crashes. Change \`double\` so it **returns** the answer instead.

When it works, the program prints \`14\`.`,
      starter: 'def double(n):\n    print(n * 2)\n\nresult = double(5) + 4\nprint(result)\n',
      hints: ['A function that only prints gives back None.', 'Replace print(n * 2) with return n * 2.'],
      tests: [
        { id: 't1', kind: 'io', label: 'The program prints 14', stdin: '', expected: '14' },
        { id: 't2', kind: 'function', label: 'double(7) returns 14', call: 'double(7)', expected: '14' },
      ],
    },
    {
      code: 'CS10.3.6-E08',
      title: 'Factorial by recursion',
      difficulty: 'challenge',
      prompt: `The **factorial** of n is n × (n − 1) × … × 1, and the factorial of 0 is 1. So \`factorial(4)\` is 4 × 3 × 2 × 1 = 24.

Write \`factorial(n)\` using **recursion**: the function calls itself with a smaller number until it reaches 0.`,
      starter: 'def factorial(n):\n    pass\n',
      hints: ['The base case: if n == 0, return 1.', 'Otherwise return n * factorial(n - 1).'],
      tests: [
        { id: 't1', kind: 'function', label: 'factorial(4)', call: 'factorial(4)', expected: '24' },
        { id: 't2', kind: 'function', label: 'factorial(0)', call: 'factorial(0)', expected: '1' },
      ],
    },
  ],
}
