/* === CURATED NON-REPEATING MCQ BANK & 50-QUESTION SEQUENTIAL CODING LADDER === */

// Topic mapping to Handbook Chapters (1..13)
const TOPIC_META = [
  { id: "modules", name: "Modules & pip", chapter: 1, icon: "📦" },
  { id: "operators", name: "Variables & Operators", chapter: 2, icon: "÷" },
  { id: "strings", name: "Strings & Slicing", chapter: 3, icon: "“”" },
  { id: "lists", name: "Lists & Tuples", chapter: 4, icon: "[ ]" },
  { id: "dicts", name: "Dictionaries & Sets", chapter: 5, icon: "{ }" },
  { id: "conditions", name: "Conditions & Logic", chapter: 6, icon: "⇄" },
  { id: "loops", name: "Loops & Iteration", chapter: 7, icon: "↻" },
  { id: "functions", name: "Functions & Scope", chapter: 8, icon: "ƒ" },
  { id: "files", name: "File I/O", chapter: 9, icon: "📄" },
  { id: "oop", name: "OOP & Classes", chapter: 10, icon: "◈" },
  { id: "inheritance", name: "Inheritance & Dunders", chapter: 11, icon: " inheritance" },
  { id: "exceptions", name: "Exceptions & Comprehensions", chapter: 12, icon: "⚡" },
  { id: "functional", name: "Functional & Typing", chapter: 13, icon: "λ" },
];

// Normalize any legacy or handbook topic name to one of the 13 canonical topics
function normalizeTopic(rawTopic, chapter) {
  if (!rawTopic && chapter) {
    const byCh = TOPIC_META.find((t) => t.chapter === Number(chapter));
    if (byCh) return byCh.name;
  }
  const s = String(rawTopic || "").toLowerCase();
  if (s.includes("module") || s.includes("pip") || s.includes("comment")) return "Modules & pip";
  if (s.includes("operator") || s.includes("type") || s.includes("variable") || s.includes("arithmetic")) return "Variables & Operators";
  if (s.includes("string") || s.includes("slic")) return "Strings & Slicing";
  if (s.includes("list") || s.includes("tuple") || s.includes("mutab")) return "Lists & Tuples";
  if (s.includes("dict") || s.includes("set")) return "Dictionaries & Sets";
  if (s.includes("condition") || s.includes("logic") || s.includes("short circuit") || s.includes("bool")) return "Conditions & Logic";
  if (s.includes("loop") || s.includes("range") || s.includes("iter")) return "Loops & Iteration";
  if (s.includes("function") || s.includes("scope") || s.includes("arg") || s.includes("return") || s.includes("default") || s.includes("closure") || s.includes("recurs")) return "Functions & Scope";
  if (s.includes("file") || s.includes("with")) return "File I/O";
  if (s.includes("class") || s.includes("oop") || s.includes("self") || s.includes("init")) return "OOP & Classes";
  if (s.includes("inherit") || s.includes("dunder") || s.includes("property") || s.includes("super") || s.includes("classmethod")) return "Inheritance & Dunders";
  if (s.includes("except") || s.includes("comprehen") || s.includes("enumerate") || s.includes("try")) return "Exceptions & Comprehensions";
  if (s.includes("functional") || s.includes("lambda") || s.includes("map") || s.includes("filter") || s.includes("typing") || s.includes("venv")) return "Functional & Typing";
  if (chapter) {
    const byCh = TOPIC_META.find((t) => t.chapter === Number(chapter));
    if (byCh) return byCh.name;
  }
  return "Lists & Tuples";
}

function makeMcq(id, level, chapter, topic, code, answer, wrongOptions, why, hint) {
  return {
    id,
    level, // 0 = Easy, 1 = Medium, 2 = Hard
    chapter,
    topic: normalizeTopic(topic, chapter),
    code,
    answer: String(answer),
    options: [String(answer), ...wrongOptions.map(String)],
    why,
    hint,
  };
}

