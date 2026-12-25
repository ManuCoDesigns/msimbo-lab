import type { Grade } from './types'
import { grade10Extra } from './grade10.extra'

/**
 * Grade 10 Computer Science, mapped to the KICD Senior School curriculum design (2024).
 * Strand 3.0 Software Development is taught in the lab with auto-graded Python.
 * Strands 1.0 and 2.0 are theory: notes now, quizzes in v1.1.
 */
export const grade10: Grade = {
  level: 10,
  title: 'Grade 10',
  status: 'available',
  strands: [
    {
      code: '1.0',
      title: 'Foundation of Computer Science',
      summary: 'How computers are built, store data and run programs.',
      subStrands: [
        theory('1.1', 'Evolution of Computers', ['Trace the development of computers from early calculating devices to modern systems', 'Classify computers by generation, size and purpose']),
        theory('1.2', 'Computer Architecture', ['Describe the von Neumann architecture', 'Explain how the components of a computer work together']),
        theory('1.3', 'Input/Output (I/O) Devices', ['Identify input and output devices for different tasks', 'Select suitable devices for a given situation']),
        theory('1.4', 'Computer Storage', ['Distinguish primary and secondary storage', 'Compare storage devices by capacity, speed and cost']),
        theory('1.5', 'Central Processing Unit (CPU)', ['Describe the parts of the CPU and their functions', 'Explain the fetch-decode-execute cycle']),
        theory('1.6', 'Operating System (OS)', ['Explain the functions of an operating system', 'Manage files, folders and processes']),
        theory('1.7', 'Computer Setup', ['Set up a computer system safely', 'Install and configure software']),
      ],
    },
    {
      code: '2.0',
      title: 'Computer Networking',
      summary: 'How computers share data across a room, a school and the world.',
      subStrands: [
        theory('2.1', 'Data Communication', ['Explain the elements of data communication', 'Describe modes of data transmission']),
        theory('2.2', 'Data Transmission Media', ['Compare wired and wireless transmission media', 'Choose suitable media for a network']),
        theory('2.3', 'Computer Network Elements', ['Identify network devices and their roles', 'Describe how devices connect on a network']),
        theory('2.4', 'Network Topologies', ['Describe bus, star, ring and mesh topologies', 'Choose a topology for a given setting']),
      ],
    },
    {
      code: '3.0',
      title: 'Software Development',
      summary: 'Design, write and test programs in Python.',
      subStrands: [
        {
          code: '3.1',
          title: 'Computer Programming Concepts',
          mode: 'lab',
          outcomes: [
            'Explain what a program and a programming language are',
            'Distinguish low-level and high-level languages and the translators they use',
            'Write, run and correct a simple program',
          ],
          units: [
            {
              id: 'first-programs',
              title: 'Your first programs',
              lesson: `A **program** is a list of instructions a computer follows exactly, in order. A **programming language** is the set of words and rules we use to write those instructions.

Computers only understand **machine code**: patterns of 0s and 1s. Writing in machine code is slow and error-prone, so we write in a **high-level language** such as Python and let a **translator** turn it into machine code.

| Translator | How it works | Example |
| --- | --- | --- |
| Assembler | Turns assembly language into machine code | NASM |
| Compiler | Translates the whole program before it runs | C, C++ |
| Interpreter | Translates and runs one statement at a time | Python |

Python is interpreted, so you can run a line and see the result straight away.

### print()

\`print()\` shows text on the screen. Text goes inside quotes; each \`print\` starts a new line.

\`\`\`python
print("Jambo!")
print("Karibu to Msimbo Lab.")
\`\`\`

### input()

\`input()\` waits for the user to type a line and gives it back as text. Store it in a **variable** so you can use it later.

\`\`\`python
name = input("What is your name? ")
print("Hello,", name)
\`\`\`

When you press **Run**, the lines in the **Program input** box are typed into \`input()\` for you, one line per call.

### Errors are normal

A **syntax error** means Python can't understand a line, like a missing bracket or quote. Python tells you the line number. Read it, fix the line, run again. Every programmer does this all day.`,
              exercises: [
                {
                  code: 'CS10.3.1-E01',
                  title: 'Hello, World',
                  difficulty: 'core',
                  prompt: `Write a program that prints exactly these two lines:

\`\`\`
Hello, World!
I am learning Python.
\`\`\``,
                  starter: '# Print two lines below\n',
                  hints: ['Use print() once for each line.', 'Text must be inside quotes, and capital letters and full stops must match.'],
                  tests: [{ id: 't1', kind: 'io', label: 'Prints both lines exactly', stdin: '', expected: 'Hello, World!\nI am learning Python.' }],
                },
                {
                  code: 'CS10.3.1-E02',
                  title: 'Welcome to the lab',
                  difficulty: 'core',
                  prompt: `Read a learner's name, then print a welcome message.

**Input:** one line, a name.
**Output:** \`Welcome to the lab, <name>!\`

For the input \`Amina\` the output is:

\`\`\`
Welcome to the lab, Amina!
\`\`\``,
                  starter: 'name = input("Enter your name: ")\n# print the welcome message\n',
                  sampleInput: 'Amina',
                  hints: ['Join text and a variable with + : "Welcome to the lab, " + name + "!"', 'Or use an f-string: f"Welcome to the lab, {name}!"'],
                  tests: [
                    { id: 't1', kind: 'io', label: 'Amina is welcomed', stdin: 'Amina', expected: 'Welcome to the lab, Amina!' },
                    { id: 't2', kind: 'io', label: 'Kiprono is welcomed', stdin: 'Kiprono', expected: 'Welcome to the lab, Kiprono!' },
                  ],
                },
                {
                  code: 'CS10.3.1-E03',
                  title: 'Fix the bugs',
                  difficulty: 'core',
                  prompt: `This program has **two syntax errors**. Run it, read the error message, fix the line, and repeat until it prints:

\`\`\`
Jambo, Kenya!
Python is fun.
\`\`\``,
                  starter: 'print("Jambo, Kenya!"\nprint(Python is fun.)\n',
                  hints: ['The first line is missing a closing bracket.', 'Text on the second line must be inside quotes.'],
                  tests: [{ id: 't1', kind: 'io', label: 'Prints both lines', stdin: '', expected: 'Jambo, Kenya!\nPython is fun.' }],
                },
              ],
            },
          ],
        },
        {
          code: '3.2',
          title: 'Program Development',
          mode: 'lab',
          outcomes: [
            'Describe the stages of program development',
            'Express a solution as an algorithm, pseudocode or flowchart',
            'Turn an algorithm into a working, tested program',
          ],
          units: [
            {
              id: 'algorithms',
              title: 'From problem to program',
              lesson: `Good programs are planned before they are typed. The **program development cycle** has these stages:

1. **Problem definition:** what must the program do? What goes in, what comes out?
2. **Design:** write the steps as an **algorithm**, using pseudocode or a flowchart.
3. **Coding:** turn the algorithm into a programming language.
4. **Testing and debugging:** run it with different inputs and fix the errors.
5. **Documentation:** explain how to use and maintain it.
6. **Maintenance:** improve it as needs change.

### Pseudocode

Pseudocode is plain-English steps that look a little like code:

\`\`\`
START
  READ length, width
  area ← length × width
  PRINT area
STOP
\`\`\`

### From pseudocode to Python

Every line of the pseudocode becomes a line of Python. \`input()\` always returns text, so convert numbers with \`int()\` or \`float()\`.

\`\`\`python
length = int(input("Length: "))
width = int(input("Width: "))
area = length * width
print(area)
\`\`\`

### Testing

Test with normal values, with edge values (0, very large numbers), and with values that should be rejected. The checks under each exercise do exactly this.`,
              exercises: [
                {
                  code: 'CS10.3.2-E01',
                  title: 'Area of a classroom',
                  difficulty: 'core',
                  prompt: `A classroom floor is a rectangle. Read its **length** and **width** in metres (whole numbers) and print the area.

**Input:** two lines: length, then width.
**Output:** the area as a whole number.

\`\`\`
START
  READ length, width
  area ← length × width
  PRINT area
STOP
\`\`\``,
                  starter: '# Turn the pseudocode into Python\n',
                  sampleInput: '9\n7',
                  hints: ['Read each value with int(input()).', 'Multiply and print the result.'],
                  tests: [
                    { id: 't1', kind: 'io', label: '9 m by 7 m gives 63', stdin: '9\n7', expected: '63' },
                    { id: 't2', kind: 'io', label: '12 m by 8 m gives 96', stdin: '12\n8', expected: '96' },
                  ],
                },
                {
                  code: 'CS10.3.2-E02',
                  title: 'Average of three marks',
                  difficulty: 'core',
                  prompt: `Read three marks (whole numbers) and print their average **rounded to 2 decimal places**.

**Input:** three lines, one mark each.
**Output:** the average, e.g. \`67.33\`.

Use \`round(value, 2)\`.`,
                  starter: '',
                  sampleInput: '70\n65\n67',
                  hints: ['Add the three marks, then divide by 3.', 'print(round(total / 3, 2))'],
                  tests: [
                    { id: 't1', kind: 'io', label: '70, 65, 67 gives 67.33', stdin: '70\n65\n67', expected: '67.33' },
                    { id: 't2', kind: 'io', label: '80, 90, 100 gives 90.0', stdin: '80\n90\n100', expected: '90.0' },
                  ],
                },
                {
                  code: 'CS10.3.2-E03',
                  title: 'Minutes to hours',
                  difficulty: 'challenge',
                  prompt: `A games period lasted a number of minutes. Convert it to hours and minutes.

**Input:** one whole number of minutes.
**Output:** \`<h> hours <m> minutes\`

For \`135\` the output is \`2 hours 15 minutes\`.

Write the algorithm first in a comment, then the code.`,
                  starter: '# Algorithm:\n# 1.\n# 2.\n# 3.\n\n',
                  sampleInput: '135',
                  hints: ['// gives whole hours: 135 // 60 is 2.', '% gives the minutes left over: 135 % 60 is 15.'],
                  tests: [
                    { id: 't1', kind: 'io', label: '135 minutes', stdin: '135', expected: '2 hours 15 minutes' },
                    { id: 't2', kind: 'io', label: '60 minutes', stdin: '60', expected: '1 hours 0 minutes' },
                  ],
                },
              ],
            },
          ],
        },
        {
          code: '3.3',
          title: 'Identifiers and Operators',
          mode: 'lab',
          outcomes: [
            'Name identifiers following the rules of the language',
            'Use data types: int, float, str and bool',
            'Apply arithmetic, relational and logical operators',
          ],
          units: [
            {
              id: 'variables-operators',
              title: 'Variables, types and operators',
              lesson: `An **identifier** is a name you give to a variable or function. In Python a name:

- starts with a letter or underscore: \`mark\`, \`_total\`
- contains only letters, digits and underscores: \`mark_1\`
- is not a keyword such as \`if\`, \`for\` or \`class\`
- is case-sensitive: \`Mark\` and \`mark\` are different

### Data types

| Type | Holds | Example |
| --- | --- | --- |
| \`int\` | whole numbers | \`45\` |
| \`float\` | decimal numbers | \`3.75\` |
| \`str\` | text | \`"Bomet"\` |
| \`bool\` | True or False | \`True\` |

\`\`\`python
fees = 4500
rate = 0.16
county = "Bomet"
cleared = False
print(type(fees), type(rate), type(county), type(cleared))
\`\`\`

### Arithmetic operators

\`+ - * /\` work as in maths. Two more are very useful: \`//\` gives the whole-number part of a division and \`%\` gives the remainder.

\`\`\`python
print(17 / 5)   # 3.4
print(17 // 5)  # 3
print(17 % 5)   # 2
print(2 ** 3)   # 8
\`\`\`

### Relational and logical operators

Relational operators compare values and give a \`bool\`: \`== != < > <= >=\`. Logical operators combine them: \`and\`, \`or\`, \`not\`.

\`\`\`python
age = 17
has_id = True
print(age >= 18 and has_id)
print(age >= 18 or has_id)
\`\`\``,
              exercises: [
                {
                  code: 'CS10.3.3-E01',
                  title: 'Simple interest',
                  difficulty: 'core',
                  prompt: `A SACCO lends money at simple interest. Read the **principal** P, the **rate** R (percent per year) and the **time** T (years), all as decimals. Print the interest, rounded to 2 decimal places.

SI = P × R × T ÷ 100

**Input:** three lines: P, R, T.
**Output:** the interest, e.g. \`1350.0\`.`,
                  starter: '',
                  sampleInput: '15000\n4.5\n2',
                  hints: ['Read each value with float(input()).', 'print(round(p * r * t / 100, 2))'],
                  tests: [
                    { id: 't1', kind: 'io', label: '15000 at 4.5% for 2 years', stdin: '15000\n4.5\n2', expected: '1350.0' },
                    { id: 't2', kind: 'io', label: '2000 at 12% for 1.5 years', stdin: '2000\n12\n1.5', expected: '360.0' },
                  ],
                },
                {
                  code: 'CS10.3.3-E02',
                  title: 'Change in coins',
                  difficulty: 'core',
                  prompt: `A canteen gives change using **20-shilling coins** first, then **1-shilling coins**. Read an amount in shillings and print how many of each coin.

**Input:** one whole number.
**Output:** two lines:

\`\`\`
20 bob coins: <n>
1 bob coins: <m>
\`\`\``,
                  starter: 'amount = int(input("Amount: "))\n',
                  sampleInput: '87',
                  hints: ['amount // 20 gives the number of 20 bob coins.', 'amount % 20 gives what is left over.'],
                  tests: [
                    { id: 't1', kind: 'io', label: '87 shillings', stdin: '87', expected: '20 bob coins: 4\n1 bob coins: 7' },
                    { id: 't2', kind: 'io', label: '40 shillings', stdin: '40', expected: '20 bob coins: 2\n1 bob coins: 0' },
                  ],
                },
                {
                  code: 'CS10.3.3-E03',
                  title: 'Celsius to Fahrenheit',
                  difficulty: 'core',
                  prompt: `Read a temperature in °C and print it in °F, rounded to 1 decimal place.

F = C × 9 ÷ 5 + 32

**Input:** one decimal number.
**Output:** e.g. \`77.0\``,
                  starter: '',
                  sampleInput: '25',
                  hints: ['c = float(input())', 'print(round(c * 9 / 5 + 32, 1))'],
                  tests: [
                    { id: 't1', kind: 'io', label: '25 °C is 77.0 °F', stdin: '25', expected: '77.0' },
                    { id: 't2', kind: 'io', label: '-40 °C is -40.0 °F', stdin: '-40', expected: '-40.0' },
                  ],
                },
                {
                  code: 'CS10.3.3-E04',
                  title: 'Can they vote?',
                  difficulty: 'challenge',
                  prompt: `A person can vote if they are **18 or older** and **have an ID card**. Read their age and whether they have an ID (\`yes\` or \`no\`). Print \`True\` or \`False\` using **one logical expression**, with no \`if\`.

**Input:** two lines: age, then yes/no.
**Output:** \`True\` or \`False\``,
                  starter: 'age = int(input())\nhas_id = input()\n',
                  sampleInput: '19\nyes',
                  hints: ['has_id == "yes" is a bool.', 'Combine two comparisons with and.'],
                  tests: [
                    { id: 't1', kind: 'io', label: '19 with an ID', stdin: '19\nyes', expected: 'True' },
                    { id: 't2', kind: 'io', label: '19 without an ID', stdin: '19\nno', expected: 'False' },
                  ],
                },
              ],
            },
          ],
        },
        {
          code: '3.4',
          title: 'Control Structures',
          mode: 'lab',
          outcomes: [
            'Use sequence, selection and iteration in programs',
            'Write if, if-else and if-elif-else statements',
            'Use for and while loops with break and continue',
          ],
          units: [
            {
              id: 'selection',
              title: 'Making decisions',
              lesson: `Programs run top to bottom (**sequence**) unless a control structure changes the flow.

### Selection: if, elif, else

\`\`\`python
mark = 72
if mark >= 80:
    print("A")
elif mark >= 65:
    print("B")
else:
    print("Keep going")
\`\`\`

Python checks each condition in order and runs **only the first** block that is True. The indented lines (4 spaces) belong to that block, and a wrong indent is an error.

Check the most restrictive condition first. If you test \`mark >= 40\` before \`mark >= 80\`, every A becomes a D.`,
              exercises: [
                {
                  code: 'CS10.3.4-E01',
                  title: 'Grade calculator',
                  difficulty: 'core',
                  prompt: `Read a mark and print its grade.

| Mark | Grade |
| --- | --- |
| 80–100 | A |
| 65–79 | B |
| 50–64 | C |
| 40–49 | D |
| 0–39 | E |

Marks below 0 or above 100 print \`Invalid mark\`.`,
                  starter: 'mark = int(input("Mark: "))\n',
                  sampleInput: '85',
                  hints: ['Check for an invalid mark first.', 'Then go from the highest grade down with elif.'],
                  tests: [
                    { id: 't1', kind: 'io', label: '85 is an A', stdin: '85', expected: 'A' },
                    { id: 't2', kind: 'io', label: '50 is a C', stdin: '50', expected: 'C' },
                    { id: 't3', kind: 'io', label: '120 is invalid', stdin: '120', expected: 'Invalid mark' },
                  ],
                },
                {
                  code: 'CS10.3.4-E02',
                  title: 'Leap year',
                  difficulty: 'challenge',
                  prompt: `A year is a leap year if it is divisible by 4, **except** years divisible by 100, which are leap years only if they are also divisible by 400.

Read a year and print \`Leap year\` or \`Not a leap year\`.`,
                  starter: 'year = int(input())\n',
                  sampleInput: '2028',
                  hints: ['year % 4 == 0 tests divisibility by 4.', '(year % 4 == 0 and year % 100 != 0) or year % 400 == 0'],
                  tests: [
                    { id: 't1', kind: 'io', label: '2028', stdin: '2028', expected: 'Leap year' },
                    { id: 't2', kind: 'io', label: '1900', stdin: '1900', expected: 'Not a leap year' },
                  ],
                },
              ],
            },
            {
              id: 'loops',
              title: 'Repeating with loops',
              lesson: `**Iteration** repeats a block of code.

### for loops

Use \`for\` when you know how many times to repeat. \`range(1, 6)\` gives 1, 2, 3, 4, 5. It stops **before** 6.

\`\`\`python
for i in range(1, 6):
    print(i, "x 7 =", i * 7)
\`\`\`

### while loops

Use \`while\` when you repeat **until something happens**.

\`\`\`python
balance = 1000
weeks = 0
while balance > 0:
    balance = balance - 300
    weeks = weeks + 1
print(weeks)
\`\`\`

### break and continue

\`break\` leaves the loop at once. \`continue\` skips to the next round.

\`\`\`python
for n in range(1, 10):
    if n % 2 == 0:
        continue
    if n > 7:
        break
    print(n)
\`\`\``,
              exercises: [
                {
                  code: 'CS10.3.4-E03',
                  title: 'Multiplication table',
                  difficulty: 'core',
                  prompt: `Read a number n and print its multiplication table from 1 to 10, one line each:

\`\`\`
7 x 1 = 7
7 x 2 = 14
...
7 x 10 = 70
\`\`\``,
                  starter: 'n = int(input())\n',
                  sampleInput: '7',
                  hints: ['for i in range(1, 11):', 'print(f"{n} x {i} = {n * i}")'],
                  tests: [{ id: 't1', kind: 'io', label: 'Table of 7', stdin: '7', expected: Array.from({ length: 10 }, (_, i) => `7 x ${i + 1} = ${7 * (i + 1)}`).join('\n') }],
                },
                {
                  code: 'CS10.3.4-E04',
                  title: 'Total until zero',
                  difficulty: 'core',
                  prompt: `A cashier types the prices of items one per line, then \`0\` to finish. Print the total.

**Input:** whole numbers, ending with 0.
**Output:** \`Total: <sum>\``,
                  starter: 'total = 0\n',
                  sampleInput: '50\n120\n30\n0',
                  hints: ['Read the first price before the loop, then loop while price != 0.', 'Or use while True: with break when the price is 0.'],
                  tests: [
                    { id: 't1', kind: 'io', label: '50, 120, 30', stdin: '50\n120\n30\n0', expected: 'Total: 200' },
                    { id: 't2', kind: 'io', label: 'Nothing bought', stdin: '0', expected: 'Total: 0' },
                  ],
                },
                {
                  code: 'CS10.3.4-E05',
                  title: 'Jambo Kenya',
                  difficulty: 'core',
                  prompt: `Read n and print the numbers from 1 to n, but:

- for multiples of 3 print \`Jambo\`
- for multiples of 5 print \`Kenya\`
- for multiples of both print \`JamboKenya\`

For n = 5:

\`\`\`
1
2
Jambo
4
Kenya
\`\`\``,
                  starter: 'n = int(input())\n',
                  sampleInput: '15',
                  hints: ['Check "multiple of both" first: i % 15 == 0.', 'Use if / elif / elif / else inside the loop.'],
                  tests: [
                    { id: 't1', kind: 'io', label: 'Up to 5', stdin: '5', expected: '1\n2\nJambo\n4\nKenya' },
                    { id: 't2', kind: 'io', label: 'Up to 15', stdin: '15', expected: '1\n2\nJambo\n4\nKenya\nJambo\n7\n8\nJambo\nKenya\n11\nJambo\n13\n14\nJamboKenya' },
                  ],
                },
                {
                  code: 'CS10.3.4-E06',
                  title: 'Prime or not',
                  difficulty: 'challenge',
                  prompt: `Read a whole number n (n ≥ 2). Print \`Prime\` if it has no divisors other than 1 and itself, otherwise \`Not prime\`.

Use a loop with **break** to stop as soon as you find a divisor.`,
                  starter: 'n = int(input())\n',
                  sampleInput: '29',
                  hints: ['Try every d from 2 up to n - 1.', 'If n % d == 0, it is not prime: break.', 'A for loop can have an else block that runs only if the loop did not break.'],
                  tests: [
                    { id: 't1', kind: 'io', label: '29 is prime', stdin: '29', expected: 'Prime' },
                    { id: 't2', kind: 'io', label: '21 is not prime', stdin: '21', expected: 'Not prime' },
                  ],
                },
              ],
            },
          ],
        },
        {
          code: '3.5',
          title: 'Containers',
          mode: 'lab',
          outcomes: [
            'Use lists, tuples, dictionaries and sets',
            'Search a container with sequential and binary search',
            'Sort data and use a list as a stack or queue',
          ],
          units: [
            {
              id: 'lists-dicts',
              title: 'Lists and dictionaries',
              lesson: `A **container** holds many values under one name.

| Container | Written as | Ordered | Changeable | Duplicates |
| --- | --- | --- | --- | --- |
| list | \`[3, 1, 3]\` | yes | yes | yes |
| tuple | \`(3, 1, 3)\` | yes | no | yes |
| set | \`{3, 1}\` | no | yes | no |
| dictionary | \`{"Bomet": "Bomet"}\` | yes | yes | keys are unique |

### Lists

\`\`\`python
marks = [72, 58, 91, 64]
marks.append(80)
print(marks[0], marks[-1], len(marks))
print(max(marks), min(marks), sum(marks) / len(marks))
for m in marks:
    print(m)
\`\`\`

### Dictionaries

A dictionary links a **key** to a **value**.

\`\`\`python
capitals = {"Uasin Gishu": "Eldoret", "Turkana": "Lodwar"}
print(capitals["Turkana"])
print(capitals.get("Kisii", "Unknown county"))
\`\`\``,
              exercises: [
                {
                  code: 'CS10.3.5-E01',
                  title: 'Class marks',
                  difficulty: 'core',
                  prompt: `Read a number n, then n marks (one per line). Store them in a list and print:

\`\`\`
Highest: <max>
Lowest: <min>
Average: <average rounded to 1 decimal place>
\`\`\``,
                  starter: 'n = int(input())\nmarks = []\n',
                  sampleInput: '4\n72\n58\n91\n64',
                  hints: ['Loop n times and marks.append(int(input())).', 'max(), min() and sum() work on lists.'],
                  tests: [
                    { id: 't1', kind: 'io', label: 'Four marks', stdin: '4\n72\n58\n91\n64', expected: 'Highest: 91\nLowest: 58\nAverage: 71.2' },
                    { id: 't2', kind: 'io', label: 'One mark', stdin: '1\n50', expected: 'Highest: 50\nLowest: 50\nAverage: 50.0' },
                  ],
                },
                {
                  code: 'CS10.3.5-E02',
                  title: 'County headquarters',
                  difficulty: 'core',
                  prompt: `Complete the function \`headquarters(county)\`. It returns the county's headquarters town from the dictionary, or \`"Unknown county"\` if the county is not in it.`,
                  starter: `HQ = {
    "Uasin Gishu": "Eldoret",
    "Turkana": "Lodwar",
    "Trans Nzoia": "Kitale",
    "Elgeyo-Marakwet": "Iten",
    "Baringo": "Kabarnet",
    "Bomet": "Bomet",
}

def headquarters(county):
    # return the town, or "Unknown county"
    pass
`,
                  hints: ['HQ.get(county, "Unknown county") does it in one line.', 'Or: if county in HQ: return HQ[county]'],
                  tests: [
                    { id: 't1', kind: 'function', label: 'Turkana', call: 'headquarters("Turkana")', expected: '"Lodwar"' },
                    { id: 't2', kind: 'function', label: 'A county not in the list', call: 'headquarters("Atlantis")', expected: '"Unknown county"' },
                  ],
                },
                {
                  code: 'CS10.3.5-E03',
                  title: 'Unique visitors',
                  difficulty: 'challenge',
                  prompt: `Complete \`unique_count(names)\`. It returns how many **different** names are in the list. Use a set.`,
                  starter: 'def unique_count(names):\n    pass\n',
                  hints: ['set(names) removes duplicates.', 'len() of the set is the answer.'],
                  tests: [
                    { id: 't1', kind: 'function', label: 'Duplicates are counted once', call: 'unique_count(["Amina", "Otieno", "Amina"])', expected: '2' },
                    { id: 't2', kind: 'function', label: 'Empty list', call: 'unique_count([])', expected: '0' },
                  ],
                },
              ],
            },
            {
              id: 'search-sort',
              title: 'Searching, sorting and stacks',
              lesson: `### Sequential search

Check each item in turn until you find the target. Works on any list.

\`\`\`python
def find(items, target):
    for i in range(len(items)):
        if items[i] == target:
            return i
    return -1

print(find([4, 9, 2], 9))
\`\`\`

### Binary search

On a **sorted** list, look at the middle item and throw away the half that can't hold the target. A list of 1,000 items needs at most 10 checks.

### Bubble sort

Compare neighbours and swap them if they are in the wrong order. After each pass, the largest remaining value has "bubbled" to the end.

\`\`\`python
nums = [5, 1, 4, 2]
for p in range(len(nums) - 1):
    for i in range(len(nums) - 1 - p):
        if nums[i] > nums[i + 1]:
            nums[i], nums[i + 1] = nums[i + 1], nums[i]
print(nums)
\`\`\`

### Stacks and queues

A **stack** is last in, first out: \`append()\` to push, \`pop()\` to remove the top. A **queue** is first in, first out: \`append()\` to join, \`pop(0)\` to serve the front.`,
              exercises: [
                {
                  code: 'CS10.3.5-E04',
                  title: 'Sequential search',
                  difficulty: 'core',
                  prompt: `Complete \`find_position(items, target)\`. Return the index of the **first** item equal to target, or \`-1\` if it is not there. Don't use \`.index()\`.`,
                  starter: 'def find_position(items, target):\n    pass\n',
                  hints: ['Loop with for i in range(len(items)).', 'Return i as soon as items[i] == target; return -1 after the loop.'],
                  tests: [
                    { id: 't1', kind: 'function', label: 'Finds 9 at index 1', call: 'find_position([4, 9, 2], 9)', expected: '1' },
                    { id: 't2', kind: 'function', label: 'Missing item gives -1', call: 'find_position([4, 9, 2], 7)', expected: '-1' },
                  ],
                },
                {
                  code: 'CS10.3.5-E05',
                  title: 'Bubble sort',
                  difficulty: 'core',
                  prompt: `Complete \`bubble_sort(nums)\`. Return a new list sorted from smallest to largest **without** using \`sort()\` or \`sorted()\`.`,
                  starter: 'def bubble_sort(nums):\n    nums = list(nums)\n    # sort nums here\n    return nums\n',
                  hints: ['Two nested loops: passes, then neighbours.', 'Swap with nums[i], nums[i + 1] = nums[i + 1], nums[i]'],
                  tests: [
                    { id: 't1', kind: 'function', label: 'Sorts four numbers', call: 'bubble_sort([5, 1, 4, 2])', expected: '[1, 2, 4, 5]' },
                    { id: 't2', kind: 'function', label: 'Already sorted', call: 'bubble_sort([1, 2, 3])', expected: '[1, 2, 3]' },
                    { id: 't3', kind: 'assert', label: 'Does not use sort() or sorted()', check: 'assert "sort(" not in __source__.replace("bubble_sort(", ""), "Write the sort yourself without sort() or sorted()"' },
                  ],
                },
                {
                  code: 'CS10.3.5-E06',
                  title: 'Binary search',
                  difficulty: 'challenge',
                  prompt: `Complete \`binary_search(items, target)\`. \`items\` is sorted. Return the index of target or \`-1\`, using binary search.`,
                  starter: 'def binary_search(items, target):\n    low = 0\n    high = len(items) - 1\n    # loop while low <= high\n    return -1\n',
                  hints: ['mid = (low + high) // 2', 'If items[mid] < target, the target is in the right half: low = mid + 1.'],
                  tests: [
                    { id: 't1', kind: 'function', label: 'Finds 23', call: 'binary_search([2, 5, 8, 12, 16, 23, 38], 23)', expected: '5' },
                    { id: 't2', kind: 'function', label: 'Missing value', call: 'binary_search([2, 5, 8, 12], 7)', expected: '-1' },
                  ],
                },
                {
                  code: 'CS10.3.5-E07',
                  title: 'Balanced brackets',
                  difficulty: 'challenge',
                  prompt: `Use a list as a **stack** to complete \`balanced(text)\`. Return \`True\` if every \`(\`, \`[\` and \`{\` is closed in the right order, otherwise \`False\`.

\`balanced("(a[1]{2})")\` is \`True\`; \`balanced("(]")\` is \`False\`.`,
                  starter: 'def balanced(text):\n    stack = []\n    pairs = {")": "(", "]": "[", "}": "{"}\n    # your code\n',
                  hints: ['Push every opening bracket.', 'On a closing bracket, the stack must be non-empty and its top must match.', 'At the end the stack must be empty.'],
                  tests: [
                    { id: 't1', kind: 'function', label: 'Nested and balanced', call: 'balanced("(a[1]{2})")', expected: 'True' },
                    { id: 't2', kind: 'function', label: 'Wrong closing bracket', call: 'balanced("(]")', expected: 'False' },
                  ],
                },
              ],
            },
          ],
        },
        {
          code: '3.6',
          title: 'Functions',
          mode: 'lab',
          outcomes: [
            'Distinguish built-in and user-defined functions',
            'Pass parameters and return values',
            'Explain local and global scope and build modular programs',
          ],
          units: [
            {
              id: 'functions',
              title: 'Writing functions',
              lesson: `A **function** is a named block of code that does one job. Python has **built-in** functions such as \`print()\`, \`len()\` and \`round()\`. You write **user-defined** functions with \`def\`.

\`\`\`python
def rectangle_area(length, width):
    return length * width

print(rectangle_area(9, 7))
\`\`\`

- \`length\` and \`width\` are **formal parameters**; \`9\` and \`7\` are the **actual parameters** (arguments).
- \`return\` sends a value back to the caller. A function with no return gives \`None\`.

### Default parameters

\`\`\`python
def greet(name, greeting="Habari"):
    return f"{greeting}, {name}!"

print(greet("Amina"))
print(greet("Amina", "Sasa"))
\`\`\`

### Scope

A variable created inside a function is **local**: it disappears when the function ends. To change a variable defined outside, declare it \`global\`. Use this sparingly; returning a value is usually clearer.

\`\`\`python
count = 0

def add_one():
    global count
    count = count + 1

add_one()
add_one()
print(count)
\`\`\`

### Modular programs

Split a big problem into small functions that each do one thing and can be tested on their own. That is exactly how the checks in this lab test your code.`,
              exercises: [
                {
                  code: 'CS10.3.6-E01',
                  title: 'Circle area',
                  difficulty: 'core',
                  prompt: `Complete \`circle_area(r)\`. Return the area of a circle of radius r, using \`math.pi\`, rounded to 2 decimal places.`,
                  starter: 'import math\n\ndef circle_area(r):\n    pass\n',
                  hints: ['Area = pi × r × r', 'return round(math.pi * r * r, 2)'],
                  tests: [
                    { id: 't1', kind: 'function', label: 'Radius 7', call: 'circle_area(7)', expected: '153.94' },
                    { id: 't2', kind: 'function', label: 'Radius 0', call: 'circle_area(0)', expected: '0.0' },
                  ],
                },
                {
                  code: 'CS10.3.6-E02',
                  title: 'Greeting with a default',
                  difficulty: 'core',
                  prompt: `Complete \`greet(name, greeting)\` so that \`greeting\` defaults to \`"Habari"\`. It returns \`"<greeting>, <name>!"\`.`,
                  starter: 'def greet(name):\n    pass\n',
                  hints: ['Add the parameter with a default: def greet(name, greeting="Habari"):', 'Return an f-string.'],
                  tests: [
                    { id: 't1', kind: 'function', label: 'Uses the default', call: 'greet("Amina")', expected: '"Habari, Amina!"' },
                    { id: 't2', kind: 'function', label: 'Uses a given greeting', call: 'greet("Kiprono", "Sasa")', expected: '"Sasa, Kiprono!"' },
                  ],
                },
                {
                  code: 'CS10.3.6-E03',
                  title: 'Fix the counter',
                  difficulty: 'core',
                  prompt: `\`increment()\` should add 1 to the **global** variable \`count\` each time it is called, but it crashes. Fix it.`,
                  starter: 'count = 0\n\ndef increment():\n    count = count + 1\n',
                  hints: ['Python treats count inside the function as a new local variable.', 'Add global count as the first line of the function.'],
                  tests: [{ id: 't1', kind: 'assert', label: 'Two calls make count 2', check: 'increment()\nincrement()\nassert count == 2, f"count is {count}, expected 2"' }],
                },
                {
                  code: 'CS10.3.6-E04',
                  title: 'School fees balance',
                  difficulty: 'challenge',
                  prompt: `A mini-project for the bursar. Write two functions:

1. \`balance(total, payments)\` returns \`total\` minus the sum of the list \`payments\`.
2. \`status(total, payments)\` uses \`balance()\` and returns:
   - \`"Cleared"\` if the balance is 0
   - \`"Owing KSh <amount>"\` if the balance is more than 0
   - \`"Overpaid KSh <amount>"\` if the balance is less than 0 (show the amount as a positive number)`,
                  starter: 'def balance(total, payments):\n    pass\n\ndef status(total, payments):\n    pass\n',
                  hints: ['sum(payments) adds up the list.', 'abs() turns a negative number positive.', 'Call balance() inside status() instead of repeating the sum.'],
                  tests: [
                    { id: 't1', kind: 'function', label: 'Balance after two payments', call: 'balance(25000, [10000, 8000])', expected: '7000' },
                    { id: 't2', kind: 'function', label: 'Owing', call: 'status(25000, [10000, 8000])', expected: '"Owing KSh 7000"' },
                    { id: 't3', kind: 'function', label: 'Cleared', call: 'status(25000, [25000])', expected: '"Cleared"' },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}

// More practice: add the extra exercises to the last unit of each sub-strand.
for (const strand of grade10.strands) {
  for (const sub of strand.subStrands) {
    const extra = grade10Extra[sub.code]
    if (extra && sub.units.length) sub.units[sub.units.length - 1].exercises.push(...extra)
  }
}

function theory(code: string, title: string, outcomes: string[]) {
  return { code, title, mode: 'theory' as const, outcomes, units: [] }
}
