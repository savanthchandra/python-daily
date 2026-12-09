/* C Daily · handbook chapters + concept checks.
   Follows the 11 chapters of "The Ultimate C Handbook" (PDF pages noted per chapter), expanded with
   reference tables, traces and C11 accuracy notes. Every example and check is verified by
   tests/verify-c-content.mjs against the same clang build the site uses. */
const handbookLessons = [
  {
    id: "ch1",
    chapter: 1,
    title: "Variables, constants & keywords",
    pages: [2, 7],
    tags: ["int / float / char", "printf", "scanf", "keywords"],
    summary:
      "What a C program looks like, how variables store typed values, the three kinds of constants, reserved keywords, and how printf / scanf move data between your program and the screen.",
    analogy:
      "Memory is a long row of labelled boxes. A variable is one box with a name and a fixed size: an int box holds whole numbers, a char box holds one character. You must tell C the box type before you put anything in it.",
    concepts: [
      {
        title: "Every program starts at main()",
        body: "A C program is a set of functions, and execution always begins at <code>int main(void)</code>. <code>#include &lt;stdio.h&gt;</code> brings in the declarations for <code>printf</code> and <code>scanf</code>. Statements end with a semicolon <code>;</code>, and <code>return 0;</code> tells the operating system the program finished successfully.",
      },
      {
        title: "Variables have a fixed type",
        body: "A variable must be declared with a type before use: <code>int age = 19;</code>, <code>float price = 9.5f;</code>, <code>char grade = 'A';</code>. Names may contain letters, digits and <code>_</code>, cannot start with a digit, cannot be a keyword, and are case-sensitive (<code>Age</code> ≠ <code>age</code>).",
      },
      {
        title: "Constants and keywords",
        body: "A constant never changes: integer (<code>42</code>), real (<code>3.14</code>), or character (<code>'z'</code>, always in single quotes). Keywords such as <code>int</code>, <code>if</code>, <code>return</code>, <code>while</code> are reserved words with a fixed meaning, so they can't be used as names. <code>const int DAYS = 7;</code> makes a variable read-only.",
      },
      {
        title: "printf out, scanf in",
        body: "<code>printf(\"%d\\n\", x)</code> prints using a <strong>format specifier</strong> for each value. <code>scanf(\"%d\", &amp;x)</code> reads a value into <code>x</code>. The <code>&amp;</code> gives scanf the <em>address</em> of x so it can store into it. Forgetting the <code>&amp;</code> is one of the most common beginner bugs.",
      },
    ],
    tables: [
      {
        title: "Basic data types & their format specifiers",
        subtitle: "Sizes shown are for a typical 64-bit Mac/Linux compiler; C only guarantees minimums.",
        headers: ["Type", "Holds", "Typical size", "printf / scanf", "Example"],
        rows: [
          ["<code>int</code>", "Whole numbers", "4 bytes", "<code>%d</code>", "<code>int n = -12;</code>"],
          ["<code>float</code>", "Real numbers (~7 digits)", "4 bytes", "<code>%f</code> / <code>%f</code>", "<code>float r = 2.5f;</code>"],
          ["<code>double</code>", "Real numbers (~15 digits)", "8 bytes", "<code>%f</code> / <code>%lf</code>", "<code>double g = 9.81;</code>"],
          ["<code>char</code>", "One character (a small integer)", "1 byte", "<code>%c</code>", "<code>char c = 'A';</code>"],
          ["<code>long long</code>", "Big whole numbers", "8 bytes", "<code>%lld</code>", "<code>long long big = 9000000000;</code>"],
          ["<code>char[]</code> (string)", "Text", "length + 1", "<code>%s</code>", "<code>char name[20];</code>"],
        ],
      },
      {
        title: "Rules for naming variables",
        subtitle: "Break one and the compiler refuses to build the program.",
        headers: ["Rule", "Valid", "Invalid"],
        rows: [
          ["Letters, digits and underscore only", "<code>total_marks</code>", "<code>total-marks</code>, <code>my marks</code>"],
          ["Must not start with a digit", "<code>item2</code>", "<code>2item</code>"],
          ["Must not be a keyword", "<code>value</code>", "<code>int</code>, <code>return</code>"],
          ["Case-sensitive", "<code>Sum</code> and <code>sum</code> are different", "—"],
          ["Choose meaningful names", "<code>radius</code>, <code>area</code>", "<code>a1</code>, <code>xx</code> (legal but unclear)"],
        ],
      },
    ],
    points: [
      "Execution starts at main(); each statement ends with a semicolon.",
      "Declare every variable with a type (int, float, double, char) before using it.",
      "Character constants use single quotes ('A'); strings use double quotes (\"A\").",
      "printf needs a matching format specifier per value; scanf needs the & address-of operator.",
    ],
    code:
      '#include <stdio.h>\n\nint main(void) {\n    int length = 4, breadth = 5;   // integer variables\n    float radius = 2.5f;           // real constant\n    char grade = \'A\';              // character constant\n    const float PI = 3.14159f;     // read-only\n\n    printf("Rectangle area: %d\\n", length * breadth);\n    printf("Circle area: %.2f\\n", PI * radius * radius);\n    printf("Grade: %c\\n", grade);\n    return 0;\n}',
    output: "Rectangle area: 20\nCircle area: 19.63\nGrade: A",
    trace: [
      "#include <stdio.h> makes printf available; execution begins inside main().",
      "length and breadth are int boxes holding 4 and 5; radius is a float holding 2.5.",
      "length * breadth = 20, printed with %d.",
      "PI * radius * radius = 3.14159 × 6.25 = 19.6349…, and %.2f rounds it to 2 decimals: 19.63.",
      "grade holds the character 'A', printed with %c. return 0 ends the program successfully.",
    ],
    mistake:
      'scanf("%d", n); without the & compiles (with a warning) but passes the VALUE of n instead of its address, so the program crashes or stores into a random place. Always write scanf("%d", &n);.',
    bestPractice:
      "Initialise variables when you declare them (int count = 0;). An uninitialised local variable holds garbage, not zero.",
    note:
      "The handbook lists the 32 keywords of the original C standard (C89). C99 and C11 added a few more, such as inline, restrict, _Bool and _Static_assert. This site compiles C11 with clang, where long and pointers are 4 bytes (a 32-bit WebAssembly target), while most 64-bit desktops use 8.",
  },
  {
    id: "ch2",
    chapter: 2,
    title: "Instructions & operators",
    pages: [8, 12],
    tags: ["arithmetic", "int vs float", "type casting", "precedence"],
    summary:
      "The three kinds of instructions (type declaration, arithmetic, control), how C mixes int and float in arithmetic, why 7 / 2 is 3, type casting, and the precedence and associativity rules that decide evaluation order.",
    analogy:
      "Integer division is like sharing 7 chocolates between 2 friends without breaking any: each gets 3 and 1 is left over (that is %). Put a decimal point on either number and C lets you break chocolates: 7 / 2.0 = 3.5.",
    concepts: [
      {
        title: "int op int gives int",
        body: "When both operands are integers, the result is an integer and any fraction is <strong>truncated toward zero</strong>: <code>7 / 2</code> is <code>3</code>, <code>-7 / 2</code> is <code>-3</code>. If either operand is a <code>float</code> or <code>double</code>, the other is converted and the result is real: <code>7 / 2.0</code> is <code>3.5</code>.",
      },
      {
        title: "Modulus % works on integers only",
        body: "<code>a % b</code> gives the remainder of integer division: <code>17 % 5</code> is <code>2</code>. It can't be used with float or double (use <code>fmod()</code> from &lt;math.h&gt;). The result takes the sign of the left operand: <code>-7 % 3</code> is <code>-1</code>.",
      },
      {
        title: "Type conversion and casting",
        body: "Assigning a real value to an int drops the fraction: <code>int i = 3.99;</code> stores <code>3</code>. A cast converts explicitly: <code>(float)a / b</code> converts <code>a</code> first, so the division is real. C has no <code>**</code> power operator; use <code>pow(x, y)</code> from &lt;math.h&gt;.",
      },
      {
        title: "Precedence and associativity",
        body: "<code>*</code>, <code>/</code>, <code>%</code> bind tighter than <code>+</code> and <code>-</code>. Operators of equal precedence run <strong>left to right</strong>, so <code>3 * x / y</code> means <code>(3 * x) / y</code>. Assignment <code>=</code> is lowest and runs right to left. When in doubt, add parentheses.",
      },
    ],
    tables: [
      {
        title: "Arithmetic results: int vs real",
        subtitle: "The operand types, not the variable you store into, decide the kind of division.",
        headers: ["Expression", "Result", "Why"],
        rows: [
          ["<code>7 / 2</code>", "<code>3</code>", "int / int truncates"],
          ["<code>7 / 2.0</code>", "<code>3.5</code>", "one double operand makes the division real"],
          ["<code>(float)7 / 2</code>", "<code>3.5</code>", "cast happens before the division"],
          ["<code>(float)(7 / 2)</code>", "<code>3.0</code>", "division already truncated to 3, then cast"],
          ["<code>7 % 2</code>", "<code>1</code>", "remainder"],
          ["<code>float f = 7 / 2;</code>", "<code>3.0</code>", "right side is computed as int first"],
        ],
      },
      {
        title: "Operator precedence (highest first)",
        subtitle: "Same row = same precedence; associativity decides the order within a row.",
        headers: ["Level", "Operators", "Associativity"],
        rows: [
          ["1", "<code>()</code> <code>[]</code> <code>-&gt;</code> <code>.</code> <code>x++</code> <code>x--</code>", "left → right"],
          ["2", "<code>!</code> <code>++x</code> <code>--x</code> unary <code>-</code> <code>*p</code> <code>&amp;x</code> <code>(type)</code> <code>sizeof</code>", "right → left"],
          ["3", "<code>*</code> <code>/</code> <code>%</code>", "left → right"],
          ["4", "<code>+</code> <code>-</code>", "left → right"],
          ["5", "<code>&lt;</code> <code>&lt;=</code> <code>&gt;</code> <code>&gt;=</code>", "left → right"],
          ["6", "<code>==</code> <code>!=</code>", "left → right"],
          ["7", "<code>&amp;&amp;</code> then <code>||</code>", "left → right"],
          ["8", "<code>?:</code>", "right → left"],
          ["9", "<code>=</code> <code>+=</code> <code>-=</code> <code>*=</code> …", "right → left"],
        ],
      },
    ],
    points: [
      "int / int truncates toward zero; make one operand real to get a fraction.",
      "% gives the integer remainder and is not allowed on floats.",
      "A cast like (float)a converts a value before the operation that follows.",
      "* / % come before + -, and equal-precedence operators run left to right.",
    ],
    code:
      '#include <stdio.h>\n\nint main(void) {\n    int a = 7, b = 2;\n    printf("%d %d\\n", a / b, a % b);\n    printf("%.1f\\n", a / 2.0);\n    printf("%.1f\\n", (float)a / b);\n\n    int x = 2, y = 3, z = 3, k = 1;\n    printf("%d\\n", 3 * x / y - z + k);\n    return 0;\n}',
    output: "3 1\n3.5\n3.5\n0",
    trace: [
      "a / b is int / int: 7 / 2 = 3 (fraction dropped); a % b = 1.",
      "a / 2.0 has a double operand, so the result is 3.5.",
      "(float)a converts 7 to 7.0 first, then 7.0 / 2 = 3.5.",
      "3 * x / y - z + k: 3 * 2 = 6, 6 / 3 = 2 (left to right), 2 - 3 = -1, -1 + 1 = 0.",
    ],
    mistake:
      "float avg = (a + b) / 2; with int a and b still does integer division and stores 3.0 instead of 3.5. Write (a + b) / 2.0 or cast first.",
    bestPractice:
      "Use double rather than float for real-number maths (more precise, and it's what math.h functions return), and add parentheses whenever precedence isn't obvious to a reader.",
    note: "The handbook writes 3.0/8 − 2 with a long dash; in code it is the ordinary minus sign: 3.0 / 8 - 2, which is a double (-1.625).",
  },
  {
    id: "ch3",
    chapter: 3,
    title: "Conditional instructions",
    pages: [13, 17],
    tags: ["if / else", "relational & logical", "switch", "?:"],
    summary:
      "How C decides: if, else if and else; relational and logical operators; why any non-zero value counts as true; the ternary operator; and switch with its break and fall-through behaviour.",
    analogy:
      "An if-else ladder is a series of doors checked top to bottom: you walk through the first door whose sign is true and ignore the rest. A switch is a lift: you jump straight to the matching floor and keep going down until you hit a break.",
    concepts: [
      {
        title: "Truth in C is a number",
        body: "C has no separate true/false in old code: <strong>0 is false and any non-zero value is true</strong>. Comparisons produce <code>1</code> or <code>0</code>: <code>printf(\"%d\", 5 &gt; 3)</code> prints <code>1</code>. Since C99, <code>#include &lt;stdbool.h&gt;</code> gives you <code>bool</code>, <code>true</code> and <code>false</code>.",
      },
      {
        title: "if, else if, else",
        body: "Conditions are checked top to bottom and only the <strong>first</strong> true branch runs. Without braces, an <code>if</code> controls only the single next statement, so always use <code>{ }</code> for multi-line bodies.",
      },
      {
        title: "Logical operators short-circuit",
        body: "<code>&amp;&amp;</code> (AND), <code>||</code> (OR) and <code>!</code> (NOT) combine conditions. <code>a &amp;&amp; b</code> doesn't evaluate <code>b</code> if <code>a</code> is false; <code>a || b</code> skips <code>b</code> if <code>a</code> is true. The ternary <code>cond ? x : y</code> picks one of two values.",
      },
      {
        title: "switch and fall-through",
        body: "<code>switch (n)</code> jumps to the matching <code>case</code> (integer or char constants only) and runs <em>every statement below it</em> until a <code>break</code>. Forgetting <code>break</code> makes execution fall into the next case. <code>default</code> runs when nothing matches.",
      },
    ],
    tables: [
      {
        title: "Relational & logical operators",
        subtitle: "Every one of these produces 1 (true) or 0 (false).",
        headers: ["Operator", "Meaning", "Example (a = 5, b = 3)", "Value"],
        rows: [
          ["<code>==</code>", "equal to", "<code>a == b</code>", "0"],
          ["<code>!=</code>", "not equal", "<code>a != b</code>", "1"],
          ["<code>&gt;</code> <code>&lt;</code> <code>&gt;=</code> <code>&lt;=</code>", "comparison", "<code>a &gt;= 5</code>", "1"],
          ["<code>&amp;&amp;</code>", "both true", "<code>a &gt; 1 &amp;&amp; b &gt; 4</code>", "0"],
          ["<code>||</code>", "at least one true", "<code>a &gt; 1 || b &gt; 4</code>", "1"],
          ["<code>!</code>", "not", "<code>!(a == 5)</code>", "0"],
        ],
      },
      {
        title: "if-else ladder vs switch",
        subtitle: "Pick the one that reads most clearly for the decision you're making.",
        headers: ["", "if / else if", "switch"],
        rows: [
          ["Can test", "Any condition: ranges, &amp;&amp;, ||, floats", "One integer/char expression against constant cases"],
          ["Order", "First true condition wins", "Jumps straight to the matching case"],
          ["Leaving", "Automatic after one branch", "Needs <code>break</code>, or falls through"],
          ["Best for", "Grade ranges, tax slabs, comparisons", "Menus, day numbers, operator characters"],
        ],
      },
    ],
    points: [
      "0 is false; every non-zero value is true. Comparisons give 1 or 0.",
      "Only the first true branch of an if / else if chain runs.",
      "&& and || short-circuit; ?: chooses between two values.",
      "switch falls through to the next case unless you write break.",
    ],
    code:
      '#include <stdio.h>\n\nint main(void) {\n    int marks = 72;\n    if (marks >= 90) {\n        printf("Grade A\\n");\n    } else if (marks >= 60) {\n        printf("Grade B\\n");\n    } else {\n        printf("Grade C\\n");\n    }\n\n    int day = 3;\n    switch (day) {\n        case 1: printf("Mon\\n"); break;\n        case 3: printf("Wed\\n");      // no break: falls through\n        case 4: printf("Thu\\n"); break;\n        default: printf("Other\\n");\n    }\n    printf("%s\\n", marks % 2 == 0 ? "even" : "odd");\n    return 0;\n}',
    output: "Grade B\nWed\nThu\neven",
    trace: [
      "72 >= 90 is false, so C checks the next condition.",
      "72 >= 60 is true: print Grade B and skip the else.",
      "switch (3) jumps to case 3 and prints Wed. There is no break, so it falls into case 4 and prints Thu, then breaks.",
      "72 % 2 == 0 is true, so the ternary picks \"even\".",
    ],
    mistake:
      "if (a = 11) assigns 11 to a and then tests 11, which is non-zero, so the branch ALWAYS runs. Use == to compare. Compile with warnings on (clang -Wall) and the compiler points this out.",
    bestPractice:
      "Always put braces around if/else bodies, and end every switch case with break (or a comment saying the fall-through is intentional).",
    note: "The handbook's practice question if (a = 11) prints \"I am 11\" for exactly this reason: = is assignment, and the assigned value 11 counts as true.",
  },
  {
    id: "ch4",
    chapter: 4,
    title: "Loop control instructions",
    pages: [18, 24],
    tags: ["while", "do-while", "for", "break / continue", "++ / --"],
    summary:
      "Repeating work with while, do-while and for loops, the difference between pre- and post-increment, and steering loops with break and continue.",
    analogy:
      "A while loop is a bouncer who checks your ticket before every entry. A do-while loop lets you in once and checks the ticket on the way out, so you always get in at least once. A for loop is a lap counter on a running track: start, condition, step, all on one line.",
    concepts: [
      {
        title: "while and do-while",
        body: "<code>while (cond) { … }</code> checks the condition <em>before</em> each pass and may run zero times. <code>do { … } while (cond);</code> checks <em>after</em> each pass, so its body runs <strong>at least once</strong>. Note the semicolon after a do-while.",
      },
      {
        title: "for loop: init; condition; update",
        body: "<code>for (int i = 1; i &lt;= 10; i++)</code> runs the initialisation once, tests the condition before each pass, and runs the update after each pass. Any of the three parts may be empty: <code>for (;;)</code> is an infinite loop.",
      },
      {
        title: "i++ vs ++i",
        body: "Both add 1 to <code>i</code>. As an expression, <code>i++</code> gives the <em>old</em> value and <code>++i</code> gives the <em>new</em> value: with <code>i = 5</code>, <code>a = i++</code> sets a to 5, while <code>a = ++i</code> sets a to 6. On a line by itself (like a for update) there's no difference.",
      },
      {
        title: "break and continue",
        body: "<code>break</code> leaves the nearest loop (or switch) immediately. <code>continue</code> skips the rest of the current pass and goes to the next one (in a for loop, the update still runs).",
      },
    ],
    tables: [
      {
        title: "Choosing a loop",
        subtitle: "Any loop can be rewritten as any other; pick the one that says what you mean.",
        headers: ["Loop", "Condition checked", "Minimum runs", "Typical use"],
        rows: [
          ["<code>while</code>", "before each pass", "0", "Repeat until something happens (read until 0)"],
          ["<code>do … while</code>", "after each pass", "1", "Menus, \"ask again?\" prompts"],
          ["<code>for</code>", "before each pass", "0", "Counting a known number of times"],
        ],
      },
      {
        title: "Increment & decrement",
        subtitle: "Starting from i = 5 each time.",
        headers: ["Statement", "a becomes", "i becomes"],
        rows: [
          ["<code>a = i++;</code>", "5", "6"],
          ["<code>a = ++i;</code>", "6", "6"],
          ["<code>a = i--;</code>", "5", "4"],
          ["<code>a = --i;</code>", "4", "4"],
          ["<code>i += 3;</code>", "—", "8"],
        ],
      },
    ],
    points: [
      "while and for test before each pass; do-while tests after, so it runs at least once.",
      "for (init; condition; update) keeps the whole loop control on one line.",
      "x++ yields the old value, ++x the new one; both add 1.",
      "break exits the loop; continue jumps to the next pass.",
    ],
    code:
      '#include <stdio.h>\n\nint main(void) {\n    int i = 1;\n    while (i <= 3) {\n        printf("%d ", i);\n        i++;\n    }\n    printf("\\n");\n\n    for (int j = 10; j >= 1; j -= 3)\n        printf("%d ", j);\n    printf("\\n");\n\n    int n = 0;\n    do {\n        printf("runs once\\n");\n    } while (n > 0);\n\n    for (int k = 1; k <= 10; k++) {\n        if (k % 2 == 0) continue;\n        if (k > 7) break;\n        printf("%d ", k);\n    }\n    printf("\\n");\n    return 0;\n}',
    output: "1 2 3\n10 7 4 1\nruns once\n1 3 5 7",
    trace: [
      "while: i = 1, 2, 3 are printed; when i becomes 4 the condition fails.",
      "for counts down from 10 in steps of 3: 10, 7, 4, 1 (next would be -2, which fails j >= 1).",
      "do-while prints once even though n > 0 is false from the start.",
      "Last loop: even k values hit continue; odd values 1, 3, 5, 7 print; k = 9 is odd and > 7, so break ends the loop.",
    ],
    mistake:
      "A stray semicolon, as in for (i = 0; i < 5; i++); { … }, makes the loop body empty: the block after it runs only once. The same happens with while (cond);.",
    bestPractice:
      "Declare the loop counter inside the for (for (int i = 0; …)) so it can't leak into later code, and make sure every while loop changes something its condition depends on.",
    note: "The handbook's Number Guessing Game project (page 24) uses rand() from <stdlib.h>, seeded with srand(time(NULL)), plus a do-while loop that keeps asking until the guess is right.",
  },
  {
    id: "ch5",
    chapter: 5,
    title: "Functions & recursion",
    pages: [25, 30],
    tags: ["prototype", "call by value", "return", "recursion"],
    summary:
      "Breaking a program into functions: declaration (prototype), definition and call; how arguments are copied (call by value); return values; and recursion, where a function calls itself with a smaller problem.",
    analogy:
      "A function is a vending machine: you put in arguments, it gives back one return value, and you don't need to see the wiring inside. Call by value means you hand over a photocopy, so the machine can scribble on it without changing your original.",
    concepts: [
      {
        title: "Declare, define, call",
        body: "A <strong>prototype</strong> <code>int sum(int a, int b);</code> tells the compiler the function's name, parameter types and return type, so you can call it before its definition appears. The <strong>definition</strong> holds the body. A function returning nothing has type <code>void</code>.",
      },
      {
        title: "Arguments are copied (call by value)",
        body: "C passes a <em>copy</em> of each argument. Changing a parameter inside the function doesn't change the caller's variable. To let a function change the caller's variable, pass its address (Chapter 6).",
      },
      {
        title: "return sends one value back",
        body: "<code>return expr;</code> ends the function immediately and hands back a value converted to the return type: a function declared <code>int</code> that returns <code>3.7</code> gives back <code>3</code>. Library functions such as <code>printf</code> and <code>sqrt</code> are functions too, declared in header files.",
      },
      {
        title: "Recursion needs a base case",
        body: "A recursive function calls itself on a smaller input until it reaches a <strong>base case</strong> that returns directly. <code>factorial(n) = n × factorial(n − 1)</code> with <code>factorial(1) = 1</code>. Without a base case, the calls never stop and the program crashes with a stack overflow.",
      },
    ],
    tables: [
      {
        title: "The three parts of a function",
        subtitle: "Shown for a function that adds two integers.",
        headers: ["Part", "Code", "Where it goes"],
        rows: [
          ["Prototype (declaration)", "<code>int sum(int a, int b);</code>", "Above main(), or in a header file"],
          ["Definition", "<code>int sum(int a, int b) { return a + b; }</code>", "Anywhere at file level, once"],
          ["Call", "<code>int s = sum(3, 4);</code>", "Inside another function"],
        ],
      },
      {
        title: "How factorial(4) unwinds",
        subtitle: "Each call waits for the smaller call below it to return.",
        headers: ["Call", "Waits for", "Returns"],
        rows: [
          ["<code>factorial(4)</code>", "4 × factorial(3)", "24"],
          ["<code>factorial(3)</code>", "3 × factorial(2)", "6"],
          ["<code>factorial(2)</code>", "2 × factorial(1)", "2"],
          ["<code>factorial(1)</code>", "base case", "1"],
        ],
      },
    ],
    points: [
      "A prototype lets you call a function before its definition.",
      "Arguments are passed by value: the function works on copies.",
      "return ends the function and converts the value to the return type.",
      "Every recursive function needs a base case that stops the recursion.",
    ],
    code:
      '#include <stdio.h>\n\nint sum(int a, int b);            // prototype\n\nint factorial(int n) {\n    if (n <= 1) return 1;         // base case\n    return n * factorial(n - 1);  // recursive case\n}\n\nvoid tryToChange(int x) {\n    x = 100;                      // changes only the copy\n}\n\nint main(void) {\n    int value = 5;\n    printf("sum = %d\\n", sum(3, 4));\n    printf("5! = %d\\n", factorial(value));\n    tryToChange(value);\n    printf("value is still %d\\n", value);\n    return 0;\n}\n\nint sum(int a, int b) {           // definition\n    return a + b;\n}',
    output: "sum = 7\n5! = 120\nvalue is still 5",
    trace: [
      "The prototype lets main call sum even though sum is defined at the bottom.",
      "sum(3, 4) copies 3 and 4 into a and b and returns 7.",
      "factorial(5) = 5 × 4 × 3 × 2 × factorial(1) = 120.",
      "tryToChange receives a copy of value; setting the copy to 100 leaves value at 5.",
    ],
    mistake:
      "Calling a function before declaring it (no prototype) is an error in C99/C11. Older compilers guessed it returned int, which silently broke functions returning double.",
    bestPractice:
      "Keep each function small and doing one job, name it with a verb (print_table, find_max), and write the base case first in every recursive function.",
    note: "The handbook's practice question printf(\"%d %d %d\", a, ++a, a++) is undefined behaviour in C: the arguments may be evaluated in any order, so different compilers print different results. Never modify a variable twice in one expression.",
  },
  {
    id: "ch6",
    chapter: 6,
    title: "Pointers",
    pages: [31, 35],
    tags: ["& and *", "%p", "pointer to pointer", "call by reference"],
    summary:
      "A pointer stores the address of another variable. Learn & (address-of), * (value-at), pointer-to-pointer, NULL, and how passing addresses lets a function change the caller's variables (call by reference).",
    analogy:
      "A variable is a house and its address is written on the gate. A pointer is a slip of paper with that address on it. *p means \"go to the address on the slip and open the door\". A pointer to a pointer is a slip that tells you where to find another slip.",
    concepts: [
      {
        title: "& gives an address, * follows it",
        body: "<code>&amp;i</code> is the address of <code>i</code>. A pointer variable stores it: <code>int *p = &amp;i;</code>. <code>*p</code> (dereference) is the value stored at that address, so <code>*p = 50;</code> changes <code>i</code>. Print addresses with <code>%p</code>.",
      },
      {
        title: "Pointer types",
        body: "<code>int *</code> points to an int, <code>char *</code> to a char, <code>double *</code> to a double. The type tells C how many bytes to read at that address and how far <code>p + 1</code> moves. <code>NULL</code> is a pointer that points nowhere; never dereference it.",
      },
      {
        title: "Pointer to pointer",
        body: "<code>int **pp = &amp;p;</code> stores the address of pointer <code>p</code>. <code>*pp</code> is <code>p</code>, and <code>**pp</code> is the int that <code>p</code> points to.",
      },
      {
        title: "Call by reference",
        body: "Pass an address, and the function can change the caller's variable through it: <code>void swap(int *a, int *b)</code> called as <code>swap(&amp;x, &amp;y)</code>. This is how <code>scanf(\"%d\", &amp;x)</code> stores into x, and how one function can give back several results.",
      },
    ],
    tables: [
      {
        title: "Reading pointer code",
        subtitle: "With int i = 42; int *p = &i; int **pp = &p;",
        headers: ["Expression", "Means", "Value"],
        rows: [
          ["<code>i</code>", "the int", "42"],
          ["<code>&amp;i</code>", "address of i", "an address, e.g. 0x7ff…"],
          ["<code>p</code>", "the address stored in p", "same as &amp;i"],
          ["<code>*p</code>", "value at that address", "42"],
          ["<code>&amp;p</code> / <code>pp</code>", "address of p", "another address"],
          ["<code>**pp</code>", "follow two pointers", "42"],
        ],
      },
      {
        title: "Call by value vs call by reference",
        subtitle: "C always copies arguments; passing an address copies the address.",
        headers: ["", "Call by value", "Call by reference"],
        rows: [
          ["Signature", "<code>void f(int x)</code>", "<code>void f(int *x)</code>"],
          ["Call", "<code>f(a);</code>", "<code>f(&amp;a);</code>"],
          ["Inside", "<code>x = 10;</code>", "<code>*x = 10;</code>"],
          ["Caller's a changes?", "No", "Yes"],
        ],
      },
    ],
    points: [
      "&x is the address of x; *p is the value at the address stored in p.",
      "int *p declares a pointer to int; NULL means it points nowhere.",
      "**pp follows two levels of pointers.",
      "Passing &x lets a function change x (call by reference).",
    ],
    code:
      '#include <stdio.h>\n\nvoid swap(int *a, int *b) {\n    int temp = *a;\n    *a = *b;\n    *b = temp;\n}\n\nint main(void) {\n    int i = 42;\n    int *p = &i;          // p holds the address of i\n    int **pp = &p;        // pointer to a pointer\n    *p = 50;              // change i through p\n    printf("i = %d, *p = %d, **pp = %d\\n", i, *p, **pp);\n    printf("p == &i ? %d\\n", p == &i);\n\n    int x = 1, y = 2;\n    swap(&x, &y);         // call by reference\n    printf("x = %d, y = %d\\n", x, y);\n    return 0;\n}',
    output: "i = 50, *p = 50, **pp = 50\np == &i ? 1\nx = 2, y = 1",
    trace: [
      "p stores the address of i, and pp stores the address of p.",
      "*p = 50 writes 50 into the box p points to, which is i.",
      "i, *p and **pp all reach the same box, so all three print 50.",
      "swap receives the addresses of x and y and exchanges the values stored there, so x = 2 and y = 1 in main.",
    ],
    mistake:
      "int *p; *p = 5; writes through an uninitialised pointer: it points to a random address, so the program may crash or silently corrupt memory. Point it at something (p = &x;) or allocate memory first.",
    bestPractice:
      "Initialise every pointer, either to a real address or to NULL, and check for NULL before dereferencing a pointer you didn't just set.",
  },
  {
    id: "ch7",
    chapter: 7,
    title: "Arrays",
    pages: [36, 40],
    tags: ["indexing", "pointer arithmetic", "passing arrays", "2-D arrays"],
    summary:
      "Storing many values of one type in contiguous memory: declaring and initialising arrays, zero-based indexing, the link between arrays and pointers, passing arrays to functions, and 2-D arrays.",
    analogy:
      "An array is a row of identical lockers numbered from 0. Because the lockers sit side by side, knowing where locker 0 is lets you walk straight to locker i. That walk is exactly what *(arr + i) does.",
    concepts: [
      {
        title: "Declaring and indexing",
        body: "<code>int marks[5];</code> reserves 5 ints in a row. Indexes run from <code>0</code> to <code>4</code>. <code>int a[5] = {1, 2};</code> sets the rest to 0, and <code>int b[] = {4, 5, 6};</code> lets the compiler count (3 elements). <code>sizeof(a) / sizeof(a[0])</code> gives the element count.",
      },
      {
        title: "No bounds checking",
        body: "C doesn't check indexes. <code>marks[5]</code> or <code>marks[-1]</code> reads or writes memory outside the array. This is undefined behaviour and may give garbage, crash, or overwrite other variables. Loops should use <code>i &lt; n</code>, not <code>i &lt;= n</code>.",
      },
      {
        title: "Arrays and pointers",
        body: "In most expressions an array's name becomes a pointer to its first element: <code>marks</code> equals <code>&amp;marks[0]</code>. Pointer arithmetic moves by whole elements, so <code>*(marks + 2)</code> is <code>marks[2]</code>. If <code>ptr = marks</code>, then <code>ptr + 2</code> points at the third element.",
      },
      {
        title: "Passing arrays & 2-D arrays",
        body: "A function parameter <code>int arr[]</code> is really <code>int *arr</code>. The function receives only the address, so you must also pass the length. Changes the function makes to elements are visible to the caller. A 2-D array <code>int t[3][10];</code> is 3 rows of 10, accessed as <code>t[row][col]</code>.",
      },
    ],
    tables: [
      {
        title: "Equivalent ways to reach an element",
        subtitle: "With int a[5] = {10, 20, 30, 40, 50}; int *p = a;",
        headers: ["Array notation", "Pointer notation", "Value"],
        rows: [
          ["<code>a[0]</code>", "<code>*a</code>", "10"],
          ["<code>a[2]</code>", "<code>*(a + 2)</code>", "30"],
          ["<code>&amp;a[3]</code>", "<code>a + 3</code>", "address of 40"],
          ["<code>p[4]</code>", "<code>*(p + 4)</code>", "50"],
          ["after <code>p++</code>: <code>*p</code>", "<code>a[1]</code>", "20"],
        ],
      },
      {
        title: "Initialising arrays",
        subtitle: "Unlisted elements of a partially initialised array become 0.",
        headers: ["Declaration", "Contents"],
        rows: [
          ["<code>int a[4] = {1, 2, 3, 4};</code>", "1 2 3 4"],
          ["<code>int a[4] = {7};</code>", "7 0 0 0"],
          ["<code>int a[4] = {0};</code>", "0 0 0 0"],
          ["<code>int a[] = {5, 6};</code>", "5 6 (size 2)"],
          ["<code>int a[4];</code> (local)", "garbage: uninitialised"],
          ["<code>int t[2][3] = {{1,2,3},{4,5,6}};</code>", "2 rows × 3 columns"],
        ],
      },
    ],
    points: [
      "Indexes start at 0; an array of n elements ends at index n - 1.",
      "C never checks bounds, so stay within 0 … n - 1.",
      "a[i] is the same as *(a + i); an array name acts as a pointer to element 0.",
      "Functions receive arrays as pointers, so pass the length alongside.",
    ],
    code:
      '#include <stdio.h>\n\nint sum(int arr[], int n) {          // arr is really int *arr\n    int total = 0;\n    for (int i = 0; i < n; i++)\n        total += arr[i];\n    return total;\n}\n\nint main(void) {\n    int marks[5] = {90, 72, 85, 64, 99};\n    int *ptr = marks;                // same as &marks[0]\n    printf("third: %d %d %d\\n", marks[2], *(marks + 2), *(ptr + 2));\n    printf("sum: %d\\n", sum(marks, 5));\n\n    int table[2][3] = {{1, 2, 3}, {4, 5, 6}};\n    printf("table[1][2] = %d\\n", table[1][2]);\n    printf("count: %zu\\n", sizeof(marks) / sizeof(marks[0]));\n    return 0;\n}',
    output: "third: 85 85 85\nsum: 410\ntable[1][2] = 6\ncount: 5",
    trace: [
      "marks holds five ints side by side; ptr points at marks[0].",
      "marks[2], *(marks + 2) and *(ptr + 2) all name the third element, 85.",
      "sum receives the address of marks plus n = 5 and adds 90 + 72 + 85 + 64 + 99 = 410.",
      "table[1][2] is row 1, column 2: 6. sizeof(marks) is 20 bytes, so 20 / 4 = 5 elements.",
    ],
    mistake:
      "Writing for (i = 0; i <= 5; i++) on int a[5] touches a[5], one past the end. The program may seem to work and then fail later in a different place.",
    bestPractice:
      "Keep the array length in one named constant (#define N 10 or const int n), use it for the declaration and every loop, and always pass it to functions with the array.",
    note: "Handbook practice question 2: *(S + 3) is the FOURTH element of S (index 3), not the third, so for an array declared S[3] it would even be out of bounds.",
  },
  {
    id: "ch8",
    chapter: 8,
    title: "Strings",
    pages: [41, 46],
    tags: ["'\\0'", "%s", "fgets", "<string.h>"],
    summary:
      "A string in C is a char array ending in the null character '\\0'. Learn how to declare, print and read strings safely, and how to use strlen, strcpy, strcat and strcmp.",
    analogy:
      "A C string is a train of character carriages with a special empty carriage ('\\0') at the end. Functions like printf and strlen walk along the train until they reach that empty carriage. If it's missing, they keep walking off the end of the platform.",
    concepts: [
      {
        title: "Strings end with '\\0'",
        body: "<code>char s[] = \"hello\";</code> stores 6 chars: h e l l o and <code>'\\0'</code>. The array must have room for that terminator: <code>char name[20]</code> holds at most 19 visible characters. <code>strlen(s)</code> counts characters before <code>'\\0'</code>; <code>sizeof(s)</code> is the full array size.",
      },
      {
        title: "Reading strings",
        body: "<code>scanf(\"%s\", name)</code> (no &amp;, because an array name is already an address) stops at the first space. <code>gets()</code> was removed from C11 because it can't limit input length. Use <code>fgets(buf, sizeof buf, stdin)</code>, which reads a whole line including spaces and keeps the newline.",
      },
      {
        title: "string.h functions",
        body: "<code>strlen</code> (length), <code>strcpy(dst, src)</code> (copy), <code>strcat(dst, src)</code> (append), and <code>strcmp(a, b)</code> (compare: 0 if equal, negative if a comes first, positive otherwise). You can't copy strings with <code>=</code> or compare them with <code>==</code>; that compares addresses.",
      },
      {
        title: "char arrays vs string literals",
        body: "<code>char s[] = \"hi\";</code> makes your own modifiable copy. <code>char *p = \"hi\";</code> points at a string literal, which must not be modified (writing <code>p[0] = 'H'</code> is undefined behaviour). Each char is a small integer: <code>'A'</code> is 65 and <code>'a'</code> is 97.",
      },
    ],
    tables: [
      {
        title: "Common <string.h> functions",
        subtitle: "dst must be a char array with enough room for the result plus '\\0'.",
        headers: ["Function", "Does", "Example", "Result"],
        rows: [
          ["<code>strlen(s)</code>", "count characters", "<code>strlen(\"code\")</code>", "4"],
          ["<code>strcpy(d, s)</code>", "copy s into d", "<code>strcpy(d, \"hi\")</code>", "d is \"hi\""],
          ["<code>strcat(d, s)</code>", "append s to d", "d = \"hi\"; <code>strcat(d, \"!\")</code>", "d is \"hi!\""],
          ["<code>strcmp(a, b)</code>", "compare", "<code>strcmp(\"abc\", \"abd\")</code>", "negative"],
          ["<code>strchr(s, c)</code>", "find a char", "<code>strchr(\"code\", 'd')</code>", "pointer to \"de\""],
        ],
      },
      {
        title: "Ways to read text",
        subtitle: "Pick by whether you need spaces and how much safety you want.",
        headers: ["Call", "Stops at", "Safe length?", "Notes"],
        rows: [
          ["<code>scanf(\"%s\", s)</code>", "first whitespace", "No (use <code>%19s</code>)", "one word only"],
          ["<code>scanf(\"%c\", &amp;c)</code>", "one char", "—", "also reads spaces and newlines"],
          ["<code>fgets(s, n, stdin)</code>", "newline or n-1 chars", "Yes", "keeps the '\\n'"],
          ["<code>gets(s)</code>", "newline", "No", "removed from C11; don't use"],
        ],
      },
    ],
    points: [
      "A string is a char array terminated by '\\0'; size it for length + 1.",
      "strlen counts characters before '\\0'; sizeof gives the array's size.",
      "Use strcpy / strcmp, never = or ==, to copy or compare strings.",
      "Prefer fgets to read a line; gets is unsafe and no longer part of C.",
    ],
    code:
      '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char city[20] = "Kharagpur";        // 9 letters + \'\\0\'\n    char copy[20];\n    strcpy(copy, city);\n    strcat(copy, " IIT");\n    printf("%s has %zu chars\\n", city, strlen(city));\n    printf("%s\\n", copy);\n    printf("equal? %d\\n", strcmp(city, "Kharagpur") == 0);\n    printf("first: %c = %d\\n", city[0], city[0]);\n    printf("array size: %zu\\n", sizeof(city));\n    return 0;\n}',
    output: "Kharagpur has 9 chars\nKharagpur IIT\nequal? 1\nfirst: K = 75\narray size: 20",
    trace: [
      "city holds 9 letters followed by '\\0' in a 20-char array.",
      "strcpy copies all 10 bytes into copy; strcat appends \" IIT\" before the terminator.",
      "strlen stops at '\\0' (9); strcmp returns 0 for equal strings, so == 0 prints 1.",
      "city[0] is 'K', which is the number 75 in ASCII. sizeof(city) is the full 20 bytes.",
    ],
    mistake:
      'if (name == "Rin") compares two addresses, not the text, so it is almost never true. Use if (strcmp(name, "Rin") == 0).',
    bestPractice:
      "Always leave room for '\\0', read input with fgets or a width-limited %19s, and remove fgets' trailing newline with s[strcspn(s, \"\\n\")] = '\\0';.",
    note: "The handbook's practice question lists gets() for reading multi-word strings. gets() was removed in C11 because it can overflow the buffer; this site uses fgets() instead.",
  },
  {
    id: "ch9",
    chapter: 9,
    title: "Structures",
    pages: [47, 51],
    tags: ["struct", ". and ->", "array of structs", "typedef"],
    summary:
      "Grouping related values of different types into one structure: defining a struct, accessing members with . and ->, arrays of structures, passing structures to functions, and typedef for shorter names.",
    analogy:
      "An array is a row of identical lockers. A structure is a student ID card: it bundles a name (text), a roll number (int) and a CGPA (float) into one thing you can pass around.",
    concepts: [
      {
        title: "Defining and using a struct",
        body: "<code>struct Student { char name[30]; int roll; float cgpa; };</code> defines a new type. Create one with <code>struct Student s = {\"Rin\", 12, 8.7f};</code> and reach members with the dot: <code>s.roll</code>. Copy a string member with <code>strcpy(s.name, …)</code>.",
      },
      {
        title: "Pointers to structs and ->",
        body: "With <code>struct Student *p = &amp;s;</code>, write <code>p-&gt;roll</code>. It's shorthand for <code>(*p).roll</code> (the parentheses matter because <code>.</code> binds tighter than <code>*</code>).",
      },
      {
        title: "Copies, arrays and functions",
        body: "Assigning one struct to another copies every member, arrays inside it included. Passing a struct to a function passes a copy, so to modify the caller's struct, pass a pointer. <code>struct Student batch[60];</code> is an array of structs: <code>batch[i].cgpa</code>.",
      },
      {
        title: "typedef",
        body: "<code>typedef struct { int x, y; } Vector;</code> lets you write <code>Vector v;</code> instead of <code>struct Vector v;</code>. typedef just creates an alias for a type and works for any type.",
      },
    ],
    tables: [
      {
        title: "Dot vs arrow",
        subtitle: "With Student s; Student *p = &s;",
        headers: ["You have", "Write", "Same as"],
        rows: [
          ["a struct variable", "<code>s.cgpa</code>", "—"],
          ["a pointer to a struct", "<code>p-&gt;cgpa</code>", "<code>(*p).cgpa</code>"],
          ["an array of structs", "<code>arr[i].cgpa</code>", "<code>(arr + i)-&gt;cgpa</code>"],
        ],
      },
      {
        title: "Array or structure?",
        subtitle: "From the handbook's practice set: storing 20 integers.",
        headers: ["", "Array", "Structure"],
        rows: [
          ["Element types", "All the same", "Can differ"],
          ["Access by", "Index <code>a[i]</code>", "Member name <code>s.roll</code>"],
          ["Assign whole thing with =", "Not allowed", "Allowed (copies members)"],
          ["20 integers", "✓ Best choice", "Awkward: 20 member names"],
        ],
      },
    ],
    points: [
      "A struct groups related values of different types under one name.",
      "Use . on a struct variable and -> on a pointer to a struct.",
      "Struct assignment and function arguments copy every member.",
      "typedef gives a type a shorter alias, such as Vector or Complex.",
    ],
    code:
      '#include <stdio.h>\n#include <string.h>\n\ntypedef struct {\n    char name[30];\n    int roll;\n    float cgpa;\n} Student;\n\nvoid show(Student s) {                 // receives a copy\n    printf("%s (%d): %.1f\\n", s.name, s.roll, s.cgpa);\n}\n\nint main(void) {\n    Student a = {"Rin", 12, 8.7f};\n    Student b;\n    strcpy(b.name, "Mayuri");\n    b.roll = 7;\n    b.cgpa = 9.1f;\n\n    Student *ptr = &b;\n    ptr->cgpa = 9.4f;                  // same as (*ptr).cgpa\n    show(a);\n    show(b);\n\n    Student batch[2] = {a, b};\n    printf("Total roll: %d\\n", batch[0].roll + batch[1].roll);\n    return 0;\n}',
    output: "Rin (12): 8.7\nMayuri (7): 9.4\nTotal roll: 19",
    trace: [
      "typedef lets us write Student instead of struct { … }.",
      "a is filled by an initialiser list; b member by member (strcpy for the name).",
      "ptr->cgpa = 9.4 changes b through the pointer.",
      "show gets copies of a and b and prints them; batch copies both structs into an array, and 12 + 7 = 19.",
    ],
    mistake:
      "b.name = \"Mayuri\"; doesn't compile, because you can't assign to an array. Use strcpy(b.name, \"Mayuri\"), or set the name in the initialiser.",
    bestPractice:
      "Pass large structs to functions by pointer (const Student *s when the function only reads it) to avoid copying them and to make your intent clear.",
  },
  {
    id: "ch10",
    chapter: 10,
    title: "File I/O",
    pages: [52, 56],
    tags: ["FILE *", "fopen modes", "fprintf / fscanf", "fgetc / EOF"],
    summary:
      "Making data outlive the program: opening files with fopen, the r / w / a modes, writing with fprintf and fputc, reading with fscanf, fgetc and fgets, detecting EOF, and always closing with fclose.",
    analogy:
      "RAM is a whiteboard that gets wiped when the program ends; a file is a notebook. fopen opens the notebook at a page (start, or the end for append), the FILE * remembers where your pen is, and fclose shuts the notebook so nothing gets lost.",
    concepts: [
      {
        title: "Open, check, use, close",
        body: "<code>FILE *fp = fopen(\"data.txt\", \"r\");</code> returns a pointer to a FILE, or <code>NULL</code> if it fails (for example, the file doesn't exist in \"r\" mode). Always check for NULL, and call <code>fclose(fp)</code> when done so buffered data is written.",
      },
      {
        title: "Modes decide what happens",
        body: "<code>\"r\"</code> reads an existing file. <code>\"w\"</code> creates or <strong>empties</strong> a file for writing. <code>\"a\"</code> appends to the end and creates the file if needed. Adding <code>+</code> (<code>\"r+\"</code>, <code>\"w+\"</code>) allows both reading and writing.",
      },
      {
        title: "Formatted reading and writing",
        body: "<code>fprintf(fp, \"%d\\n\", x)</code> and <code>fscanf(fp, \"%d\", &amp;x)</code> work like printf/scanf but on a file. <code>fscanf</code> returns how many values it read, or <code>EOF</code> at the end, which makes a good loop condition.",
      },
      {
        title: "Character and line I/O",
        body: "<code>fgetc(fp)</code> returns the next character as an <code>int</code>, or <code>EOF</code> (−1) at the end, so store it in an <code>int</code>, not a <code>char</code>. <code>fputc(c, fp)</code> writes one character; <code>fgets(buf, n, fp)</code> reads one line.",
      },
    ],
    tables: [
      {
        title: "fopen modes",
        subtitle: "Text mode; add b (\"rb\", \"wb\") for binary files.",
        headers: ["Mode", "Read", "Write", "If file exists", "If missing"],
        rows: [
          ["<code>\"r\"</code>", "✓", "", "read from start", "returns NULL"],
          ["<code>\"w\"</code>", "", "✓", "<strong>erased</strong>", "created"],
          ["<code>\"a\"</code>", "", "✓ at end", "kept, append", "created"],
          ["<code>\"r+\"</code>", "✓", "✓", "kept", "returns NULL"],
          ["<code>\"w+\"</code>", "✓", "✓", "<strong>erased</strong>", "created"],
        ],
      },
      {
        title: "File functions",
        subtitle: "All take the FILE * returned by fopen.",
        headers: ["Function", "Does", "Returns at end / on error"],
        rows: [
          ["<code>fprintf(fp, fmt, …)</code>", "formatted write", "negative on error"],
          ["<code>fscanf(fp, fmt, …)</code>", "formatted read", "<code>EOF</code>"],
          ["<code>fgetc(fp)</code> / <code>fputc(c, fp)</code>", "one character", "<code>EOF</code>"],
          ["<code>fgets(buf, n, fp)</code>", "one line (keeps '\\n')", "<code>NULL</code>"],
          ["<code>fclose(fp)</code>", "flush and close", "<code>EOF</code> on error"],
        ],
      },
    ],
    points: [
      "fopen returns NULL on failure; check it before using the FILE *.",
      "\"w\" erases an existing file; use \"a\" to add to the end.",
      "fprintf / fscanf mirror printf / scanf; fgetc returns EOF at the end.",
      "Always fclose files so everything is written.",
    ],
    code:
      '#include <stdio.h>\n\nint main(void) {\n    FILE *fp = fopen("marks.txt", "w");\n    if (fp == NULL) {\n        printf("Could not open file\\n");\n        return 1;\n    }\n    fprintf(fp, "%d %d %d\\n", 90, 72, 85);\n    fclose(fp);\n\n    fp = fopen("marks.txt", "r");\n    int a, b, c;\n    fscanf(fp, "%d %d %d", &a, &b, &c);\n    fclose(fp);\n    printf("Read back: %d %d %d\\n", a, b, c);\n    printf("Average: %.2f\\n", (a + b + c) / 3.0);\n\n    fp = fopen("missing.txt", "r");\n    printf("missing.txt opened? %s\\n", fp == NULL ? "no (NULL)" : "yes");\n    return 0;\n}',
    output: "Read back: 90 72 85\nAverage: 82.33\nmissing.txt opened? no (NULL)",
    trace: [
      "fopen with \"w\" creates marks.txt; fprintf writes \"90 72 85\" into it and fclose saves it.",
      "Reopening with \"r\" starts at the beginning; fscanf reads the three numbers back.",
      "(90 + 72 + 85) / 3.0 = 82.333…, printed as 82.33.",
      "Opening a file that doesn't exist in \"r\" mode returns NULL.",
    ],
    mistake:
      "char c = fgetc(fp); while (c != EOF) … can loop forever or stop early, because EOF (-1) doesn't fit reliably in a char. Declare int c.",
    bestPractice:
      "Check every fopen for NULL, use the return value of fscanf/fgets as your loop condition, and close each file as soon as you're finished with it.",
    note: "On this site, files live in your browser's memory for one run only: a program can create, write and read files, and code labs can supply input files, but nothing is saved to your disk.",
  },
  {
    id: "ch11",
    chapter: 11,
    title: "Dynamic memory allocation",
    pages: [57, 59],
    tags: ["malloc", "calloc", "realloc", "free"],
    summary:
      "Requesting memory at run time from the heap with malloc, calloc and realloc, giving it back with free, and avoiding leaks and dangling pointers.",
    analogy:
      "Ordinary local variables are like seats in a classroom fixed when the timetable is made. The heap is a hall you can book while the program runs: malloc books seats, realloc changes the booking, and free hands the hall back. Forget to free and the hall stays booked (a leak).",
    concepts: [
      {
        title: "malloc and calloc",
        body: "<code>int *a = malloc(n * sizeof(int));</code> reserves room for n ints and returns its address (or <code>NULL</code> if there's no memory). The bytes are <strong>uninitialised</strong>. <code>calloc(n, sizeof(int))</code> reserves n ints and sets them all to <strong>0</strong>. Both are declared in &lt;stdlib.h&gt;.",
      },
      {
        title: "realloc resizes",
        body: "<code>a = realloc(a, 10 * sizeof(int));</code> grows or shrinks a block, keeping the old contents (it may move the block to a new address). New elements are uninitialised. Store the result in a temporary first so you don't lose the old pointer if realloc returns NULL.",
      },
      {
        title: "free and dangling pointers",
        body: "<code>free(a);</code> returns the block. After that, <code>a</code> is a <strong>dangling pointer</strong>; using it is undefined behaviour, so set <code>a = NULL;</code>. Every malloc/calloc should have exactly one matching free; missing ones are memory leaks.",
      },
      {
        title: "Stack vs heap",
        body: "Local variables live on the <strong>stack</strong> and disappear when their function returns, so never return the address of a local array. Heap memory from malloc stays valid until you free it, which is why a function can create an array with malloc and safely return its pointer.",
      },
    ],
    tables: [
      {
        title: "The four functions",
        subtitle: "All in <stdlib.h>; sizes are in bytes, so multiply by sizeof.",
        headers: ["Function", "Call", "Contents", "Returns"],
        rows: [
          ["<code>malloc</code>", "<code>malloc(n * sizeof(int))</code>", "garbage", "pointer or NULL"],
          ["<code>calloc</code>", "<code>calloc(n, sizeof(int))</code>", "all zero", "pointer or NULL"],
          ["<code>realloc</code>", "<code>realloc(p, m * sizeof(int))</code>", "old values kept, new ones garbage", "maybe-moved pointer or NULL"],
          ["<code>free</code>", "<code>free(p)</code>", "—", "nothing"],
        ],
      },
      {
        title: "Stack vs heap memory",
        subtitle: "Where your variables live decides how long they last.",
        headers: ["", "Stack (locals)", "Heap (malloc)"],
        rows: [
          ["Size decided", "at compile time", "at run time"],
          ["Lifetime", "until the function returns", "until you call free"],
          ["Freed by", "automatically", "you"],
          ["Typical bug", "returning a local's address", "leaks, use after free"],
        ],
      },
    ],
    points: [
      "malloc gives uninitialised memory; calloc gives zero-filled memory.",
      "realloc resizes a block and may move it; keep the old pointer until it succeeds.",
      "Check for NULL after every allocation.",
      "free every block exactly once, then set the pointer to NULL.",
    ],
    code:
      '#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int n = 5;\n    int *a = (int *)malloc(n * sizeof(int));   // uninitialised\n    if (a == NULL) return 1;\n    for (int i = 0; i < n; i++) a[i] = 7 * (i + 1);\n\n    int *z = (int *)calloc(3, sizeof(int));    // zero-filled\n    printf("calloc: %d %d %d\\n", z[0], z[1], z[2]);\n\n    int *bigger = (int *)realloc(a, 8 * sizeof(int));\n    if (bigger == NULL) { free(a); return 1; }\n    a = bigger;\n    for (int i = 5; i < 8; i++) a[i] = 7 * (i + 1);\n    for (int i = 0; i < 8; i++) printf("%d ", a[i]);\n    printf("\\n");\n\n    free(a);\n    free(z);\n    a = NULL;                                  // no dangling pointer\n    return 0;\n}',
    output: "calloc: 0 0 0\n7 14 21 28 35 42 49 56",
    trace: [
      "malloc reserves 5 ints on the heap; the loop fills them with 7, 14, 21, 28, 35.",
      "calloc reserves 3 ints that are guaranteed to be 0.",
      "realloc grows the block to 8 ints, keeping the first 5 values; the loop fills slots 5–7.",
      "Both blocks are freed and a is set to NULL so it can't be used by mistake.",
    ],
    mistake:
      "a = realloc(a, bigger); loses your only pointer to the original block if realloc fails and returns NULL. That leaks the old memory. Assign to a temporary first.",
    bestPractice:
      "Write sizeof *ptr instead of repeating the type (int *a = malloc(n * sizeof *a);), check every allocation for NULL, and free memory in the same function or module that owns it.",
  },
];