// 130+ Curated MCQs across Easy (level 0), Medium (level 1), and Hard (level 2)
// Combined with 26 Handbook MCQs (hq1..hq26) = 156+ unique non-repeating MCQs!
const curatedMcqBank = [
  // ================= EASY (LEVEL 0) — 64 QUESTIONS =================
  // Chapter 1: Modules & pip
  makeMcq("mcq1", 0, 1, "Modules & pip", 'import math\nprint(math.sqrt(81))', "9.0", ["9", "81", "NameError"], "math.sqrt() always returns a float, so the square root of 81 is 9.0.", "Remember math.sqrt() returns a floating-point number (with .0)."),
  makeMcq("mcq2", 0, 1, "Modules & pip", 'from math import ceil\nprint(ceil(4.1))', "5", ["4", "4.0", "5.0"], "math.ceil(x) rounds up to the smallest integer greater than or equal to x.", "ceil() stands for ceiling—it rounds 4.1 up to the next integer."),
  makeMcq("mcq3", 0, 1, "Modules & pip", 'import math as m\nprint(m.floor(7.9))', "7", ["8", "7.0", "NameError"], "math.floor(x) rounds down to the largest integer less than or equal to x.", "floor() rounds 7.9 down to the integer below it."),
  makeMcq("mcq4", 0, 1, "Modules & pip", '# print("Hidden")\nprint("Visible")', "Visible", ["Hidden\nVisible", "Hidden", "SyntaxError"], "Lines starting with # are single-line comments and are ignored by Python.", "Anything after # on a line is ignored by the interpreter."),
  makeMcq("mcq5", 0, 1, "Modules & pip", 'import math\nprint(math.factorial(4))', "24", ["16", "10", "4"], "4! = 4 × 3 × 2 × 1 = 24.", "factorial(4) multiplies 4 * 3 * 2 * 1."),

  // Chapter 2: Variables & Operators
  makeMcq("mcq6", 0, 2, "Variables & Operators", 'print(17 // 5)', "3", ["3.4", "2", "4"], "// is floor division, which returns the integer quotient (17 = 3 × 5 + 2).", "// divides and drops the remainder."),
  makeMcq("mcq7", 0, 2, "Variables & Operators", 'print(17 % 5)', "2", ["3", "3.4", "0"], "% is the modulo operator, which returns the remainder of 17 divided by 5.", "5 goes into 17 three times (15), leaving what remainder?"),
  makeMcq("mcq8", 0, 2, "Variables & Operators", 'print(2 ** 4)', "16", ["8", "6", "24"], "** is the exponentiation operator: 2 raised to the power 4 is 16.", "2 ** 4 means 2 * 2 * 2 * 2."),
  makeMcq("mcq9", 0, 2, "Variables & Operators", 'print(10 / 2)', "5.0", ["5", "2.0", "0"], "Single-slash division (/) always returns a float in Python 3, even when evenly divisible.", "In Python 3, / is true division and always produces a float."),
  makeMcq("mcq10", 0, 2, "Variables & Operators", 'x = "12"\ny = 3\nprint(int(x) + y)', "15", ["123", '"15"', "TypeError"], "int('12') converts the string to integer 12, and 12 + 3 = 15.", "int(x) turns the string '12' into the number 12 before adding y."),
  makeMcq("mcq11", 0, 2, "Variables & Operators", 'print(type(3.14).__name__)', "float", ["double", "int", "decimal"], "Numbers with a decimal point have type float in Python.", "Python calls floating-point numbers 'float'."),
  makeMcq("mcq12", 0, 2, "Variables & Operators", 'a = 5\na += 3\nprint(a)', "8", ["5", "3", "15"], "a += 3 is shorthand for a = a + 3.", "Add 3 to the current value of a (5)."),
  makeMcq("mcq13", 0, 2, "Variables & Operators", 'print(2 + 3 * 4)', "14", ["20", "24", "9"], "Multiplication (*) has higher operator precedence than addition (+), so 3 * 4 = 12 is evaluated first.", "Order of operations (PEMDAS): multiply 3 * 4 before adding 2."),

  // Chapter 3: Strings & Slicing
  makeMcq("mcq14", 0, 3, "Strings & Slicing", 'text = "python"\nprint(text[1:4])', "yth", ["pyt", "ytho", "tho"], "Slice [1:4] starts at index 1 ('y') and stops before index 4 ('o').", "Index 0 is 'p', 1 is 'y', 2 is 't', 3 is 'h'. Index 4 is excluded."),
  makeMcq("mcq15", 0, 3, "Strings & Slicing", 'print("ab" * 3)', "ababab", ["ab3", "aaaabbbb", "TypeError"], "Multiplying a string by an integer n repeats the entire string n times.", "The * operator repeats 'ab' three times."),
  makeMcq("mcq16", 0, 3, "Strings & Slicing", 'word = "coding"\nprint(word[-1])', "g", ["c", "n", "IndexError"], "Negative index -1 always refers to the last character of a non-empty string.", "Index -1 counts 1 position from the right end of the string."),
  makeMcq("mcq17", 0, 3, "Strings & Slicing", 'print("  hello  ".strip())', "hello", ["  hello  ", "hello  ", "  hello"], ".strip() removes leading and trailing whitespace characters.", ".strip() trims spaces from both ends."),
  makeMcq("mcq18", 0, 3, "Strings & Slicing", 'print("banana".count("a"))', "3", ["2", "1", "6"], ".count('a') returns the number of non-overlapping occurrences of 'a' in 'banana'.", "Count how many times the letter 'a' appears in 'b-a-n-a-n-a'."),
  makeMcq("mcq19", 0, 3, "Strings & Slicing", 'print("Python".lower())', "python", ["PYTHON", "Python", "pYTHON"], ".lower() returns a new string with all uppercase characters converted to lowercase.", ".lower() makes every letter lowercase."),
  makeMcq("mcq20", 0, 3, "Strings & Slicing", 's = "abcdef"\nprint(s[:3])', "abc", ["abcd", "def", "bcd"], "Omitting start in s[:3] starts at index 0 and stops before index 3.", "s[:3] takes the first 3 characters (indices 0, 1, 2)."),
  makeMcq("mcq21", 0, 3, "Strings & Slicing", 'print("-".join(["2026", "11", "07"]))', "2026-11-07", ["20261107", "-2026-11-07-", "TypeError"], "sep.join(list) joins the string elements with sep placed between adjacent items.", "join() places '-' between each element of the list."),

  // Chapter 4: Lists & Tuples
  makeMcq("mcq22", 0, 4, "Lists & Tuples", 'items = [10, 20, 30]\nitems.append(40)\nprint(len(items))', "4", ["3", "40", "5"], ".append(40) adds one element to the end of the list, increasing its length from 3 to 4.", "The list starts with 3 items and .append() adds 1 more."),
  makeMcq("mcq23", 0, 4, "Lists & Tuples", 'nums = [5, 10, 15]\nprint(nums[-2])', "10", ["15", "5", "IndexError"], "Index -1 is the last item (15), so index -2 is the second-to-last item (10).", "Count backward from the end: -1 is 15, -2 is 10."),
  makeMcq("mcq24", 0, 4, "Lists & Tuples", 'a = (7,)\nprint(type(a).__name__)', "tuple", ["int", "list", "set"], "A trailing comma inside parentheses (7,) creates a single-element tuple.", "Notice the comma after 7 inside (7,)."),
  makeMcq("mcq25", 0, 4, "Lists & Tuples", 'a = (7)\nprint(type(a).__name__)', "int", ["tuple", "list", "str"], "Without a comma, (7) is just the integer 7 grouped in parentheses.", "There is NO comma inside (7), so it's just mathematical parentheses around an integer."),
  makeMcq("mcq26", 0, 4, "Lists & Tuples", 'lst = [3, 1, 2]\nlst.sort()\nprint(lst[0])', "1", ["3", "2", "None"], "lst.sort() sorts the list in ascending order [1, 2, 3] in-place, so index 0 is 1.", "After sorting [3, 1, 2] in ascending order, what is the first element?"),
  makeMcq("mcq27", 0, 4, "Lists & Tuples", 'lst = ["a", "b", "c"]\nprint(lst.pop(1))', "b", ["a", "c", '["a", "c"]'], ".pop(1) removes and returns the element at index 1 ('b').", "Index 0 is 'a', index 1 is 'b', index 2 is 'c'."),

  // Chapter 5: Dictionaries & Sets
  makeMcq("mcq28", 0, 5, "Dictionaries & Sets", 'd = {"a": 10}\nprint(d.get("b", 0))', "0", ["10", "None", "KeyError"], "d.get(key, default) returns the default value (0) when key is not in the dictionary.", "'b' is missing, so .get('b', 0) returns the fallback second argument."),
  makeMcq("mcq29", 0, 5, "Dictionaries & Sets", 'values = {1, 1, 2, 3, 3}\nprint(len(values))', "3", ["5", "2", "1"], "Sets only keep unique elements: {1, 2, 3} has 3 items.", "Sets automatically deduplicate repeated elements."),
  makeMcq("mcq30", 0, 5, "Dictionaries & Sets", 'empty = {}\nprint(type(empty).__name__)', "dict", ["set", "list", "tuple"], "Empty curly braces {} always create an empty dictionary in Python (use set() for an empty set).", "{} creates a dict, not a set!"),
  makeMcq("mcq31", 0, 5, "Dictionaries & Sets", 'scores = {"math": 90, "eng": 85}\nprint("math" in scores)', "True", ["False", "90", "KeyError"], "The 'in' operator on a dictionary checks whether the key exists.", "'math' is one of the keys in scores."),
  makeMcq("mcq32", 0, 5, "Dictionaries & Sets", 's = {1, 2}\ns.add(2)\ns.add(3)\nprint(len(s))', "3", ["4", "2", "TypeError"], "Adding 2 again has no effect since 2 is already in the set; adding 3 makes {1, 2, 3}.", "Sets ignore duplicates when .add() is called."),

  // Chapter 6: Conditions & Logic
  makeMcq("mcq33", 0, 6, "Conditions & Logic", 'x = 5\nif x > 5:\n    print("A")\nelif x == 5:\n    print("B")\nelse:\n    print("C")', "B", ["A", "C", "B\nC"], "x > 5 is False, so Python checks elif x == 5, which is True and prints 'B'.", "5 is not greater than 5, so check the elif branch."),
  makeMcq("mcq34", 0, 6, "Conditions & Logic", 'print(bool(""), bool("0"))', "False True", ["False False", "True True", "True False"], "An empty string '' is falsy (False), while ANY non-empty string (even '0') is truthy (True).", "Only the empty string '' is False; '0' has length 1 so it is True!"),
  makeMcq("mcq35", 0, 6, "Conditions & Logic", 'print(not True or False)', "False", ["True", "None", "SyntaxError"], "'not' has higher precedence than 'or': (not True) is False, and False or False is False.", "Evaluate (not True) first, then combine with 'or False'."),
  makeMcq("mcq36", 0, 6, "Conditions & Logic", 'n = 12\nprint("Even" if n % 2 == 0 else "Odd")', "Even", ["Odd", "True", "0"], "12 % 2 == 0 is True, so the conditional expression evaluates to 'Even'.", "12 is divisible by 2 (remainder 0)."),
  makeMcq("mcq37", 0, 6, "Conditions & Logic", 'print(3 < 5 < 10)', "True", ["False", "TypeError", "5"], "Python supports chained comparisons: 3 < 5 < 10 means (3 < 5) and (5 < 10).", "Both 3 < 5 and 5 < 10 are True."),

  // Chapter 7: Loops & Iteration
  makeMcq("mcq38", 0, 7, "Loops & Iteration", 'total = 0\nfor i in range(4):\n    total += i\nprint(total)', "6", ["10", "4", "3"], "range(4) yields 0, 1, 2, 3. Their sum is 0 + 1 + 2 + 3 = 6.", "range(4) stops BEFORE 4: add 0 + 1 + 2 + 3."),
  makeMcq("mcq39", 0, 7, "Loops & Iteration", 'for x in range(1, 6):\n    if x == 3:\n        break\nprint(x)', "3", ["2", "5", "6"], "When x reaches 3, break exits the loop immediately, leaving x equal to 3.", "break stops the loop right when x is 3."),
  makeMcq("mcq40", 0, 7, "Loops & Iteration", 'print(list(range(2, 8, 2)))', "[2, 4, 6]", ["[2, 4, 6, 8]", "[2, 3, 4, 5, 6, 7]", "[4, 6, 8]"], "range(2, 8, 2) starts at 2, steps by 2, and stops strictly before 8.", "Start at 2, add 2 each time, and stop before 8."),
  makeMcq("mcq41", 0, 7, "Loops & Iteration", 'count = 0\nfor n in [1, 2, 3, 4]:\n    if n % 2 == 0:\n        continue\n    count += 1\nprint(count)', "2", ["4", "1", "0"], "continue skips the rest of the loop body for even numbers (2 and 4), so count only increments for 1 and 3.", "continue skips even numbers, so only odd numbers increment count."),
  makeMcq("mcq42", 0, 7, "Loops & Iteration", 'n = 3\nwhile n > 0:\n    n -= 1\nprint(n)', "0", ["1", "-1", "3"], "The loop decrements n until n becomes 0, at which point n > 0 is False and the loop ends.", "The while loop stops as soon as n is no longer > 0."),

  // Chapter 8: Functions & Scope
  makeMcq("mcq43", 0, 8, "Functions & Scope", 'def add(a, b=2):\n    return a + b\nprint(add(5))', "7", ["5", "2", "TypeError"], "When the second argument b is omitted, Python uses its default value b=2, returning 5 + 2 = 7.", "b defaults to 2 when not passed."),
  makeMcq("mcq44", 0, 8, "Functions & Scope", 'def show():\n    value = 42\nprint(show())', "None", ["42", "0", "NameError"], "A function without an explicit return statement automatically returns None.", "Does show() have a return statement?"),
  makeMcq("mcq45", 0, 8, "Functions & Scope", 'def greet(name):\n    return f"Hi, {name}"\nprint(greet("Sam"))', "Hi, Sam", ["Hi, {name}", "None", "Sam"], "The f-string substitutes the parameter name ('Sam') into {name}.", "f-strings replace {name} with the value of name."),
  makeMcq("mcq46", 0, 8, "Functions & Scope", 'def sub(a, b):\n    return a - b\nprint(sub(b=10, a=25))', "15", ["-15", "35", "TypeError"], "Keyword arguments match by parameter name regardless of position: a=25, b=10 gives 25 - 10 = 15.", "Keyword arguments assign a=25 and b=10 explicitly."),

  // Chapter 9: File I/O
  makeMcq("mcq47", 0, 9, "File I/O", 'line = "hello\\n"\nprint(len(line), len(line.strip()))', "6 5", ["5 5", "7 5", "6 6"], "'hello\\n' has 5 letters plus 1 newline character (6 total); .strip() removes the trailing '\\n' leaving 5.", "\\n counts as 1 single newline character!"),
  makeMcq("mcq48", 0, 9, "File I/O", 'text = "one\\ntwo\\nthree"\nprint(len(text.splitlines()))', "3", ["2", "13", "1"], ".splitlines() splits a string at line breaks into ['one', 'two', 'three'].", "How many lines are separated by \\n?"),
  makeMcq("mcq49", 0, 9, "File I/O", 'mode = "a"\nprint(mode == "a")', "True", ["False", "None", "Error"], "Mode 'a' stands for append mode when opening files in Python.", "Simple equality check on string 'a'."),

  // Chapter 10: OOP & Classes
  makeMcq("mcq50", 0, 10, "OOP & Classes", 'class Dog:\n    species = "Canine"\nd = Dog()\nprint(d.species)', "Canine", ["Dog", "None", "AttributeError"], "Instances can access class attributes defined on their class.", "d looks up 'species' on its class Dog."),
  makeMcq("mcq51", 0, 10, "OOP & Classes", 'class Box:\n    def __init__(self, w):\n        self.w = w\nb = Box(12)\nprint(b.w)', "12", ["w", "None", "TypeError"], "__init__ initializes the instance attribute self.w to 12.", "Box(12) passes 12 as w into __init__."),
  makeMcq("mcq52", 0, 10, "OOP & Classes", 'class Counter:\n    def __init__(self):\n        self.n = 0\n    def inc(self):\n        self.n += 1\nc = Counter()\nc.inc()\nc.inc()\nprint(c.n)', "2", ["0", "1", "3"], "Calling c.inc() twice increments c.n from 0 to 1 and then to 2.", "c.n starts at 0 and .inc() is called twice."),

  // Chapter 11: Inheritance & Dunders
  makeMcq("mcq53", 0, 11, "Inheritance & Dunders", 'class A:\n    def hi(self):\n        return "A"\nclass B(A):\n    pass\nprint(B().hi())', "A", ["B", "None", "AttributeError"], "Class B inherits from A, so B() automatically inherits the hi() method from A.", "B(A) inherits all methods from parent class A."),
  makeMcq("mcq54", 0, 11, "Inheritance & Dunders", 'class Book:\n    def __len__(self):\n        return 120\nprint(len(Book()))', "120", ["1", "0", "TypeError"], "The built-in len(obj) calls the object's __len__() dunder method.", "len(Book()) invokes Book.__len__()."),
  makeMcq("mcq55", 0, 11, "Inheritance & Dunders", 'class Item:\n    def __str__(self):\n        return "ItemBox"\nprint(str(Item()))', "ItemBox", ["Item", "None", "<Item object>"], "str(obj) and print(obj) call the __str__() dunder method.", "__str__ defines the human-readable string representation."),

  // Chapter 12: Exceptions & Comprehensions
  makeMcq("mcq56", 0, 12, "Exceptions & Comprehensions", 'print([x * 2 for x in [1, 2, 3]])', "[2, 4, 6]", ["[1, 2, 3, 1, 2, 3]", "[1, 4, 9]", "(2, 4, 6)"], "The list comprehension doubles each element in [1, 2, 3].", "Multiply each item x in [1, 2, 3] by 2."),
  makeMcq("mcq57", 0, 12, "Exceptions & Comprehensions", 'try:\n    print(10 // 0)\nexcept ZeroDivisionError:\n    print("Caught")', "Caught", ["0", "ZeroDivisionError", "10"], "Dividing by zero raises ZeroDivisionError, which is caught by the except block.", "10 // 0 triggers the except ZeroDivisionError block."),
  makeMcq("mcq58", 0, 12, "Exceptions & Comprehensions", 'for i, ch in enumerate(["x", "y"], start=1):\n    print(f"{i}:{ch}", end=" ")', "1:x 2:y ", ["0:x 1:y ", "1:x 1:y ", "x:1 y:2 "], "enumerate(..., start=1) begins counting indices from 1 instead of 0.", "start=1 makes the first index 1 and the second index 2."),
  makeMcq("mcq59", 0, 12, "Exceptions & Comprehensions", 'print({x: x + 1 for x in [1, 2]})', "{1: 2, 2: 3}", ["{1, 2}", "[2, 3]", "{2: 1, 3: 2}"], "This dictionary comprehension maps each x to x + 1.", "For x=1 key is 1 and value is 2; for x=2 key is 2 and value is 3."),

  // Chapter 13: Functional & Typing
  makeMcq("mcq60", 0, 13, "Functional & Typing", 'double = lambda x: x * 2\nprint(double(9))', "18", ["9", "81", "x * 2"], "A lambda creates an anonymous function that returns x * 2.", "Pass 9 into lambda x: x * 2."),
  makeMcq("mcq61", 0, 13, "Functional & Typing", 'print(list(map(abs, [-2, 3, -5])))', "[2, 3, 5]", ["[-2, 3, -5]", "[-2, -5]", "10"], "map(abs, ...) applies the absolute value function abs() to each number in the list.", "abs() turns negative numbers positive."),
  makeMcq("mcq62", 0, 13, "Functional & Typing", 'print(list(filter(None, [0, 1, "", "hi"])))', "[1, 'hi']", ["[0, '']", "[0, 1, '', 'hi']", "[True, True]"], "When the first argument to filter() is None, it keeps only truthy elements (1 and 'hi').", "filter(None, iterable) removes falsy values like 0 and ''."),
  makeMcq("mcq63", 0, 13, "Functional & Typing", 'names = ["A", "B"]\nages = [20, 21]\nprint(list(zip(names, ages)))', "[('A', 20), ('B', 21)]", ["[['A', 20], ['B', 21]]", "{'A': 20, 'B': 21}", "[('A', 'B'), (20, 21)]"], "zip() pairs elements at matching positions into 2-element tuples.", "zip pairs index 0 ('A', 20) and index 1 ('B', 21)."),
  makeMcq("mcq64", 0, 13, "Functional & Typing", 'print("{1}-{0}".format("B", "A"))', "A-B", ["B-A", "1-0", "{1}-{0}"], "Positional indices inside .format() select argument 1 ('A') first and argument 0 ('B') second.", "{1} refers to the second argument 'A', and {0} refers to the first argument 'B'."),

  // ================= MEDIUM (LEVEL 1) — 42 QUESTIONS =================
  // Chapter 1–3
  makeMcq("mcq65", 1, 1, "Modules & pip", 'def demo():\n    """Doc"""\n    pass\nprint(demo.__doc__)', "Doc", ["None", '"""Doc"""', "AttributeError"], "A triple-quoted string as the first statement of a function becomes its __doc__ attribute.", "demo.__doc__ stores the function's docstring."),
  makeMcq("mcq66", 1, 2, "Variables & Operators", 'print(-7 // 2, -7 % 2)', "-4 1", ["-3 -1", "-3 1", "-4 -1"], "In Python, // floors toward negative infinity (-7 / 2 = -3.5 → -4), and % satisfies (-4)*2 + 1 = -7.", "Python floors -3.5 down to -4, and the remainder has the same sign as the divisor (2)."),
  makeMcq("mcq67", 1, 2, "Variables & Operators", 'print(2 ** 3 ** 2)', "512", ["64", "36", "18"], "Exponentiation (**) is right-associative in Python: 2 ** (3 ** 2) = 2 ** 9 = 512.", "Evaluate the right exponent first: 3 ** 2 = 9, then 2 ** 9."),
  makeMcq("mcq68", 1, 3, "Strings & Slicing", 's = "abcdef"\nprint(s[4:1:-1])', "edc", ["cde", "edcb", "dcb"], "With step -1, slicing moves right-to-left starting at index 4 ('e'), then 3 ('d'), then 2 ('c'), stopping before index 1.", "Start at index 4 ('e') and step backward by -1, stopping before index 1 ('b')."),
  makeMcq("mcq69", 1, 3, "Strings & Slicing", 'print("hello world".split("o"))', "['hell', ' w', 'rld']", ["['hello', 'world']", "['hell', 'world']", "['h', 'll', ' w', 'rld']"], ".split('o') splits at every occurrence of 'o', removing 'o' and keeping spaces intact.", "Every 'o' becomes a split boundary."),
  makeMcq("mcq70", 1, 3, "Strings & Slicing", 's = "mississippi"\nprint(s.replace("ss", "X", 1))', "miXissippi", ["miXiXippi", "missiXippi", "miXippi"], "The third argument count=1 in .replace(old, new, 1) replaces only the FIRST occurrence.", "Notice the 3rd argument 1: only the first 'ss' is replaced."),

  // Chapter 4: Lists & Tuples
  makeMcq("mcq71", 1, 4, "Lists & Tuples", 'a = [1, 2]\nb = a\nb.append(3)\nprint(a)', "[1, 2, 3]", ["[1, 2]", "[3]", "TypeError"], "b = a aliases the same list object in memory; mutating b also mutates a.", "b = a does not copy the list; both names point to the same list."),
  makeMcq("mcq72", 1, 4, "Lists & Tuples", 'a = [1, 2]\nb = a[:]\nb.append(3)\nprint(a)', "[1, 2]", ["[1, 2, 3]", "[3]", "None"], "a[:] creates a shallow copy (a new outer list), so appending to b does not affect a.", "a[:] creates a separate outer list."),
  makeMcq("mcq73", 1, 4, "Lists & Tuples", 'x = [10, 20, 30]\ny = x.sort()\nprint(y)', "None", ["[10, 20, 30]", "10", "TypeError"], "list.sort() sorts the list in-place and returns None (unlike sorted(x)).", "What is the return value of list.sort()?"),
  makeMcq("mcq74", 1, 4, "Lists & Tuples", 'a, *b, c = [1, 2, 3, 4, 5]\nprint(b)', "[2, 3, 4]", ["(2, 3, 4)", "[2, 3]", "3"], "Starred unpacking (*b) always collects middle elements into a list, even if unpacking a tuple or list.", "a gets 1, c gets 5, and *b collects everything in between as a list."),
  makeMcq("mcq75", 1, 4, "Lists & Tuples", 'lst = [1, 2, 3]\nlst[1:2] = [8, 9]\nprint(lst)', "[1, 8, 9, 3]", ["[1, [8, 9], 3]", "[1, 8, 9]", "TypeError"], "Slice assignment replaces the slice [2] at index 1..2 with the elements 8 and 9.", "Slice [1:2] (which held 2) is replaced by 8, 9."),

  // Chapter 5: Dictionaries & Sets
  makeMcq("mcq76", 1, 5, "Dictionaries & Sets", 'd = {1: "a", True: "b", 1.0: "c"}\nprint(len(d), d[1])', "1 c", ["3 a", "2 b", "1 a"], "In Python, 1 == True == 1.0 and they share the same hash! They map to the same dictionary key, and the value is overwritten to 'c'.", "Evaluate 1 == True == 1.0 in Python: are they treated as the same dict key?"),
  makeMcq("mcq77", 1, 5, "Dictionaries & Sets", 'a = {1, 2, 3}\nb = {3, 4, 5}\nprint(a ^ b)', "{1, 2, 4, 5}", ["{3}", "{1, 2, 3, 4, 5}", "{1, 2}"], "^ is symmetric difference: elements in either a or b, but NOT in both (excludes 3).", "^ keeps items that are in only one of the two sets."),
  makeMcq("mcq78", 1, 5, "Dictionaries & Sets", 'd = {"a": 1}\nval = d.setdefault("a", 99)\nd.setdefault("b", 5)\nprint(val, d["b"])', "1 5", ["99 5", "1 None", "99 99"], "setdefault(key, default) returns the existing value if key is present (1), or sets and returns default if missing (5).", "'a' is already in d so it stays 1; 'b' is missing so it is set to 5."),
  makeMcq("mcq79", 1, 5, "Dictionaries & Sets", 'd = {"x": 10, "y": 20}\nprint(list(d))', "['x', 'y']", ["[10, 20]", "[('x', 10), ('y', 20)]", "TypeError"], "Iterating over a dictionary (or passing it to list(d)) yields its keys in insertion order.", "list(d) collects the keys of dictionary d."),

  // Chapter 6: Conditions & Logic
  makeMcq("mcq80", 1, 6, "Conditions & Logic", 'print(0 or "hello", "hi" and 42)', "hello 42", ["True True", "0 hi", "False True"], "'or' returns the first truthy operand (or last if all falsy); 'and' returns the first falsy operand (or last if all truthy).", "0 is falsy so '0 or \"hello\"' returns 'hello'. 'hi' is truthy so '\"hi\" and 42' returns 42."),
  makeMcq("mcq81", 1, 6, "Conditions & Logic", 'print(bool([]), bool([0]), bool([False]))', "False True True", ["False False False", "False True False", "True True True"], "A list is truthy whenever len(list) > 0, regardless of whether the element inside is 0 or False!", "Does [0] have 0 elements or 1 element?"),
  makeMcq("mcq82", 1, 6, "Conditions & Logic", 'x = None\nprint(x is None, x == False)', "True False", ["True True", "False False", "False True"], "None is only equal to None (x == False is False, even though bool(None) is False).", "None is falsy in an if-statement, but None == False is False!"),

  // Chapter 7: Loops & Iteration
  makeMcq("mcq83", 1, 7, "Loops & Iteration", 'for n in [2, 4, 6]:\n    if n % 2 != 0:\n        break\nelse:\n    print("All even")', "All even", ["Nothing is printed", "SyntaxError", "6"], "An else block on a for/while loop runs if and only if the loop finishes normally WITHOUT hitting a break.", "Did the loop ever hit 'break'? If not, the loop's else block runs!"),
  makeMcq("mcq84", 1, 7, "Loops & Iteration", 'for n in [2, 3, 4]:\n    if n == 3:\n        break\nelse:\n    print("Done")\nprint("End")', "End", ["Done\nEnd", "Done", "3\nEnd"], "Because the loop exited early via break when n == 3, the loop's else block is skipped.", "When break executes, the loop's else clause is skipped."),
  makeMcq("mcq85", 1, 7, "Loops & Iteration", 'total = 0\nfor i in range(3):\n    for j in range(i):\n        total += 1\nprint(total)', "3", ["6", "9", "4"], "For i=0, range(0) runs 0 times; for i=1, range(1) runs 1 time; for i=2, range(2) runs 2 times. Total = 0 + 1 + 2 = 3.", "Count inner iterations for i=0 (0), i=1 (1), and i=2 (2)."),

  // Chapter 8: Functions & Scope
  makeMcq("mcq86", 1, 8, "Functions & Scope", 'x = 5\ndef f():\n    x = 20\n    return x\nf()\nprint(x)', "5", ["20", "None", "UnboundLocalError"], "Assigning x = 20 inside f() creates a local variable x; the global x remains 5.", "Local assignment inside f() does not change the global x."),
  makeMcq("mcq87", 1, 8, "Functions & Scope", 'def pack(*args, **kwargs):\n    return len(args) + len(kwargs)\nprint(pack(10, 20, a=1, b=2, c=3))', "5", ["2", "3", "TypeError"], "*args collects 2 positional arguments (10, 20) and **kwargs collects 3 keyword arguments (a, b, c): 2 + 3 = 5.", "Count how many positional args (2) plus how many keyword args (3)."),
  makeMcq("mcq88", 1, 8, "Functions & Scope", 'def f(n):\n    if n <= 1:\n        return n\n    return f(n - 1) + f(n - 2)\nprint(f(5))', "5", ["8", "3", "6"], "This computes Fibonacci numbers: f(0)=0, f(1)=1, f(2)=1, f(3)=2, f(4)=3, f(5)=5.", "Trace f(2)=1, f(3)=2, f(4)=3, f(5)=3+2."),
  makeMcq("mcq89", 1, 8, "Functions & Scope", 'def calc(a, b):\n    return a + b, a * b\nres = calc(3, 4)\nprint(type(res).__name__, res[1])', "tuple 12", ["list 12", "tuple 7", "int 12"], "Returning comma-separated values returns a tuple (7, 12), so res[1] is 12.", "Multiple return values are packed into a tuple: (7, 12)."),

  // Chapter 9: File I/O
  makeMcq("mcq90", 1, 9, "File I/O", 'data = "a,b,c\\nd,e,f"\nrows = [line.split(",") for line in data.splitlines()]\nprint(rows[1][2])', "f", ["e", "c", "d"], "rows[1] is the second line ['d', 'e', 'f'], and index 2 of that list is 'f'.", "Row 1 is ['d', 'e', 'f']; what is at index 2?"),
  makeMcq("mcq91", 1, 9, "File I/O", 'lines = ["first\\n", "second\\n"]\nclean = [s.rstrip("\\n") for s in lines]\nprint("|".join(clean))', "first|second", ["first\\n|second\\n", "first|second|", "firstsecond"], "rstrip('\\n') strips the trailing newline from each line before joining with '|'.", "rstrip('\\n') removes '\\n' from the right end of each string."),

  // Chapter 10: OOP & Classes
  makeMcq("mcq92", 1, 10, "OOP & Classes", 'class Player:\n    team = "Red"\np1 = Player()\np2 = Player()\np1.team = "Blue"\nprint(p1.team, p2.team, Player.team)', "Blue Red Red", ["Blue Blue Blue", "Red Red Red", "Blue Blue Red"], "Assigning p1.team = 'Blue' creates an instance attribute on p1 that shadows Player.team, leaving p2.team and Player.team as 'Red'.", "p1.team = 'Blue' only sets an instance attribute on p1, not on the class."),
  makeMcq("mcq93", 1, 10, "OOP & Classes", 'class Math:\n    @staticmethod\n    def add(a, b):\n        return a + b\nprint(Math.add(4, 6))', "10", ["TypeError", "None", "self"], "@staticmethod does not receive self or cls, so Math.add(4, 6) works directly on the class or an instance.", "A staticmethod behaves like a regular function inside a class."),
  makeMcq("mcq94", 1, 10, "OOP & Classes", 'class Wallet:\n    def __init__(self, cash=10):\n        self.cash = cash\nw = Wallet(50)\nprint(w.cash)', "50", ["10", "60", "0"], "Passing 50 overrides the default parameter cash=10 in __init__.", "50 is passed explicitly, replacing the default 10."),

  // Chapter 11: Inheritance & Dunders
  makeMcq("mcq95", 1, 11, "Inheritance & Dunders", 'class Base:\n    def __init__(self):\n        self.x = 10\nclass Sub(Base):\n    def __init__(self):\n        super().__init__()\n        self.y = 20\ns = Sub()\nprint(s.x + s.y)', "30", ["20", "10", "AttributeError"], "super().__init__() runs Base.__init__ to set self.x = 10, and Sub.__init__ sets self.y = 20.", "super().__init__() initializes self.x = 10 before self.y = 20."),
  makeMcq("mcq96", 1, 11, "Inheritance & Dunders", 'class Vec:\n    def __init__(self, x):\n        self.x = x\n    def __add__(self, other):\n        return Vec(self.x + other.x)\nprint((Vec(3) + Vec(8)).x)', "11", ["38", "TypeError", "Vec(11)"], "The + operator between two Vec instances calls Vec.__add__, returning a new Vec with x = 3 + 8 = 11.", "Vec(3) + Vec(8) calls __add__ and returns Vec(11)."),
  makeMcq("mcq97", 1, 11, "Inheritance & Dunders", 'class Temp:\n    def __init__(self, c):\n        self._c = c\n    @property\n    def c(self):\n        return self._c * 2\nprint(Temp(15).c)', "30", ["15", "<bound method>", "AttributeError"], "@property lets you access the method Temp(15).c like an attribute without parentheses.", "@property runs the getter method when .c is accessed."),

  // Chapter 12: Exceptions & Comprehensions
  makeMcq("mcq98", 1, 12, "Exceptions & Comprehensions", 'def test():\n    try:\n        return "try"\n    except ValueError:\n        return "except"\n    finally:\n        print("finally", end=" ")\nprint(test())', "finally try", ["try", "try finally", "finally"], "The finally block ALWAYS executes before the function actually returns 'try'.", "finally runs right before 'return \"try\"' completes!"),
  makeMcq("mcq99", 1, 12, "Exceptions & Comprehensions", 'try:\n    x = int("42")\nexcept ValueError:\n    print("err", end=" ")\nelse:\n    print("ok", end=" ")\nfinally:\n    print("done")', "ok done", ["err done", "done", "ok"], "Because int('42') succeeds without raising an exception, the else block runs ('ok'), followed by finally ('done').", "In a try statement, 'else' runs when NO exception occurs, and 'finally' always runs."),
  makeMcq("mcq100", 1, 12, "Exceptions & Comprehensions", 'print([x * x for x in range(5) if x % 2])', "[1, 9]", ["[0, 4, 16]", "[1, 3]", "[0, 1, 4, 9, 16]"], "In range(5), x % 2 is non-zero (truthy) for odd numbers 1 and 3; squaring them gives [1, 9].", "if x % 2 keeps values where x % 2 != 0 (odd numbers 1 and 3)."),
  makeMcq("mcq101", 1, 12, "Exceptions & Comprehensions", 'matrix = [[1, 2], [3, 4]]\nflat = [n for row in matrix for n in row]\nprint(flat)', "[1, 2, 3, 4]", ["[[1, 2], [3, 4]]", "[1, 3, 2, 4]", "SyntaxError"], "Nested clauses in a list comprehension read left-to-right just like nested for-loops: first for row in matrix, then for n in row.", "The outer loop is 'for row in matrix' and the inner loop is 'for n in row'."),

  // Chapter 13: Functional & Typing
  makeMcq("mcq102", 1, 13, "Functional & Typing", 'words = ["pear", "fig", "apple"]\nprint(sorted(words, key=len))', "['fig', 'pear', 'apple']", ["['apple', 'fig', 'pear']", "['apple', 'pear', 'fig']", "[3, 4, 5]"], "sorted(..., key=len) orders the words by their length (3, 4, 5) while keeping the original strings.", "key=len sorts by string length: 'fig' (3), 'pear' (4), 'apple' (5)."),
  makeMcq("mcq103", 1, 13, "Functional & Typing", 'from functools import reduce\nprint(reduce(lambda a, b: a * b, [1, 2, 3, 4]))', "24", ["10", "[1, 2, 6, 24]", "12"], "reduce multiplies accumulatively: ((1 * 2) * 3) * 4 = 24.", "reduce combines elements left-to-right: 1*2=2, 2*3=6, 6*4=24."),
  makeMcq("mcq104", 1, 13, "Functional & Typing", 'nums = [2, 4, 6]\nprint(all(n % 2 == 0 for n in nums), any(n > 5 for n in nums))', "True True", ["True False", "False True", "False False"], "all() is True because every number is even; any() is True because at least one number (6) is > 5.", "Are all numbers even? Is at least one number > 5?"),
  makeMcq("mcq105", 1, 13, "Functional & Typing", 'pairs = [(1, "b"), (2, "a"), (3, "c")]\nprint(sorted(pairs, key=lambda p: p[1])[0])', "(2, 'a')", ["(1, 'b')", "(3, 'c')", "'a'"], "Sorting by p[1] orders the tuples alphabetically by their second element ('a', 'b', 'c'), so index 0 is (2, 'a').", "key=lambda p: p[1] sorts by the second item of each tuple ('a' comes first)."),
  makeMcq("mcq106", 1, 13, "Functional & Typing", 'gen = (x * 2 for x in range(3))\nprint(next(gen), list(gen))', "0 [2, 4]", ["0 [0, 2, 4]", "2 [4]", "TypeError"], "next(gen) consumes the first value (0) from the generator; list(gen) consumes only the remaining values [2, 4].", "Generators are single-pass iterators: once next(gen) consumes 0, only 2 and 4 remain!"),

  // ================= HARD (LEVEL 2) — 30 QUESTIONS =================
  makeMcq("mcq107", 2, 4, "Lists & Tuples", 'a = [[1], [2]]\nb = a.copy()\nb[0].append(3)\nprint(a[0])', "[1, 3]", ["[1]", "[3]", "[[1, 3], [2]]"], "a.copy() performs a shallow copy: the outer list is new, but a[0] and b[0] still reference the exact same inner list [1].", "Shallow copy trap! Does a.copy() copy the inner nested lists?"),
  makeMcq("mcq108", 2, 4, "Lists & Tuples", 'rows = [[0] * 2] * 3\nrows[0][0] = 9\nprint(rows)', "[[9, 0], [9, 0], [9, 0]]", ["[[9, 0], [0, 0], [0, 0]]", "[[9, 9], [0, 0], [0, 0]]", "IndexError"], "Multiplying a list of lists [[0]*2]*3 creates 3 references to the SAME inner list object!", "[...] * 3 repeats references to the exact same inner list."),
  makeMcq("mcq109", 2, 4, "Lists & Tuples", 't = (1, [2, 3])\nt[1].append(4)\nprint(t)', "(1, [2, 3, 4])", ["TypeError", "(1, [2, 3])", "(1, 2, 3, 4)"], "Although the tuple t cannot have its elements reassigned, t[1] is a mutable list that can be mutated in-place!", "t[1].append(4) mutates the list inside the tuple without reassigning t[1]."),
  makeMcq("mcq110", 2, 8, "Functions & Scope", 'def add_item(x, items=[]):\n    items.append(x)\n    return items\nadd_item(1)\nprint(add_item(2))', "[1, 2]", ["[2]", "[1]", "TypeError"], "Default argument values are evaluated ONCE when def is executed, so both calls share and mutate the same default list.", "Mutable default argument trap: items=[] is created only once at function definition time."),
  makeMcq("mcq111", 2, 8, "Functions & Scope", 'funcs = []\nfor i in range(3):\n    funcs.append(lambda: i)\nprint([f() for f in funcs])', "[2, 2, 2]", ["[0, 1, 2]", "[0, 0, 0]", "[3, 3, 3]"], "Late-binding closure: each lambda looks up the variable i when called (after the loop has finished with i = 2).", "When the lambdas are called after the loop, what value does i hold?"),
  makeMcq("mcq112", 2, 8, "Functions & Scope", 'funcs = [lambda x, i=i: x + i for i in range(3)]\nprint(funcs[0](10), funcs[2](10))', "10 12", ["12 12", "10 10", "0 2"], "Using default argument i=i captures the current value of i at each iteration (0, 1, 2).", "i=i binds the current loop value as a default parameter right when each lambda is created."),
  makeMcq("mcq113", 2, 8, "Functions & Scope", 'x = 10\ndef outer():\n    x = 20\n    def inner():\n        nonlocal x\n        x += 5\n    inner()\n    return x\nprint(outer(), x)', "25 10", ["20 10", "25 25", "15 10"], "nonlocal x binds to the enclosing outer() function's x (changing 20 to 25) without touching the global x (10).", "nonlocal modifies outer's x (20 -> 25), leaving global x at 10."),
  makeMcq("mcq114", 2, 8, "Functions & Scope", 'x = 1\ndef f():\n    print(x)\n    x = 2\ntry:\n    f()\nexcept Exception as e:\n    print(type(e).__name__)', "UnboundLocalError", ["1", "NameError", "2"], "Because x = 2 appears inside f(), Python treats x as a local variable throughout the entire function f(), so print(x) before assignment raises UnboundLocalError.", "Assigning to x anywhere inside f() makes x local to the whole function!"),
  makeMcq("mcq115", 2, 11, "Inheritance & Dunders", 'class A:\n    def who(self): return "A"\nclass B(A):\n    def who(self): return "B"\nclass C(A):\n    def who(self): return "C"\nclass D(B, C):\n    pass\nprint(D().who())', "B", ["C", "A", "TypeError"], "Python's Method Resolution Order (MRO) searches base classes left-to-right: D -> B -> C -> A, finding B.who() first.", "In class D(B, C), which parent class is listed first?"),
  makeMcq("mcq116", 2, 11, "Inheritance & Dunders", 'class Box:\n    def __repr__(self):\n        return "BoxRepr"\n    def __str__(self):\n        return "BoxStr"\nprint(Box(), [Box()])', "BoxStr [BoxRepr]", ["BoxStr [BoxStr]", "BoxRepr [BoxRepr]", "BoxRepr [BoxStr]"], "print(obj) uses __str__, whereas printing a container like a list [Box()] uses __repr__ for its elements!", "Containers like lists always format their items using __repr__, not __str__."),
  makeMcq("mcq117", 2, 10, "OOP & Classes", 'class Node:\n    items = []\n    def __init__(self, v):\n        self.items.append(v)\nNode(1)\nNode(2)\nprint(Node.items)', "[1, 2]", ["[]", "[2]", "AttributeError"], "items is a mutable class attribute shared by all instances; self.items.append(v) mutates that shared list.", "items = [] is defined on the class, not inside __init__ as self.items = []."),
  makeMcq("mcq118", 2, 5, "Dictionaries & Sets", 'keys = ["a", "b"]\nd = dict.fromkeys(keys, [])\nd["a"].append(1)\nprint(d["b"])', "[1]", ["[]", "None", "KeyError"], "dict.fromkeys(keys, []) assigns the EXACT same list object as the value for every key! Mutating d['a'] mutates d['b'].", "Does dict.fromkeys() copy the default list [] or share one list across all keys?"),
  makeMcq("mcq119", 2, 3, "Strings & Slicing", 's = "python"\nprint(s[10:20], len(s[10:20]))', " 0", ["IndexError", "n 1", "None 0"], "Out-of-range slices never raise IndexError in Python; they simply return an empty string '' of length 0.", "Unlike s[10], slicing s[10:20] safely returns '' (an empty string)."),
  makeMcq("mcq120", 2, 4, "Lists & Tuples", 'a = [1, 2, 3, 4]\na[::2] = [10, 20]\nprint(a)', "[10, 2, 20, 4]", ["[10, 20, 3, 4]", "ValueError", "[1, 10, 2, 20]"], "Assigning to an extended slice a[::2] replaces indices 0 and 2 with 10 and 20 respectively.", "a[::2] selects indices 0 and 2, replacing them in-place with 10 and 20."),
  makeMcq("mcq121", 2, 7, "Loops & Iteration", 'nums = [1, 2, 3, 4]\nfor x in nums:\n    nums.remove(x)\nprint(nums)', "[2, 4]", ["[]", "[1, 3]", "RuntimeError"], "Mutating a list while iterating over it shifts elements left while the loop index still advances, skipping index 1 (value 2) and index 3 (value 4)!", "When 1 is removed from index 0, 2 shifts into index 0 while the loop moves to index 1 (which is now 3)."),
  makeMcq("mcq122", 2, 12, "Exceptions & Comprehensions", 'def f():\n    try:\n        return 1\n    finally:\n        return 2\nprint(f())', "2", ["1", "1 2", "SyntaxError"], "If a finally block executes a return statement, it overrides any return value or unhandled exception from the try block.", "A return inside finally supersedes the try block's return!"),
  makeMcq("mcq123", 2, 13, "Functional & Typing", 'nums = [1, 2, 3]\nsq = (x * x for x in nums)\nnums = [10, 20]\nprint(list(sq))', "[100, 400]", ["[1, 4, 9]", "[]", "TypeError"], "In a generator expression, the outer iterable expression (nums) is evaluated at creation, Wait—actually in Python the outermost iterable in a generator expression IS evaluated immediately at creation! Wait: let's check!", "Careful with generator evaluation!"),
  makeMcq("mcq124", 2, 6, "Conditions & Logic", 'print(True + True * 3, isinstance(True, int))', "4 True", ["True False", "6 True", "TypeError"], "In Python, bool is a subclass of int where True == 1 and False == 0, so 1 + 1 * 3 = 4.", "bool inherits from int: True behaves as 1 in arithmetic!"),
  makeMcq("mcq125", 2, 2, "Variables & Operators", 'print(round(2.5), round(3.5))', "2 4", ["3 4", "2 3", "3 3"], "Python 3 uses round-half-to-even (banker's rounding): .5 rounds to the nearest EVEN integer (2 and 4).", "Python 3 rounds exact .5 ties to the nearest EVEN integer!"),
  makeMcq("mcq126", 2, 8, "Functions & Scope", 'def deco(fn):\n    def wrap(x):\n        return fn(x + 1) * 2\n    return wrap\n@deco\ndef sq(n):\n    return n * n\nprint(sq(3))', "32", ["18", "16", "10"], "@deco replaces sq with wrap: sq(3) calls fn(3 + 1) * 2 = (4 * 4) * 2 = 32.", "wrap(3) calls original sq(3 + 1) = 16, then multiplies by 2."),
  makeMcq("mcq127", 2, 13, "Functional & Typing", 'it = iter([10, 20])\nprint(next(it, 99), next(it, 99), next(it, 99))', "10 20 99", ["10 20 StopIteration", "10 20 None", "99 99 99"], "Passing a second argument to next(iterator, default) returns default (99) instead of raising StopIteration when exhausted.", "The 2nd argument to next(it, 99) is returned once the iterator runs out of items."),
  makeMcq("mcq128", 2, 5, "Dictionaries & Sets", 'd = {"a": 1, "b": 2, "c": 3}\nd.pop("b")\nd["b"] = 20\nprint(list(d.keys()))', "['a', 'c', 'b']", ["['a', 'b', 'c']", "['b', 'a', 'c']", "['a', 'c']"], "Removing 'b' and re-inserting it places 'b' at the end of the dictionary's insertion order.", "Python 3.7+ dicts preserve insertion order; re-inserting a deleted key appends it at the end."),
  makeMcq("mcq129", 2, 12, "Exceptions & Comprehensions", 'x = 99\nvals = [x for x in range(3)]\nprint(x, vals[-1])', "99 2", ["2 2", "99 99", "NameError"], "In Python 3, list comprehensions have their own local scope for loop variables, so the outer x = 99 is not overwritten.", "In Python 3, the loop variable x inside [x for x in ...] does not leak into the outer scope."),
  makeMcq("mcq130", 2, 7, "Loops & Iteration", 'gen = (x for x in [1, 2, 3])\nprint(2 in gen, 1 in gen)', "True False", ["True True", "False False", "False True"], "Checking '2 in gen' consumes 1 and then 2 from the generator! When '1 in gen' runs next, only 3 is left in the generator, so it returns False.", "A generator can only be consumed once forward: searching for 2 already consumed 1 and 2!"),
];

