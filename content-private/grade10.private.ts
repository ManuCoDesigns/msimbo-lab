import type { PrivateExercise } from '../src/content/types'

/**
 * Reference solutions and hidden tests. Never imported by the web app.
 * Used by scripts/check-content.ts (CI) and scripts/build-seed.ts (database seed).
 */
export const grade10Private: PrivateExercise[] = [
  {
    code: 'CS10.3.1-E01',
    solution: 'print("Hello, World!")\nprint("I am learning Python.")\n',
    hiddenTests: [],
  },
  {
    code: 'CS10.3.1-E02',
    solution: 'name = input("Enter your name: ")\nprint(f"Welcome to the lab, {name}!")\n',
    hiddenTests: [{ id: 'h1', kind: 'io', label: 'A two-word name', stdin: 'Mary Chebet', expected: 'Welcome to the lab, Mary Chebet!', hidden: true }],
  },
  {
    code: 'CS10.3.1-E03',
    solution: 'print("Jambo, Kenya!")\nprint("Python is fun.")\n',
    hiddenTests: [],
  },
  {
    code: 'CS10.3.2-E01',
    solution: 'length = int(input())\nwidth = int(input())\nprint(length * width)\n',
    hiddenTests: [
      { id: 'h1', kind: 'io', label: 'Zero width', stdin: '10\n0', expected: '0', hidden: true },
      { id: 'h2', kind: 'io', label: 'Large hall', stdin: '40\n25', expected: '1000', hidden: true },
    ],
  },
  {
    code: 'CS10.3.2-E02',
    solution: 'a = int(input())\nb = int(input())\nc = int(input())\nprint(round((a + b + c) / 3, 2))\n',
    hiddenTests: [{ id: 'h1', kind: 'io', label: 'All zero', stdin: '0\n0\n0', expected: '0.0', hidden: true }],
  },
  {
    code: 'CS10.3.2-E03',
    solution: 'm = int(input())\nprint(f"{m // 60} hours {m % 60} minutes")\n',
    hiddenTests: [
      { id: 'h1', kind: 'io', label: 'Less than an hour', stdin: '45', expected: '0 hours 45 minutes', hidden: true },
      { id: 'h2', kind: 'io', label: 'A long day', stdin: '481', expected: '8 hours 1 minutes', hidden: true },
    ],
  },
  {
    code: 'CS10.3.3-E01',
    solution: 'p = float(input())\nr = float(input())\nt = float(input())\nprint(round(p * r * t / 100, 2))\n',
    hiddenTests: [{ id: 'h1', kind: 'io', label: 'Fractional result', stdin: '1234.5\n3.3\n1', expected: '40.74', hidden: true }],
  },
  {
    code: 'CS10.3.3-E02',
    solution: 'amount = int(input())\nprint(f"20 bob coins: {amount // 20}")\nprint(f"1 bob coins: {amount % 20}")\n',
    hiddenTests: [{ id: 'h1', kind: 'io', label: 'Less than 20', stdin: '13', expected: '20 bob coins: 0\n1 bob coins: 13', hidden: true }],
  },
  {
    code: 'CS10.3.3-E03',
    solution: 'c = float(input())\nprint(round(c * 9 / 5 + 32, 1))\n',
    hiddenTests: [{ id: 'h1', kind: 'io', label: 'Body temperature', stdin: '36.6', expected: '97.9', hidden: true }],
  },
  {
    code: 'CS10.3.3-E04',
    solution: 'age = int(input())\nhas_id = input()\nprint(age >= 18 and has_id == "yes")\n',
    hiddenTests: [
      { id: 'h1', kind: 'io', label: 'Exactly 18 with an ID', stdin: '18\nyes', expected: 'True', hidden: true },
      { id: 'h2', kind: 'io', label: '16 with an ID', stdin: '16\nyes', expected: 'False', hidden: true },
    ],
  },
  {
    code: 'CS10.3.4-E01',
    solution: `mark = int(input())
if mark < 0 or mark > 100:
    print("Invalid mark")
elif mark >= 80:
    print("A")
elif mark >= 65:
    print("B")
elif mark >= 50:
    print("C")
elif mark >= 40:
    print("D")
else:
    print("E")
`,
    hiddenTests: [
      { id: 'h1', kind: 'io', label: 'Boundary 79', stdin: '79', expected: 'B', hidden: true },
      { id: 'h2', kind: 'io', label: 'Boundary 40', stdin: '40', expected: 'D', hidden: true },
      { id: 'h3', kind: 'io', label: 'Zero', stdin: '0', expected: 'E', hidden: true },
      { id: 'h4', kind: 'io', label: 'Negative', stdin: '-5', expected: 'Invalid mark', hidden: true },
      { id: 'h5', kind: 'io', label: 'Full marks', stdin: '100', expected: 'A', hidden: true },
    ],
  },
  {
    code: 'CS10.3.4-E02',
    solution: 'year = int(input())\nif (year % 4 == 0 and year % 100 != 0) or year % 400 == 0:\n    print("Leap year")\nelse:\n    print("Not a leap year")\n',
    hiddenTests: [
      { id: 'h1', kind: 'io', label: '2000', stdin: '2000', expected: 'Leap year', hidden: true },
      { id: 'h2', kind: 'io', label: '2027', stdin: '2027', expected: 'Not a leap year', hidden: true },
    ],
  },
  {
    code: 'CS10.3.4-E03',
    solution: 'n = int(input())\nfor i in range(1, 11):\n    print(f"{n} x {i} = {n * i}")\n',
    hiddenTests: [{ id: 'h1', kind: 'io', label: 'Table of 12', stdin: '12', expected: Array.from({ length: 10 }, (_, i) => `12 x ${i + 1} = ${12 * (i + 1)}`).join('\n'), hidden: true }],
  },
  {
    code: 'CS10.3.4-E04',
    solution: 'total = 0\nprice = int(input())\nwhile price != 0:\n    total += price\n    price = int(input())\nprint(f"Total: {total}")\n',
    hiddenTests: [{ id: 'h1', kind: 'io', label: 'Many items', stdin: '10\n20\n30\n40\n50\n0', expected: 'Total: 150', hidden: true }],
  },
  {
    code: 'CS10.3.4-E05',
    solution: `n = int(input())
for i in range(1, n + 1):
    if i % 15 == 0:
        print("JamboKenya")
    elif i % 3 == 0:
        print("Jambo")
    elif i % 5 == 0:
        print("Kenya")
    else:
        print(i)
`,
    hiddenTests: [{ id: 'h1', kind: 'io', label: 'Just 1', stdin: '1', expected: '1', hidden: true }],
  },
  {
    code: 'CS10.3.4-E06',
    solution: 'n = int(input())\nfor d in range(2, n):\n    if n % d == 0:\n        print("Not prime")\n        break\nelse:\n    print("Prime")\n',
    hiddenTests: [
      { id: 'h1', kind: 'io', label: '2 is prime', stdin: '2', expected: 'Prime', hidden: true },
      { id: 'h2', kind: 'io', label: '49 is not prime', stdin: '49', expected: 'Not prime', hidden: true },
      { id: 'h3', kind: 'io', label: '97 is prime', stdin: '97', expected: 'Prime', hidden: true },
    ],
  },
  {
    code: 'CS10.3.5-E01',
    solution: 'n = int(input())\nmarks = []\nfor _ in range(n):\n    marks.append(int(input()))\nprint(f"Highest: {max(marks)}")\nprint(f"Lowest: {min(marks)}")\nprint(f"Average: {round(sum(marks) / n, 1)}")\n',
    hiddenTests: [{ id: 'h1', kind: 'io', label: 'Three equal marks', stdin: '3\n60\n60\n60', expected: 'Highest: 60\nLowest: 60\nAverage: 60.0', hidden: true }],
  },
  {
    code: 'CS10.3.5-E02',
    solution: 'HQ = {\n    "Uasin Gishu": "Eldoret",\n    "Turkana": "Lodwar",\n    "Trans Nzoia": "Kitale",\n    "Elgeyo-Marakwet": "Iten",\n    "Baringo": "Kabarnet",\n    "Bomet": "Bomet",\n}\n\ndef headquarters(county):\n    return HQ.get(county, "Unknown county")\n',
    hiddenTests: [
      { id: 'h1', kind: 'function', label: 'Elgeyo-Marakwet', call: 'headquarters("Elgeyo-Marakwet")', expected: '"Iten"', hidden: true },
      { id: 'h2', kind: 'function', label: 'Case matters', call: 'headquarters("turkana")', expected: '"Unknown county"', hidden: true },
    ],
  },
  {
    code: 'CS10.3.5-E03',
    solution: 'def unique_count(names):\n    return len(set(names))\n',
    hiddenTests: [{ id: 'h1', kind: 'function', label: 'All the same', call: 'unique_count(["A", "A", "A"])', expected: '1', hidden: true }],
  },
  {
    code: 'CS10.3.5-E04',
    solution: 'def find_position(items, target):\n    for i in range(len(items)):\n        if items[i] == target:\n            return i\n    return -1\n',
    hiddenTests: [
      { id: 'h1', kind: 'function', label: 'First of two matches', call: 'find_position([3, 7, 3], 3)', expected: '0', hidden: true },
      { id: 'h2', kind: 'function', label: 'Empty list', call: 'find_position([], 1)', expected: '-1', hidden: true },
      { id: 'h3', kind: 'assert', label: 'Does not use .index()', check: 'assert ".index(" not in __source__, "Search the list yourself without .index()"', hidden: true },
    ],
  },
  {
    code: 'CS10.3.5-E05',
    solution: 'def bubble_sort(nums):\n    nums = list(nums)\n    for p in range(len(nums) - 1):\n        for i in range(len(nums) - 1 - p):\n            if nums[i] > nums[i + 1]:\n                nums[i], nums[i + 1] = nums[i + 1], nums[i]\n    return nums\n',
    hiddenTests: [
      { id: 'h1', kind: 'function', label: 'Reverse order', call: 'bubble_sort([9, 7, 5, 3, 1])', expected: '[1, 3, 5, 7, 9]', hidden: true },
      { id: 'h2', kind: 'function', label: 'Duplicates and negatives', call: 'bubble_sort([3, -1, 3, 0])', expected: '[-1, 0, 3, 3]', hidden: true },
      { id: 'h3', kind: 'function', label: 'Empty list', call: 'bubble_sort([])', expected: '[]', hidden: true },
    ],
  },
  {
    code: 'CS10.3.5-E06',
    solution: 'def binary_search(items, target):\n    low = 0\n    high = len(items) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if items[mid] == target:\n            return mid\n        if items[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1\n',
    hiddenTests: [
      { id: 'h1', kind: 'function', label: 'First item', call: 'binary_search([2, 5, 8, 12], 2)', expected: '0', hidden: true },
      { id: 'h2', kind: 'function', label: 'Last item', call: 'binary_search([2, 5, 8, 12], 12)', expected: '3', hidden: true },
      { id: 'h3', kind: 'function', label: 'Empty list', call: 'binary_search([], 4)', expected: '-1', hidden: true },
    ],
  },
  {
    code: 'CS10.3.5-E07',
    solution: 'def balanced(text):\n    stack = []\n    pairs = {")": "(", "]": "[", "}": "{"}\n    for ch in text:\n        if ch in "([{":\n            stack.append(ch)\n        elif ch in pairs:\n            if not stack or stack.pop() != pairs[ch]:\n                return False\n    return len(stack) == 0\n',
    hiddenTests: [
      { id: 'h1', kind: 'function', label: 'Unclosed bracket', call: 'balanced("((")', expected: 'False', hidden: true },
      { id: 'h2', kind: 'function', label: 'Closing first', call: 'balanced(")(")', expected: 'False', hidden: true },
      { id: 'h3', kind: 'function', label: 'No brackets', call: 'balanced("abc")', expected: 'True', hidden: true },
    ],
  },
  {
    code: 'CS10.3.6-E01',
    solution: 'import math\n\ndef circle_area(r):\n    return round(math.pi * r * r, 2)\n',
    hiddenTests: [{ id: 'h1', kind: 'function', label: 'Radius 1', call: 'circle_area(1)', expected: '3.14', hidden: true }],
  },
  {
    code: 'CS10.3.6-E02',
    solution: 'def greet(name, greeting="Habari"):\n    return f"{greeting}, {name}!"\n',
    hiddenTests: [{ id: 'h1', kind: 'function', label: 'Named argument', call: 'greet("Wanjiru", greeting="Hujambo")', expected: '"Hujambo, Wanjiru!"', hidden: true }],
  },
  {
    code: 'CS10.3.6-E03',
    solution: 'count = 0\n\ndef increment():\n    global count\n    count = count + 1\n',
    hiddenTests: [{ id: 'h1', kind: 'assert', label: 'Five calls make count 5', check: 'for _ in range(5):\n    increment()\nassert count == 5', hidden: true }],
  },
  {
    code: 'CS10.3.6-E04',
    solution: 'def balance(total, payments):\n    return total - sum(payments)\n\ndef status(total, payments):\n    b = balance(total, payments)\n    if b == 0:\n        return "Cleared"\n    if b > 0:\n        return f"Owing KSh {b}"\n    return f"Overpaid KSh {abs(b)}"\n',
    hiddenTests: [
      { id: 'h1', kind: 'function', label: 'Overpaid', call: 'status(20000, [15000, 7000])', expected: '"Overpaid KSh 2000"', hidden: true },
      { id: 'h2', kind: 'function', label: 'No payments yet', call: 'balance(18000, [])', expected: '18000', hidden: true },
    ],
  },
]