// Concept checks shown inside each chapter (also part of the daily question pool).
// Snippets without main() are wrapped in int main(void) { … } when run.
const handbookQuestions = [
  // Chapter 1
  { id: "cq1", chapter: 1, topic: "Variables & Data Types", code: 'int a = 5;\nfloat b = 2.5;\nprintf("%d %.1f", a, b);', answer: "5 2.5", options: ["5 2.5", "5 2.500000", "5.0 2.5", "5 2"], hint: "%.1f prints a real number with exactly one digit after the decimal point.", why: "%d prints the int 5; %.1f prints 2.5 with one decimal place.", level: 0 },
  { id: "cq2", chapter: 1, topic: "Variables & Data Types", code: "char c = 'A';\nprintf(\"%c %d\", c, c);", answer: "A 65", options: ["A 65", "A A", "65 A", "A 97"], hint: "A char is stored as a number (its ASCII code). %c shows the character, %d shows the number.", why: "'A' has ASCII code 65, so %c prints A and %d prints 65.", level: 0 },
  { id: "cq3", chapter: 1, topic: "Variables & Data Types", code: 'printf("Hello\\nC");', answer: "Hello\nC", options: ["Hello\nC", "Hello\\nC", "HelloC", "Hello C"], hint: "\\n inside a string is an escape sequence, not the two characters \\ and n.", why: "\\n is the newline escape, so C starts on a new line.", level: 0 },
  // Chapter 2
  { id: "cq4", chapter: 2, topic: "Operators & Expressions", code: 'printf("%d", 7 / 2 * 2);', answer: "6", options: ["6", "7", "3", "8"], hint: "Work left to right: 7 / 2 first, using integer division.", why: "7 / 2 is 3 (integer division), then 3 * 2 = 6.", level: 0 },
  { id: "cq5", chapter: 2, topic: "Operators & Expressions", code: 'printf("%.3f", 3.0 / 8 - 2);', answer: "-1.625", options: ["-1.625", "-2.000", "-1.000", "0.375"], hint: "3.0 is a double, so 3.0 / 8 is real division: 0.375.", why: "3.0 / 8 = 0.375 (a double), and 0.375 - 2 = -1.625.", level: 0 },
  { id: "cq6", chapter: 2, topic: "Operators & Expressions", code: 'int x = 2, y = 3, z = 3, k = 1;\nprintf("%d", 3 * x / y - z + k);', answer: "0", options: ["0", "-1", "1", "2"], hint: "* and / run first, left to right: (3 * 2) / 3.", why: "3 * 2 = 6, 6 / 3 = 2, 2 - 3 = -1, -1 + 1 = 0.", level: 0 },
  { id: "cq7", chapter: 2, topic: "Operators & Expressions", code: 'printf("%d", 17 % 5 + 2 * 3);', answer: "8", options: ["8", "9", "15", "2"], hint: "% and * both bind tighter than +.", why: "17 % 5 = 2 and 2 * 3 = 6, so 2 + 6 = 8.", level: 0 },
  // Chapter 3
  { id: "cq8", chapter: 3, topic: "Conditions & Switch", code: 'int a = 10;\nif (a = 11)\n    printf("I am 11");\nelse\n    printf("I am not 11");', answer: "I am 11", options: ["I am 11", "I am not 11", "Compile error", "Nothing is printed"], hint: "Look closely: is that = or ==?", why: "a = 11 assigns 11 to a; the value 11 is non-zero, so the condition is true.", level: 0, allowWarning: true },
  { id: "cq9", chapter: 3, topic: "Conditions & Switch", code: 'int n = 2;\nswitch (n) {\n    case 1: printf("one ");\n    case 2: printf("two ");\n    case 3: printf("three ");\n        break;\n    default: printf("other");\n}', answer: "two three", options: ["two three", "two", "two three other", "one two three"], hint: "Execution jumps to case 2 and keeps going until a break.", why: "There's no break after case 2, so execution falls through into case 3 and stops at its break.", level: 0 },
  { id: "cq10", chapter: 3, topic: "Conditions & Switch", code: 'int x = 0;\nif (x)\n    printf("yes");\nelse\n    printf("no");', answer: "no", options: ["no", "yes", "0", "Compile error"], hint: "In C, which number counts as false?", why: "0 is false and every non-zero value is true, so the else branch runs.", level: 0 },
  { id: "cq11", chapter: 3, topic: "Conditions & Switch", code: 'int a = 4, b = 9;\nprintf("%d", a > b ? a : b);', answer: "9", options: ["9", "4", "1", "0"], hint: "cond ? x : y gives x when cond is true, otherwise y.", why: "4 > 9 is false, so the ternary picks b, which is 9.", level: 0 },
  // Chapter 4
  { id: "cq12", chapter: 4, topic: "Loops", code: 'int i = 0;\ndo {\n    printf("%d", i);\n} while (i > 0);', answer: "0", options: ["0", "Nothing is printed", "Infinite zeros", "1"], hint: "A do-while checks its condition after the body.", why: "The body runs once (printing 0) before i > 0 is tested and found false.", level: 0 },
  { id: "cq13", chapter: 4, topic: "Loops", code: 'for (int i = 1; i <= 10; i++) {\n    if (i == 4) break;\n    printf("%d", i);\n}', answer: "123", options: ["123", "1234", "12345678910", "4"], hint: "break leaves the loop before the printf for i = 4 runs.", why: "1, 2 and 3 are printed; at i = 4 break exits the loop.", level: 0 },
  { id: "cq14", chapter: 4, topic: "Loops", code: 'int i = 5;\nprintf("%d ", i++);\nprintf("%d ", ++i);\nprintf("%d", i);', answer: "5 7 7", options: ["5 7 7", "6 7 7", "5 6 7", "6 6 6"], hint: "i++ gives the old value; ++i increments first.", why: "i++ prints 5 (i becomes 6); ++i makes i 7 and prints 7; then i is 7.", level: 1 },
  { id: "cq15", chapter: 4, topic: "Loops", code: 'int sum = 0;\nfor (int i = 1; i <= 5; i++) {\n    if (i % 2 == 0) continue;\n    sum += i;\n}\nprintf("%d", sum);', answer: "9", options: ["9", "15", "6", "5"], hint: "continue skips the even values of i.", why: "Only the odd values 1 + 3 + 5 are added: 9.", level: 0 },
  // Chapter 5
  { id: "cq16", chapter: 5, topic: "Functions & Recursion", code: '#include <stdio.h>\n\nvoid change(int x) {\n    x = 99;\n}\n\nint main(void) {\n    int a = 5;\n    change(a);\n    printf("%d", a);\n    return 0;\n}', answer: "5", options: ["5", "99", "0", "Compile error"], hint: "Does change() get a itself, or a copy of its value?", why: "C passes arguments by value; change() modifies its own copy, so a stays 5.", level: 0 },
  { id: "cq17", chapter: 5, topic: "Functions & Recursion", code: '#include <stdio.h>\n\nint f(int n) {\n    if (n == 0) return 0;\n    return n + f(n - 1);\n}\n\nint main(void) {\n    printf("%d", f(4));\n    return 0;\n}', answer: "10", options: ["10", "4", "24", "0"], hint: "f(4) = 4 + f(3) = 4 + 3 + f(2) …", why: "f adds 4 + 3 + 2 + 1 + 0 = 10 before reaching the base case.", level: 1 },
  { id: "cq18", chapter: 5, topic: "Functions & Recursion", code: '#include <stdio.h>\n\nint half(float x) {\n    return x / 2;\n}\n\nint main(void) {\n    printf("%d", half(7));\n    return 0;\n}', answer: "3", options: ["3", "3.5", "4", "3.500000"], hint: "The value returned is converted to the function's return type.", why: "x / 2 is 3.5, but half returns int, so the fraction is dropped: 3.", level: 1 },
  // Chapter 6
  { id: "cq19", chapter: 6, topic: "Pointers", code: 'int i = 10;\nint *p = &i;\n*p = *p + 5;\nprintf("%d", i);', answer: "15", options: ["15", "10", "5", "an address"], hint: "*p is i itself.", why: "p points at i, so *p = *p + 5 changes i to 15.", level: 0 },
  { id: "cq20", chapter: 6, topic: "Pointers", code: 'int x = 3;\nint *p = &x;\nint **q = &p;\n**q = 8;\nprintf("%d %d", x, *p);', answer: "8 8", options: ["8 8", "3 8", "8 3", "3 3"], hint: "Follow two arrows: q → p → x.", why: "**q reaches x through p, so x becomes 8, and *p is x.", level: 1 },
  { id: "cq21", chapter: 6, topic: "Pointers", code: '#include <stdio.h>\n\nvoid f(int *p) {\n    *p = 20;\n}\n\nint main(void) {\n    int a = 10;\n    f(&a);\n    printf("%d", a);\n    return 0;\n}', answer: "20", options: ["20", "10", "0", "Compile error"], hint: "f receives the address of a.", why: "Through the pointer, f writes 20 into a itself (call by reference).", level: 0 },
  // Chapter 7
  { id: "cq22", chapter: 7, topic: "Arrays", code: 'int a[5] = {1, 2, 3};\nprintf("%d %d", a[2], a[4]);', answer: "3 0", options: ["3 0", "3 garbage", "2 0", "3 3"], hint: "Elements without an initial value in a partly initialised array become 0.", why: "a is {1, 2, 3, 0, 0}: a[2] is 3 and a[4] is 0.", level: 0 },
  { id: "cq23", chapter: 7, topic: "Arrays", code: 'int s[4] = {10, 20, 30, 40};\nprintf("%d", *(s + 3));', answer: "40", options: ["40", "30", "13", "an address"], hint: "*(s + i) is the same as s[i].", why: "*(s + 3) is s[3], the fourth element: 40.", level: 0 },
  { id: "cq24", chapter: 7, topic: "Arrays", code: 'int a[] = {5, 10, 15};\nint *p = a;\np++;\nprintf("%d", *p + 1);', answer: "11", options: ["11", "6", "15", "16"], hint: "p++ moves to the next element; then *p + 1 adds 1 to that value.", why: "After p++, p points at a[1] = 10, and 10 + 1 = 11.", level: 1 },
  { id: "cq25", chapter: 7, topic: "Arrays", code: 'int m[2][3] = {{1, 2, 3}, {4, 5, 6}};\nprintf("%d", m[1][0] + m[0][2]);', answer: "7", options: ["7", "5", "6", "9"], hint: "m[row][column], counting from 0.", why: "m[1][0] is 4 and m[0][2] is 3, so the sum is 7.", level: 0 },
  // Chapter 8
  { id: "cq26", chapter: 8, topic: "Strings", code: 'char s[] = "hello";\nprintf("%zu %zu", strlen(s), sizeof(s));', answer: "5 6", options: ["5 6", "5 5", "6 6", "6 5"], hint: "sizeof counts the hidden '\\0' too; strlen doesn't.", why: "strlen counts 5 letters; the array holds 6 bytes including '\\0'.", level: 0 },
  { id: "cq27", chapter: 8, topic: "Strings", code: "char s[10] = \"code\";\ns[2] = '\\0';\nprintf(\"%s\", s);", answer: "co", options: ["co", "code", "coe", "c"], hint: "printf with %s stops at the first '\\0'.", why: "Putting '\\0' at index 2 ends the string after \"co\".", level: 1 },
  { id: "cq28", chapter: 8, topic: "Strings", code: 'printf("%d", strcmp("abc", "abd") < 0);', answer: "1", options: ["1", "0", "-1", "Compile error"], hint: "strcmp returns a negative number when the first string comes first in dictionary order.", why: "'c' < 'd', so strcmp is negative and the comparison < 0 gives 1.", level: 1 },
  { id: "cq29", chapter: 8, topic: "Strings", code: 'char name[] = "C Daily";\nprintf("%c%c", name[0], name[2]);', answer: "CD", options: ["CD", "C ", "Ca", "CDa"], hint: "Index 1 is the space.", why: "name[0] is 'C' and name[2] is 'D'.", level: 0 },
  // Chapter 9
  { id: "cq30", chapter: 9, topic: "Structures", code: '#include <stdio.h>\n\nstruct Point {\n    int x, y;\n};\n\nint main(void) {\n    struct Point p = {3, 4};\n    struct Point *q = &p;\n    q->x = 10;\n    printf("%d %d", p.x, (*q).y);\n    return 0;\n}', answer: "10 4", options: ["10 4", "3 4", "10 10", "3 10"], hint: "q->x and p.x are the same member.", why: "q points at p, so q->x = 10 changes p.x; (*q).y is p.y, 4.", level: 1 },
  { id: "cq31", chapter: 9, topic: "Structures", code: '#include <stdio.h>\n\ntypedef struct {\n    int v;\n} Box;\n\nvoid bump(Box b) {\n    b.v++;\n}\n\nint main(void) {\n    Box b = {1};\n    bump(b);\n    Box c = b;\n    c.v = 9;\n    printf("%d %d", b.v, c.v);\n    return 0;\n}', answer: "1 9", options: ["1 9", "2 9", "9 9", "2 2"], hint: "Both passing a struct and assigning a struct make copies.", why: "bump changes its copy, so b.v stays 1; c is a separate copy set to 9.", level: 1 },
  // Chapter 10
  { id: "cq32", chapter: 10, topic: "File I/O", code: 'FILE *fp = fopen("nope.txt", "r");\nprintf("%s", fp == NULL ? "NULL" : "opened");', answer: "NULL", options: ["NULL", "opened", "Compile error", "nope.txt"], hint: "What does fopen return in \"r\" mode when the file doesn't exist?", why: "Opening a missing file for reading fails, and fopen returns NULL.", level: 0 },
  { id: "cq33", chapter: 10, topic: "File I/O", code: 'FILE *fp = fopen("t.txt", "w");\nfprintf(fp, "42 7");\nfclose(fp);\nfp = fopen("t.txt", "r");\nint a, b;\nfscanf(fp, "%d %d", &a, &b);\nfclose(fp);\nprintf("%d", a - b);', answer: "35", options: ["35", "42", "49", "0"], hint: "fscanf reads the two numbers that fprintf wrote.", why: "The file contains 42 and 7, so a - b = 35.", level: 1 },
  { id: "cq34", chapter: 10, topic: "File I/O", code: 'FILE *fp = fopen("log.txt", "w");\nfputs("ab", fp);\nfclose(fp);\nfp = fopen("log.txt", "a");\nfputs("cd", fp);\nfclose(fp);\nchar buf[10];\nfp = fopen("log.txt", "r");\nfgets(buf, 10, fp);\nfclose(fp);\nprintf("%s", buf);', answer: "abcd", options: ["abcd", "cd", "ab", "cdab"], hint: "\"a\" mode keeps the existing contents and writes at the end.", why: "\"w\" writes ab, then \"a\" appends cd, so the file holds abcd.", level: 1 },
  // Chapter 11
  { id: "cq35", chapter: 11, topic: "Dynamic Memory", code: 'int *p = calloc(4, sizeof(int));\nprintf("%d", p[0] + p[3]);\nfree(p);', answer: "0", options: ["0", "garbage", "4", "Compile error"], hint: "calloc, unlike malloc, initialises the memory.", why: "calloc fills every byte with zero, so both elements are 0.", level: 1 },
  { id: "cq36", chapter: 11, topic: "Dynamic Memory", code: 'int *p = malloc(3 * sizeof(int));\nfor (int i = 0; i < 3; i++)\n    p[i] = i * i;\np = realloc(p, 5 * sizeof(int));\np[4] = 9;\nprintf("%d %d", p[2], p[4]);\nfree(p);', answer: "4 9", options: ["4 9", "0 9", "2 9", "4 0"], hint: "realloc keeps the values that were already in the block.", why: "p[2] was set to 2 * 2 = 4 before realloc and survives it; p[4] is set to 9.", level: 1 },
];