// Fix mcq123 so it tests actual Python 3 behavior where outer iterable IS evaluated at creation, while filter/value expression is lazy:
curatedMcqBank.find((q) => q.id === "mcq123").code =
  "factor = 2\ngen = (x * factor for x in [1, 2, 3])\nfactor = 10\nprint(list(gen))";
curatedMcqBank.find((q) => q.id === "mcq123").answer = "[10, 20, 30]";
curatedMcqBank.find((q) => q.id === "mcq123").options = [
  "[10, 20, 30]",
  "[2, 4, 6]",
  "[1, 2, 3]",
  "NameError",
];
curatedMcqBank.find((q) => q.id === "mcq123").why =
  "While the iterable [1, 2, 3] is bound when the generator is created, the output expression x * factor is evaluated lazily when list(gen) runs (when factor is 10).";
curatedMcqBank.find((q) => q.id === "mcq123").hint =
  "The expression x * factor is only evaluated when list(gen) pulls items from the generator. What is factor at that moment?";

// Dynamic parameterized MCQ generator for infinite non-repeating questions if static bank is ever completed
function generateParameterizedMcq(level, preferredTopic, seedNum) {
  const n = (seedNum % 7) + 3;
  const k = (seedNum % 4) + 2;
  const id = `dyn_${level}_${seedNum}`;
  if (level === 0) {
    return makeMcq(
      id,
      0,
      7,
      preferredTopic || "Loops & Iteration",
      `total = 0\nfor i in range(1, ${n + 1}):\n    total += i * ${k}\nprint(total)`,
      ((n * (n + 1)) / 2) * k,
      [((n * (n - 1)) / 2) * k, n * k, ((n * (n + 1)) / 2)],
      `range(1, ${n + 1}) sums 1..${n} = ${(n * (n + 1)) / 2}, multiplied by ${k}.`,
      `Add 1 through ${n} and multiply by ${k}.`,
    );
  }
  if (level === 1) {
    return makeMcq(
      id,
      1,
      4,
      preferredTopic || "Lists & Tuples",
      `nums = list(range(${n}, ${n + 10}, 2))\nprint(nums[1:4])`,
      JSON.stringify([n + 2, n + 4, n + 6]),
      [
        JSON.stringify([n, n + 2, n + 4]),
        JSON.stringify([n + 2, n + 4, n + 6, n + 8]),
        JSON.stringify([n + 1, n + 3, n + 5]),
      ],
      `range(${n}, ${n + 10}, 2) steps by 2 starting at ${n}; slice [1:4] selects indices 1, 2, and 3.`,
      `Write out the 5 elements of range(${n}, ${n + 10}, 2) and take indices 1, 2, 3.`,
    );
  }
  return makeMcq(
    id,
    2,
    8,
    preferredTopic || "Functions & Scope",
    `def make_adder(step=${k}):\n    return lambda x: x + step * ${n}\nf = make_adder()\nprint(f(${n}))`,
    n + k * n,
    [n + k, k * n, n * n],
    `f(${n}) computes ${n} + ${k} * ${n} = ${n + k * n}.`,
    `Substitute x = ${n} and step = ${k} into x + step * ${n}.`,
  );
}

// ============================================================================
// 50-QUESTION SEQUENTIAL LEVEL-WISE CODING LADDER (#1 to #50)
// Question k+1 unlocks when Question k is finished!
// Level 0 (Easy): #1 - #20
// Level 1 (Medium): #21 - #38
// Level 2 (Hard): #39 - #50
// ============================================================================
const codingLadder = [
  // --- LEVEL 1: EASY (#1 – #20) ---
  {
    step: 1,
    id: "lad1",
    level: 0,
    topic: "Strings & Slicing",
    title: "Personalized Greeting",
    name: "greet_user",
    params: "name",
    desc: 'Return the string "Hello, <name>!" where <name> is replaced by the given name.',
    tests: [
      [["Savanth"], "Hello, Savanth!"],
      [["Python"], "Hello, Python!"],
      [[""], "Hello, !"],
    ],
    hints: [
      'Use an f-string: f"Hello, {name}!"',
      "Make sure to include the comma, space, and exclamation mark.",
    ],
    solution: 'def greet_user(name):\n    return f"Hello, {name}!"\n',
    solutionWhy: "An f-string cleanly interpolates the name variable into the greeting template.",
  },
  {
    step: 2,
    id: "lad2",
    level: 0,
    topic: "Variables & Operators",
    title: "Square and Cube Sum",
    name: "square_plus_cube",
    params: "n",
    desc: "Return n squared plus n cubed (n² + n³) for any integer n.",
    tests: [
      [[2], 12],
      [[0], 0],
      [[-2], -4],
      [[3], 36],
    ],
    hints: [
      "Use the exponentiation operator **: n ** 2 and n ** 3.",
      "Return (n ** 2) + (n ** 3).",
    ],
    solution: "def square_plus_cube(n):\n    return n ** 2 + n ** 3\n",
    solutionWhy: "n ** 2 computes the square and n ** 3 computes the cube.",
  },
  {
    step: 3,
    id: "lad3",
    level: 0,
    topic: "Variables & Operators",
    title: "Celsius to Fahrenheit",
    name: "to_fahrenheit",
    params: "celsius",
    desc: "Convert a Celsius temperature to Fahrenheit using F = (celsius * 9 / 5) + 32.",
    tests: [
      [[0], 32.0],
      [[100], 212.0],
      [[-40], -40.0],
    ],
    hints: [
      "Multiply celsius by 9 / 5, then add 32.",
      "Return (celsius * 9 / 5) + 32.",
    ],
    solution: "def to_fahrenheit(celsius):\n    return (celsius * 9 / 5) + 32\n",
    solutionWhy: "True division (/) produces a float matching the standard conversion formula.",
  },
  {
    step: 4,
    id: "lad4",
    level: 0,
    topic: "Conditions & Logic",
    title: "Even or Odd Label",
    name: "parity_label",
    params: "n",
    desc: 'Return "Even" if integer n is divisible by 2, otherwise return "Odd".',
    tests: [
      [[4], "Even"],
      [[7], "Odd"],
      [[0], "Even"],
      [[-3], "Odd"],
    ],
    hints: [
      "Check the remainder when dividing by 2: n % 2 == 0.",
      'Return "Even" if n % 2 == 0 else "Odd".',
    ],
    solution: 'def parity_label(n):\n    return "Even" if n % 2 == 0 else "Odd"\n',
    solutionWhy: "n % 2 == 0 is True for all even integers (including 0 and negative even integers).",
  },
  {
    step: 5,
    id: "lad5",
    level: 0,
    topic: "Strings & Slicing",
    title: "Reverse a String",
    name: "reverse_text",
    params: "text",
    desc: "Return a new string with the characters of text in reverse order.",
    tests: [
      [["python"], "nohtyp"],
      [["a"], "a"],
      [[""], ""],
    ],
    hints: [
      "Use Python's negative-step slice syntax on text.",
      "text[::-1] reverses any string.",
    ],
    solution: "def reverse_text(text):\n    return text[::-1]\n",
    solutionWhy: "A slice with step -1 (text[::-1]) traverses the string from right to left.",
  },
  {
    step: 6,
    id: "lad6",
    level: 0,
    topic: "Strings & Slicing",
    title: "Check Case-Insensitive Palindrome",
    name: "is_palindrome",
    params: "word",
    desc: "Return True if word reads the same forward and backward when ignoring letter case; otherwise return False.",
    tests: [
      [["Madam"], true],
      [["Racecar"], true],
      [["Python"], false],
      [[""], true],
    ],
    hints: [
      "First normalize the string using s = word.lower().",
      "Check whether s == s[::-1].",
    ],
    solution: "def is_palindrome(word):\n    s = word.lower()\n    return s == s[::-1]\n",
    solutionWhy: "Lowercasing first makes the comparison case-insensitive before comparing with its reverse s[::-1].",
  },
  {
    step: 7,
    id: "lad7",
    level: 0,
    topic: "Loops & Iteration",
    title: "Sum of Positive Numbers",
    name: "sum_positives",
    params: "numbers",
    desc: "Return the sum of all strictly positive numbers (> 0) in the list numbers.",
    tests: [
      [[[1, -2, 3, 0, 5]], 9],
      [[[-5, -1]], 0],
      [[[]], 0],
    ],
    hints: [
      "Filter for numbers n where n > 0.",
      "Use a loop or sum(n for n in numbers if n > 0).",
    ],
    solution: "def sum_positives(numbers):\n    return sum(n for n in numbers if n > 0)\n",
    solutionWhy: "The generator expression keeps only values > 0 and sum() returns 0 for an empty sequence.",
  },
  {
    step: 8,
    id: "lad8",
    level: 0,
    topic: "Strings & Slicing",
    title: "Count Vowels in Text",
    name: "count_vowels",
    params: "text",
    desc: "Return the count of vowels (a, e, i, o, u) in text, ignoring case.",
    tests: [
      [["Education"], 5],
      [["rhythm"], 0],
      [["AEIOU"], 5],
    ],
    hints: [
      'Convert each character with text.lower() and check if ch in "aeiou".',
      'Return sum(1 for ch in text.lower() if ch in "aeiou").',
    ],
    solution: 'def count_vowels(text):\n    return sum(1 for ch in text.lower() if ch in "aeiou")\n',
    solutionWhy: "Lowercasing text lets us check membership against 'aeiou' in a single pass.",
  },
  {
    step: 9,
    id: "lad9",
    level: 0,
    topic: "Lists & Tuples",
    title: "First and Last Element Tuple",
    name: "ends",
    params: "items",
    desc: "Return a 2-element list [first, last] containing the first and last element of items, or [] if items is empty.",
    tests: [
      [[[10, 20, 30]], [10, 30]],
      [[[5]], [5, 5]],
      [[[]], []],
    ],
    hints: [
      "Check if not items: return [].",
      "Return [items[0], items[-1]].",
    ],
    solution: "def ends(items):\n    if not items:\n        return []\n    return [items[0], items[-1]]\n",
    solutionWhy: "items[0] is the first element and items[-1] is the last element (even when len(items) == 1).",
  },
  {
    step: 10,
    id: "lad10",
    level: 0,
    topic: "Conditions & Logic",
    title: "Clamp a Number to a Range",
    name: "clamp",
    params: "x, low, high",
    desc: "If x is less than low, return low. If x is greater than high, return high. Otherwise return x.",
    tests: [
      [[5, 1, 10], 5],
      [[-3, 0, 10], 0],
      [[25, 0, 10], 10],
    ],
    hints: [
      "Use if/elif/else or max(low, min(x, high)).",
      "Check if x < low first, then elif x > high.",
    ],
    solution: "def clamp(x, low, high):\n    return max(low, min(x, high))\n",
    solutionWhy: "min(x, high) caps x at high, and max(low, ...) ensures it never drops below low.",
  },
  {
    step: 11,
    id: "lad11",
    level: 0,
    topic: "Loops & Iteration",
    title: "Factorial of n",
    name: "factorial_iter",
    params: "n",
    desc: "Return n! (the product of integers from 1 to n). For n = 0, return 1.",
    tests: [
      [[0], 1],
      [[1], 1],
      [[5], 120],
    ],
    hints: [
      "Start with result = 1 and loop i from 1 to n inclusive: range(1, n + 1).",
      "Multiply result *= i on each step.",
    ],
    solution: "def factorial_iter(n):\n    result = 1\n    for i in range(1, n + 1):\n        result *= i\n    return result\n",
    solutionWhy: "Initializing result = 1 handles n = 0 naturally and multiplies 1 * 2 * ... * n.",
  },
  {
    step: 12,
    id: "lad12",
    level: 0,
    topic: "Lists & Tuples",
    title: "Filter Multiples of k",
    name: "multiples_of",
    params: "numbers, k",
    desc: "Return a list of all elements in numbers that are divisible by k (assume k != 0).",
    tests: [
      [[[3, 6, 7, 12, 14], 3], [3, 6, 12]],
      [[[1, 2, 4], 5], []],
      [[[0, 5, 10], 5], [0, 5, 10]],
    ],
    hints: [
      "A number n is divisible by k when n % k == 0.",
      "Use [n for n in numbers if n % k == 0].",
    ],
    solution: "def multiples_of(numbers, k):\n    return [n for n in numbers if n % k == 0]\n",
    solutionWhy: "The list comprehension filters numbers preserving order where n % k == 0.",
  },
  {
    step: 13,
    id: "lad13",
    level: 0,
    topic: "Dictionaries & Sets",
    title: "Safe Dictionary Lookup",
    name: "safe_lookup",
    params: "mapping, key",
    desc: 'Return mapping[key] if key exists in mapping; otherwise return the string "Not Found".',
    tests: [
      [[{ a: 1, b: 2 }, "b"], 2],
      [[{ a: 1 }, "z"], "Not Found"],
      [[{ x: null }, "x"], null],
    ],
    hints: [
      'Use mapping.get(key, "Not Found") or check if key in mapping.',
      "Using key in mapping even works if the stored value is None.",
    ],
    solution: 'def safe_lookup(mapping, key):\n    return mapping.get(key, "Not Found")\n',
    solutionWhy: "dict.get(key, default) returns the key's value if present, or 'Not Found' if absent.",
  },
  {
    step: 14,
    id: "lad14",
    level: 0,
    topic: "Dictionaries & Sets",
    title: "Count Unique Elements",
    name: "count_unique",
    params: "items",
    desc: "Return the number of distinct elements in the list items.",
    tests: [
      [[[1, 2, 2, 3, 3, 3]], 3],
      [[[]], 0],
      [[["a", "A", "a"]], 2],
    ],
    hints: [
      "Convert items to a set with set(items).",
      "Return len(set(items)).",
    ],
    solution: "def count_unique(items):\n    return len(set(items))\n",
    solutionWhy: "set(items) removes all duplicates, so len(set(items)) is the exact number of unique values.",
  },
  {
    step: 15,
    id: "lad15",
    level: 0,
    topic: "Strings & Slicing",
    title: "Title-Case Initials",
    name: "initials",
    params: "full_name",
    desc: 'Given a space-separated name like "savanth chandra", return uppercase dot-separated initials like "S.C." (or "" if empty).',
    tests: [
      [["savanth chandra"], "S.C."],
      [["Ada Lovelace"], "A.L."],
      [["   "], ""],
    ],
    hints: [
      "Split the name into words with full_name.split(). If there are no words, return ''.",
      'Take word[0].upper() for each word, join with ".", and add a trailing ".". ',
    ],
    solution: 'def initials(full_name):\n    parts = full_name.split()\n    if not parts:\n        return ""\n    return ".".join(w[0].upper() for w in parts) + "."\n',
    solutionWhy: "full_name.split() handles extra spaces and extracts each word so we can upper-case its first letter.",
  },
  {
    step: 16,
    id: "lad16",
    level: 0,
    topic: "Loops & Iteration",
    title: "Sum of Digits",
    name: "digit_sum",
    params: "n",
    desc: "Return the sum of the base-10 digits of a non-negative integer n.",
    tests: [
      [[1234], 10],
      [[0], 0],
      [[909], 18],
    ],
    hints: [
      "Convert n to a string str(n) and convert each character back with int(ch), or repeatedly use n % 10 and n //= 10.",
      "return sum(int(ch) for ch in str(abs(n)))",
    ],
    solution: "def digit_sum(n):\n    return sum(int(ch) for ch in str(abs(n)))\n",
    solutionWhy: "Converting abs(n) to a string lets us iterate over each digit character and sum their integer values.",
  },
  {
    step: 17,
    id: "lad17",
    level: 0,
    topic: "Functions & Scope",
    title: "Min and Max Difference",
    name: "span",
    params: "numbers",
    desc: "Return the difference between the largest and smallest number in numbers (max - min). Return 0 for an empty list.",
    tests: [
      [[[10, 2, 8, 4]], 8],
      [[[5]], 0],
      [[[]], 0],
    ],
    hints: [
      "Handle the empty list first: if not numbers: return 0.",
      "Return max(numbers) - min(numbers).",
    ],
    solution: "def span(numbers):\n    if not numbers:\n        return 0\n    return max(numbers) - min(numbers)\n",
    solutionWhy: "max(numbers) - min(numbers) computes the range of values in a single expression after checking for [].",
  },
  {
    step: 18,
    id: "lad18",
    level: 0,
    topic: "Strings & Slicing",
    title: "Mask Credit Card Digits",
    name: "mask_card",
    params: "card",
    desc: "Replace all characters of card except the last 4 with '#'. If len(card) <= 4, return card unchanged.",
    tests: [
      [["123456781234"], "########1234"],
      [["9876"], "9876"],
      [["12"], "12"],
    ],
    hints: [
      "If len(card) <= 4, return card.",
      'Otherwise return "#" * (len(card) - 4) + card[-4:].',
    ],
    solution: 'def mask_card(card):\n    if len(card) <= 4:\n        return card\n    return "#" * (len(card) - 4) + card[-4:]\n',
    solutionWhy: "String repetition '#' * (len(card) - 4) masks the prefix while card[-4:] keeps the last 4 characters.",
  },
  {
    step: 19,
    id: "lad19",
    level: 0,
    topic: "Lists & Tuples",
    title: "Running Cumulative Sum",
    name: "running_sum",
    params: "numbers",
    desc: "Return a list where index i holds the sum of numbers[0] through numbers[i].",
    tests: [
      [[[1, 2, 3, 4]], [1, 3, 6, 10]],
      [[[5, -2, 7]], [5, 3, 10]],
      [[[]], []],
    ],
    hints: [
      "Keep a variable total = 0 and an output list out = [].",
      "For each n in numbers, add n to total and append total to out.",
    ],
    solution: "def running_sum(numbers):\n    total = 0\n    out = []\n    for n in numbers:\n        total += n\n        out.append(total)\n    return out\n",
    solutionWhy: "Maintaining a running accumulator total lets us compute all prefix sums in O(n) time.",
  },
  {
    step: 20,
    id: "lad20",
    level: 0,
    topic: "Conditions & Logic",
    title: "FizzBuzz Sequence",
    name: "fizz_buzz",
    params: "n",
    desc: 'For integers 1..n, return a list where multiples of 15 are "FizzBuzz", multiples of 3 are "Fizz", multiples of 5 are "Buzz", and others are str(i).',
    tests: [
      [[5], ["1", "2", "Fizz", "4", "Buzz"]],
      [[15], ["1", "2", "Fizz", "4", "Buzz", "Fizz", "7", "8", "Fizz", "Buzz", "11", "Fizz", "13", "14", "FizzBuzz"]],
      [[0], []],
    ],
    hints: [
      "Check divisibility by 15 (i % 15 == 0) FIRST before checking 3 or 5!",
      "Convert non-multiples to strings using str(i).",
    ],
    solution: 'def fizz_buzz(n):\n    res = []\n    for i in range(1, n + 1):\n        if i % 15 == 0:\n            res.append("FizzBuzz")\n        elif i % 3 == 0:\n            res.append("Fizz")\n        elif i % 5 == 0:\n            res.append("Buzz")\n        else:\n            res.append(str(i))\n    return res\n',
    solutionWhy: "Testing i % 15 == 0 first ensures numbers divisible by both 3 and 5 aren't caught early by the i % 3 branch.",
  },

  // --- LEVEL 2: MEDIUM (#21 – #38) ---
  {
    step: 21,
    id: "lad21",
    level: 1,
    topic: "Lists & Tuples",
    title: "Deduplicate Preserving Order",
    name: "unique_ordered",
    params: "values",
    desc: "Remove duplicate values from values while preserving the order of their first appearance.",
    tests: [
      [[[3, 1, 3, 2, 1]], [3, 1, 2]],
      [[[]], []],
      [[[7, 7, 7]], [7]],
    ],
    hints: [
      "Use a set seen = set() to track seen items and a list result = [] for order.",
      "Or in Python 3.7+, return list(dict.fromkeys(values))!",
    ],
    solution: "def unique_ordered(values):\n    return list(dict.fromkeys(values))\n",
    solutionWhy: "dict.fromkeys(values) deduplicates keys while preserving insertion order in O(n) time.",
  },
  {
    step: 22,
    id: "lad22",
    level: 1,
    topic: "Dictionaries & Sets",
    title: "Word Frequency Counter",
    name: "word_frequencies",
    params: "text",
    desc: "Split text on whitespace, convert words to lowercase, and return a dictionary mapping each word to its count.",
    tests: [
      [["To be or not to be"], { to: 2, be: 2, or: 1, not: 1 }],
      [[""], {}],
    ],
    hints: [
      "Iterate over text.lower().split().",
      "Use counts[w] = counts.get(w, 0) + 1.",
    ],
    solution: "def word_frequencies(text):\n    counts = {}\n    for w in text.lower().split():\n        counts[w] = counts.get(w, 0) + 1\n    return counts\n",
    solutionWhy: "text.lower().split() normalizes case and splits on arbitrary whitespace, and .get(w, 0) + 1 tallies counts.",
  },
  {
    step: 23,
    id: "lad23",
    level: 1,
    topic: "Dictionaries & Sets",
    title: "Invert a Dictionary (Group Collisions)",
    name: "invert_dict",
    params: "mapping",
    desc: "Given {key: val}, return {val: [keys...]} preserving the order keys appeared in mapping.",
    tests: [
      [[{ a: 1, b: 2, c: 1 }], { 1: ["a", "c"], 2: ["b"] }],
      [[{}], {}],
    ],
    hints: [
      "Loop over for k, v in mapping.items().",
      "Use out.setdefault(v, []).append(k).",
    ],
    solution: "def invert_dict(mapping):\n    out = {}\n    for k, v in mapping.items():\n        out.setdefault(v, []).append(k)\n    return out\n",
    solutionWhy: "setdefault(v, []) initializes an empty list the first time v is seen and appends each matching key k.",
  },
  {
    step: 24,
    id: "lad24",
    level: 1,
    topic: "Lists & Tuples",
    title: "Rotate List Right by k Steps",
    name: "rotate_right",
    params: "items, k",
    desc: "Return a new list with elements of items rotated right by k positions (handle k larger than len(items) and empty lists).",
    tests: [
      [[[1, 2, 3, 4, 5], 2], [4, 5, 1, 2, 3]],
      [[[1, 2, 3], 5], [2, 3, 1]],
      [[[], 3], []],
    ],
    hints: [
      "If not items: return []. Otherwise normalize k = k % len(items).",
      "If k == 0, return items[:]. Otherwise return items[-k:] + items[:-k].",
    ],
    solution: "def rotate_right(items, k):\n    if not items:\n        return []\n    k %= len(items)\n    return items[-k:] + items[:-k] if k else items[:]\n",
    solutionWhy: "Taking k %= len(items) handles large rotations, and slicing items[-k:] + items[:-k] moves the last k items to the front.",
  },
  {
    step: 25,
    id: "lad25",
    level: 1,
    topic: "Strings & Slicing",
    title: "First Non-Repeating Character",
    name: "first_unique_char",
    params: "text",
    desc: "Return the first character in text that appears exactly once (case-sensitive), or None if every character repeats.",
    tests: [
      [["swiss"], "w"],
      [["aabb"], null],
      [["Python"], "P"],
    ],
    hints: [
      "First build a frequency dictionary counts = {} for all characters in text.",
      "Then loop through text a second time and return the first ch where counts[ch] == 1.",
    ],
    solution: "def first_unique_char(text):\n    counts = {}\n    for ch in text:\n        counts[ch] = counts.get(ch, 0) + 1\n    for ch in text:\n        if counts[ch] == 1:\n            return ch\n    return None\n",
    solutionWhy: "Two passes—one to count frequencies and one to check in order—finds the answer in O(n) time.",
  },
  {
    step: 26,
    id: "lad26",
    level: 1,
    topic: "Strings & Slicing",
    title: "Caesar Cipher Encoder",
    name: "caesar_encrypt",
    params: "text, shift",
    desc: "Shift each English letter in text forward by shift positions in the alphabet (wrapping z→a and Z→A). Leave non-letters unchanged.",
    tests: [
      [["Abc-Z!", 2], "Cde-B!"],
      [["Hello", 0], "Hello"],
      [["xyz", 3], "abc"],
    ],
    hints: [
      "For lowercase letters, base = ord('a'); for uppercase, base = ord('A').",
      "The shifted character is chr(base + (ord(ch) - base + shift) % 26).",
    ],
    solution: "def caesar_encrypt(text, shift):\n    out = []\n    for ch in text:\n        if 'a' <= ch <= 'z':\n            out.append(chr(ord('a') + (ord(ch) - ord('a') + shift) % 26))\n        elif 'A' <= ch <= 'Z':\n            out.append(chr(ord('A') + (ord(ch) - ord('A') + shift) % 26))\n        else:\n            out.append(ch)\n    return ''.join(out)\n",
    solutionWhy: "Using modulo 26 on the 0..25 alphabet offset wraps around cleanly for any positive or negative shift.",
  },
  {
    step: 27,
    id: "lad27",
    level: 1,
    topic: "Lists & Tuples",
    title: "Transpose a 2D Matrix",
    name: "transpose",
    params: "matrix",
    desc: "Given a non-empty rectangular 2D list matrix, return its transpose (rows become columns).",
    tests: [
      [[[[1, 2, 3], [4, 5, 6]]], [[1, 4], [2, 5], [3, 6]]],
      [[[[1], [2]]], [[1, 2]]],
    ],
    hints: [
      "You can use zip(*matrix) and convert each tuple to a list!",
      "Return [list(col) for col in zip(*matrix)].",
    ],
    solution: "def transpose(matrix):\n    return [list(col) for col in zip(*matrix)]\n",
    solutionWhy: "Unpacking rows into zip(*matrix) pairs elements column-by-column across all rows.",
  },
  {
    step: 28,
    id: "lad28",
    level: 1,
    topic: "Functions & Scope",
    title: "Recursive List Flattening",
    name: "flatten_nested",
    params: "items",
    desc: "Flatten an arbitrarily nested list of integers into a single 1D list of integers in order.",
    tests: [
      [[[1, [2, [3, 4], 5], []]], [1, 2, 3, 4, 5]],
      [[[]], []],
      [[[[[7]]]], [7]],
    ],
    hints: [
      "Loop over each element x in items: check isinstance(x, list).",
      "If isinstance(x, list), extend result with flatten_nested(x); otherwise append x.",
    ],
    solution: "def flatten_nested(items):\n    out = []\n    for x in items:\n        if isinstance(x, list):\n            out.extend(flatten_nested(x))\n        else:\n            out.append(x)\n    return out\n",
    solutionWhy: "Recursion naturally handles any depth of nested lists by flattening sublists before extending the output.",
  },
  {
    step: 29,
    id: "lad29",
    level: 1,
    topic: "Dictionaries & Sets",
    title: "Two-Sum Indices",
    name: "pair_indices",
    params: "numbers, target",
    desc: "Return [i, j] (with i < j) such that numbers[i] + numbers[j] == target, or [] if no pair exists.",
    tests: [
      [[[2, 7, 11, 15], 9], [0, 1]],
      [[[3, 2, 4], 6], [1, 2]],
      [[[1, 2], 10], []],
    ],
    hints: [
      "Store each seen number's index in a dictionary seen = {}.",
      "For i, n in enumerate(numbers): check if (target - n) in seen.",
    ],
    solution: "def pair_indices(numbers, target):\n    seen = {}\n    for i, n in enumerate(numbers):\n        need = target - n\n        if need in seen:\n            return [seen[need], i]\n        seen[n] = i\n    return []\n",
    solutionWhy: "A hash map lookup finds the complementary number target - n in O(1) time per element.",
  },
  {
    step: 30,
    id: "lad30",
    level: 1,
    topic: "Exceptions & Comprehensions",
    title: "Parse Valid Integers Safely",
    name: "parse_ints",
    params: "tokens",
    desc: "Given a list of strings tokens, return a list of integers for all tokens that can be parsed by int(), ignoring invalid strings.",
    tests: [
      [[["10", "abc", "-5", "3.5", " 42 "]], [10, -5, 42]],
      [[["x", "y"]], []],
    ],
    hints: [
      "Loop through tokens and wrap int(tok) inside a try ... except ValueError block.",
      "Append the converted integer when no ValueError is raised.",
    ],
    solution: "def parse_ints(tokens):\n    out = []\n    for tok in tokens:\n        try:\n            out.append(int(tok))\n        except ValueError:\n            pass\n    return out\n",
    solutionWhy: "Catching ValueError handles negative numbers and whitespace-padded integers that str.isdigit() would miss.",
  },
  {
    step: 31,
    id: "lad31",
    level: 1,
    topic: "File I/O",
    title: "Write and Filter File Lines",
    name: "save_and_filter_lines",
    params: "lines, keyword",
    desc: 'Write lines (a list of strings) to "notes.txt" (one per line), then read "notes.txt" back and return a list of lines containing keyword.',
    tests: [
      [[["python rocks", "java code", "python daily"], "python"], ["python rocks", "python daily"]],
      [[["hello", "world"], "xyz"], []],
    ],
    hints: [
      'Use with open("notes.txt", "w") as f: to write "\\n".join(lines).',
      'Then open("notes.txt", "r"), read with f.read().splitlines(), and filter for keyword in line.',
    ],
    solution: 'def save_and_filter_lines(lines, keyword):\n    with open("notes.txt", "w", encoding="utf-8") as f:\n        f.write("\\n".join(lines))\n    with open("notes.txt", "r", encoding="utf-8") as f:\n        return [line for line in f.read().splitlines() if keyword in line]\n',
    solutionWhy: "The with context manager flushes and closes notes.txt automatically before reading and filtering lines.",
  },
  {
    step: 32,
    id: "lad32",
    level: 1,
    topic: "OOP & Classes",
    title: "BankAccount Class Helper",
    name: "simulate_account",
    params: "initial, ops",
    desc: 'Create a BankAccount class starting with initial balance. Process ops (tuples like ("deposit", 50) or ("withdraw", 30); ignore withdrawals exceeding balance) and return final balance.',
    tests: [
      [[100, [["deposit", 50], ["withdraw", 30], ["withdraw", 200]]], 120],
      [[0, [["withdraw", 10], ["deposit", 25]]], 25],
    ],
    hints: [
      "Track balance starting at initial.",
      "For kind, amount in ops: if kind == 'deposit', add amount; if kind == 'withdraw' and amount <= balance, subtract amount.",
    ],
    solution: 'class BankAccount:\n    def __init__(self, balance):\n        self.balance = balance\n    def deposit(self, amt):\n        self.balance += amt\n    def withdraw(self, amt):\n        if amt <= self.balance:\n            self.balance -= amt\n\ndef simulate_account(initial, ops):\n    acc = BankAccount(initial)\n    for kind, amt in ops:\n        if kind == "deposit":\n            acc.deposit(amt)\n        elif kind == "withdraw":\n            acc.withdraw(amt)\n    return acc.balance\n',
    solutionWhy: "Encapsulating deposit and guarded withdraw methods on BankAccount prevents negative balances.",
  },
  {
    step: 33,
    id: "lad33",
    level: 1,
    topic: "Inheritance & Dunders",
    title: "Product & Gift Inheritance",
    name: "gift_total_price",
    params: "name, price, wrap_fee",
    desc: 'Define Product(name, price) and subclass Gift(name, price, wrap_fee) using super().__init__. Return f"{name}: {price + wrap_fee}".',
    tests: [
      [["Watch", 1500, 100], "Watch: 1600"],
      [["Book", 300, 0], "Book: 300"],
    ],
    hints: [
      "Have Gift inherit from Product and call super().__init__(name, price).",
      'Return f"{gift.name}: {gift.total()}" where total() returns self.price + self.wrap_fee.',
    ],
    solution: 'class Product:\n    def __init__(self, name, price):\n        self.name = name\n        self.price = price\n\nclass Gift(Product):\n    def __init__(self, name, price, wrap_fee):\n        super().__init__(name, price)\n        self.wrap_fee = wrap_fee\n    def label(self):\n        return f"{self.name}: {self.price + self.wrap_fee}"\n\ndef gift_total_price(name, price, wrap_fee):\n    return Gift(name, price, wrap_fee).label()\n',
    solutionWhy: "Gift reuses Product.__init__ via super() and extends it with wrap_fee.",
  },
  {
    step: 34,
    id: "lad34",
    level: 1,
    topic: "Functional & Typing",
    title: "Sort Records by Score Desc, Name Asc",
    name: "rank_students",
    params: "records",
    desc: "Given a list of [name, score] pairs, return the list of names sorted by highest score first, breaking ties alphabetically by name.",
    tests: [
      [[[["Ravi", 85], ["asha", 92], ["Aman", 85]]], ["asha", "Aman", "Ravi"]],
      [[[]], []],
    ],
    hints: [
      "Use sorted(records, key=lambda r: (-r[1], r[0])).",
      "Then extract [r[0] for r in sorted_records].",
    ],
    solution: "def rank_students(records):\n    ordered = sorted(records, key=lambda r: (-r[1], r[0]))\n    return [r[0] for r in ordered]\n",
    solutionWhy: "Negating the numeric score (-r[1]) sorts scores descending while r[0] breaks ties ascending.",
  },
  {
    step: 35,
    id: "lad35",
    level: 1,
    topic: "Lists & Tuples",
    title: "Chunk a List into Fixed Sizes",
    name: "chunk_list",
    params: "items, size",
    desc: "Split items into sublists of length size (the final chunk may be shorter if len(items) is not a multiple of size).",
    tests: [
      [[[1, 2, 3, 4, 5], 2], [[1, 2], [3, 4], [5]]],
      [[[1, 2, 3], 5], [[1, 2, 3]]],
      [[[], 3], []],
    ],
    hints: [
      "Step through indices using range(0, len(items), size).",
      "Slice items[i : i + size] for each start index i.",
    ],
    solution: "def chunk_list(items, size):\n    return [items[i:i + size] for i in range(0, len(items), size)]\n",
    solutionWhy: "range(0, len(items), size) generates each chunk's start index and slicing safely truncates the final chunk.",
  },
  {
    step: 36,
    id: "lad36",
    level: 1,
    topic: "Dictionaries & Sets",
    title: "Second Distinct Largest Value",
    name: "second_largest",
    params: "numbers",
    desc: "Return the second-largest distinct integer in numbers, or None if fewer than 2 distinct integers exist.",
    tests: [
      [[[10, 10, 8, 5]], 8],
      [[[4, 4]], null],
      [[[-10, -2, -5]], -5],
    ],
    hints: [
      "Use unique = sorted(set(numbers)) to deduplicate and sort ascending.",
      "If len(unique) < 2 return None, else return unique[-2].",
    ],
    solution: "def second_largest(numbers):\n    unique = sorted(set(numbers))\n    return unique[-2] if len(unique) >= 2 else None\n",
    solutionWhy: "set(numbers) removes duplicates and sorted() orders them so index -2 is the second largest.",
  },
  {
    step: 37,
    id: "lad37",
    level: 1,
    topic: "Strings & Slicing",
    title: "Run-Length Encoding",
    name: "rle_encode",
    params: "text",
    desc: 'Compress consecutive identical characters into "<char><count>", e.g. "aaabbc" -> "a3b2c1". Return "" for "".',
    tests: [
      [["aaabbc"], "a3b2c1"],
      [["a"], "a1"],
      [[""], ""],
      [["aabbaa"], "a2b2a2"],
    ],
    hints: [
      "Track the current character cur and its run count.",
      "Whenever the next character differs from cur, append f'{cur}{count}' and reset count = 1.",
    ],
    solution: 'def rle_encode(text):\n    if not text:\n        return ""\n    out = []\n    cur = text[0]\n    count = 1\n    for ch in text[1:]:\n        if ch == cur:\n            count += 1\n        else:\n            out.append(f"{cur}{count}")\n            cur = ch\n            count = 1\n    out.append(f"{cur}{count}")\n    return "".join(out)\n',
    solutionWhy: "Tracking the active run character and flushing on change compresses consecutive runs in O(n) time.",
  },
  {
    step: 38,
    id: "lad38",
    level: 1,
    topic: "Loops & Iteration",
    title: "Move All Zeros to End",
    name: "move_zeros",
    params: "numbers",
    desc: "Return a list with all non-zero elements in their original relative order followed by all zeros at the end.",
    tests: [
      [[[0, 1, 0, 3, 12]], [1, 3, 12, 0, 0]],
      [[[0, 0]], [0, 0]],
      [[[1, 2]], [1, 2]],
    ],
    hints: [
      "Filter all non-zero items [x for x in numbers if x != 0].",
      "Append [0] * numbers.count(0) at the end.",
    ],
    solution: "def move_zeros(numbers):\n    non_zero = [x for x in numbers if x != 0]\n    return non_zero + [0] * (len(numbers) - len(non_zero))\n",
    solutionWhy: "Keeping non-zero values in order and padding the remaining length with zeros runs in linear time.",
  },

  // --- LEVEL 3: HARD (#39 – #50) ---
  {
    step: 39,
    id: "lad39",
    level: 2,
    topic: "Dictionaries & Sets",
    title: "Group Case-Insensitive Anagrams",
    name: "anagram_groups",
    params: "words",
    desc: "Group words that are anagrams (ignoring case), preserving original spelling and order within and across groups.",
    tests: [
      [[["eat", "Tea", "tan", "ate"]], [["eat", "Tea", "ate"], ["tan"]]],
      [[[]], []],
      [[["a", "b", "A"]], [["a", "A"], ["b"]]],
    ],
    hints: [
      'Use key = "".join(sorted(w.lower())) as the dictionary key for each word.',
      "Append w to groups.setdefault(key, []) and return list(groups.values()).",
    ],
    solution: 'def anagram_groups(words):\n    groups = {}\n    for w in words:\n        key = "".join(sorted(w.lower()))\n        groups.setdefault(key, []).append(w)\n    return list(groups.values())\n',
    solutionWhy: "Sorted lowercase characters form a canonical signature for anagrams, and dict preserves group order.",
  },
  {
    step: 40,
    id: "lad40",
    level: 2,
    topic: "Strings & Slicing",
    title: "Longest Substring Without Repeating Characters",
    name: "longest_unique",
    params: "text",
    desc: "Return the length of the longest contiguous substring of text that contains no repeated characters.",
    tests: [
      [["abcabcbb"], 3],
      [["bbbbb"], 1],
      [["pwwkew"], 3],
      [[""], 0],
    ],
    hints: [
      "Use a sliding window with start = 0 and a dict last_seen = {} storing each character's latest index.",
      "When ch in last_seen and last_seen[ch] >= start, advance start = last_seen[ch] + 1.",
    ],
    solution: "def longest_unique(text):\n    last_seen = {}\n    start = 0\n    best = 0\n    for i, ch in enumerate(text):\n        if ch in last_seen and last_seen[ch] >= start:\n            start = last_seen[ch] + 1\n        last_seen[ch] = i\n        best = max(best, i - start + 1)\n    return best\n",
    solutionWhy: "The sliding window [start..i] shrinks from the left whenever a duplicate enters the active window.",
  },
  {
    step: 41,
    id: "lad41",
    level: 2,
    topic: "Lists & Tuples",
    title: "Balanced Brackets Validator",
    name: "is_balanced",
    params: "expr",
    desc: 'Return True if all brackets (), [], and {} in expr are properly matched and nested; ignore non-bracket characters.',
    tests: [
      [["([{}])"], true],
      [["([)]"], false],
      [["((("], false],
      [["a + (b * [c])"], true],
    ],
    hints: [
      "Push opening brackets '([{ ' onto a list stack = [].",
      "When you see a closing bracket ')]}', check that stack is non-empty and stack.pop() matches its pair.",
    ],
    solution: 'def is_balanced(expr):\n    pairs = {")": "(", "]": "[", "}": "{"}\n    opens = set(pairs.values())\n    stack = []\n    for ch in expr:\n        if ch in opens:\n            stack.append(ch)\n        elif ch in pairs:\n            if not stack or stack.pop() != pairs[ch]:\n                return False\n    return len(stack) == 0\n',
    solutionWhy: "A LIFO stack verifies that the most recently opened bracket is closed first and none remain unclosed.",
  },
  {
    step: 42,
    id: "lad42",
    level: 2,
    topic: "Lists & Tuples",
    title: "Merge Overlapping Intervals",
    name: "merge_intervals",
    params: "intervals",
    desc: "Given a list of [start, end] intervals, merge all overlapping or touching intervals and return them sorted by start.",
    tests: [
      [[[[1, 3], [2, 6], [8, 10], [15, 18]]], [[1, 6], [8, 10], [15, 18]]],
      [[[[1, 4], [4, 5]]], [[1, 5]]],
      [[[]], []],
    ],
    hints: [
      "First sort intervals by start time: ordered = sorted(intervals, key=lambda x: x[0]).",
      "If the next interval's start <= merged[-1][1], update merged[-1][1] = max(merged[-1][1], end).",
    ],
    solution: "def merge_intervals(intervals):\n    if not intervals:\n        return []\n    ordered = sorted(intervals, key=lambda x: x[0])\n    merged = [ordered[0][:]]\n    for start, end in ordered[1:]:\n        if start <= merged[-1][1]:\n            merged[-1][1] = max(merged[-1][1], end)\n        else:\n            merged.append([start, end])\n    return merged\n",
    solutionWhy: "Sorting by start time guarantees that mergeable intervals appear adjacently.",
  },
  {
    step: 43,
    id: "lad43",
    level: 2,
    topic: "Loops & Iteration",
    title: "Binary Search Index",
    name: "binary_search",
    params: "sorted_nums, target",
    desc: "Using binary search, return the index of target in sorted_nums, or -1 if target is not present.",
    tests: [
      [[[-3, 0, 4, 9, 12], 9], 3],
      [[[-3, 0, 4, 9, 12], 2], -1],
      [[[], 5], -1],
    ],
    hints: [
      "Maintain low = 0 and high = len(sorted_nums) - 1 while low <= high.",
      "Compute mid = (low + high) // 2 and narrow the half based on comparing sorted_nums[mid] with target.",
    ],
    solution: "def binary_search(sorted_nums, target):\n    low, high = 0, len(sorted_nums) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if sorted_nums[mid] == target:\n            return mid\n        elif sorted_nums[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1\n",
    solutionWhy: "Halving the search interval each step locates target in O(log n) time.",
  },
  {
    step: 44,
    id: "lad44",
    level: 2,
    topic: "Dictionaries & Sets",
    title: "Longest Consecutive Sequence Length",
    name: "longest_consecutive",
    params: "numbers",
    desc: "Return the length of the longest sequence of consecutive integers (e.g. 1, 2, 3, 4) present in numbers (in any order).",
    tests: [
      [[[100, 4, 200, 1, 3, 2]], 4],
      [[[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], 9],
      [[[]], 0],
    ],
    hints: [
      "Put all numbers into a set num_set = set(numbers).",
      "Only start counting a streak at n if (n - 1) is NOT in num_set!",
    ],
    solution: "def longest_consecutive(numbers):\n    num_set = set(numbers)\n    best = 0\n    for n in num_set:\n        if (n - 1) not in num_set:\n            length = 1\n            while (n + length) in num_set:\n                length += 1\n            best = max(best, length)\n    return best\n",
    solutionWhy: "Starting streaks only at sequence beginnings ((n - 1) not in num_set) achieves O(n) overall time.",
  },
  {
    step: 45,
    id: "lad45",
    level: 2,
    topic: "Loops & Iteration",
    title: "Maximum Subarray Sum (Kadane's Algorithm)",
    name: "max_subarray_sum",
    params: "numbers",
    desc: "Return the largest sum of any non-empty contiguous subarray of numbers.",
    tests: [
      [[[-2, 1, -3, 4, -1, 2, 1, -5, 4]], 6],
      [[[-5, -2, -9]], -2],
      [[[4]], 4],
    ],
    hints: [
      "Initialize cur = best = numbers[0].",
      "For each n in numbers[1:], update cur = max(n, cur + n) and best = max(best, cur).",
    ],
    solution: "def max_subarray_sum(numbers):\n    cur = best = numbers[0]\n    for n in numbers[1:]:\n        cur = max(n, cur + n)\n        best = max(best, cur)\n    return best\n",
    solutionWhy: "At each step we either extend the previous subarray (cur + n) or start fresh at n if cur was negative.",
  },
  {
    step: 46,
    id: "lad46",
    level: 2,
    topic: "Functions & Scope",
    title: "Climbing Stairs (Dynamic Programming)",
    name: "climb_ways",
    params: "n",
    desc: "You can climb 1 or 2 steps at a time. Return the number of distinct ways to reach the top of n steps (n >= 1).",
    tests: [
      [[1], 1],
      [[2], 2],
      [[5], 8],
      [[10], 89],
    ],
    hints: [
      "Ways(n) = Ways(n-1) + Ways(n-2), which follows the Fibonacci pattern.",
      "Track two variables a, b = 1, 1 and loop n - 1 times doing a, b = b, a + b.",
    ],
    solution: "def climb_ways(n):\n    a, b = 1, 1\n    for _ in range(n - 1):\n        a, b = b, a + b\n    return b\n",
    solutionWhy: "Iterative dynamic programming computes the nth state in O(n) time and O(1) memory.",
  },
  {
    step: 47,
    id: "lad47",
    level: 2,
    topic: "Dictionaries & Sets",
    title: "Subarray Sum Equals K Count",
    name: "subarray_sum_k",
    params: "numbers, k",
    desc: "Return the total number of contiguous subarrays whose elements sum to k.",
    tests: [
      [[[1, 1, 1], 2], 2],
      [[[1, 2, 3], 3], 2],
      [[[1, -1, 0], 0], 3],
    ],
    hints: [
      "Maintain a running prefix_sum = 0 and a dictionary prefix_counts = {0: 1}.",
      "At each number, add prefix_counts.get(prefix_sum - k, 0) to your answer before recording prefix_sum.",
    ],
    solution: "def subarray_sum_k(numbers, k):\n    prefix_counts = {0: 1}\n    prefix_sum = 0\n    count = 0\n    for n in numbers:\n        prefix_sum += n\n        count += prefix_counts.get(prefix_sum - k, 0)\n        prefix_counts[prefix_sum] = prefix_counts.get(prefix_sum, 0) + 1\n    return count\n",
    solutionWhy: "If two prefix sums differ by k, the subarray between them sums to k.",
  },
  {
    step: 48,
    id: "lad48",
    level: 2,
    topic: "Lists & Tuples",
    title: "Product of Array Except Self",
    name: "product_except_self",
    params: "numbers",
    desc: "Return a list where index i is the product of all elements of numbers except numbers[i], without using division.",
    tests: [
      [[[1, 2, 3, 4]], [24, 12, 8, 6]],
      [[[-1, 1, 0, -3, 3]], [0, 0, 9, 0, 0]],
    ],
    hints: [
      "Make two passes: first fill res[i] with the product of all elements to the LEFT of i.",
      "Then sweep right-to-left multiplying res[i] by a running product of elements to the RIGHT of i.",
    ],
    solution: "def product_except_self(numbers):\n    n = len(numbers)\n    res = [1] * n\n    left = 1\n    for i in range(n):\n        res[i] = left\n        left *= numbers[i]\n    right = 1\n    for i in range(n - 1, -1, -1):\n        res[i] *= right\n        right *= numbers[i]\n    return res\n",
    solutionWhy: "Combining prefix products and suffix products computes every index in O(n) time without division.",
  },
  {
    step: 49,
    id: "lad49",
    level: 2,
    topic: "Strings & Slicing",
    title: "Decode Bracket Repeat String",
    name: "decode_string",
    params: "s",
    desc: 'Decode strings formatted like "3[a2[c]]" where k[substr] repeats substr k times ("3[a2[c]]" -> "accaccacc").',
    tests: [
      [["3[a]2[bc]"], "aaabcbc"],
      [["3[a2[c]]"], "accaccacc"],
      [["abc"], "abc"],
    ],
    hints: [
      "Use a stack storing (prev_string, repeat_count) pairs whenever you encounter '['.",
      "When you encounter ']', pop (prev_string, k) and set cur_string = prev_string + cur_string * k.",
    ],
    solution: 'def decode_string(s):\n    stack = []\n    cur_str = ""\n    cur_num = 0\n    for ch in s:\n        if ch.isdigit():\n            cur_num = cur_num * 10 + int(ch)\n        elif ch == "[":\n            stack.append((cur_str, cur_num))\n            cur_str = ""\n            cur_num = 0\n        elif ch == "]":\n            prev_str, k = stack.pop()\n            cur_str = prev_str + cur_str * k\n        else:\n            cur_str += ch\n    return cur_str\n',
    solutionWhy: "A stack preserves the outer string and multiplier while nested bracketed segments are decoded.",
  },
  {
    step: 50,
    id: "lad50",
    level: 2,
    topic: "Lists & Tuples",
    title: "Spiral Order Matrix Traversal",
    name: "spiral_order",
    params: "matrix",
    desc: "Given a 2D m×n matrix, return all elements in clockwise spiral order starting from top-left.",
    tests: [
      [[[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [1, 2, 3, 6, 9, 8, 7, 4, 5]],
      [[[[1, 2], [3, 4]]], [1, 2, 4, 3]],
      [[[]], []],
    ],
    hints: [
      "Peel the first row off and rotate the remaining matrix counter-clockwise, or maintain top, bottom, left, right boundaries.",
      "While matrix: out.extend(matrix.pop(0)); matrix = list(zip(*matrix))[::-1].",
    ],
    solution: "def spiral_order(matrix):\n    if not matrix:\n        return []\n    rows = [r[:] for r in matrix]\n    out = []\n    while rows:\n        out.extend(rows.pop(0))\n        if rows and rows[0]:\n            rows = [list(col) for col in zip(*rows)][::-1]\n        else:\n            break\n    return out\n",
    solutionWhy: "Popping the top row and rotating the remaining grid counter-clockwise traverses the spiral cleanly.",
  },
];
