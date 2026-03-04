import { useMemo, useState } from "react";

const englishRows = [
  "qwertyuiop[]\\",
  "asdfghjkl;'",
  "zxcvbnm,./",
  "QWERTYUIOP{}|",
  'ASDFGHJKL:"',
  "ZXCVBNM<>?",
];

const ukrainianRows = [
  "йцукенгшщзхїґ",
  "фівапролджє",
  "ячсмитьбю.",
  "ЙЦУКЕНГШЩЗХЇҐ",
  "ФІВАПРОЛДЖЄ",
  "ЯЧСМИТЬБЮ,",
];

const createCharMap = () => {
  const charMap = new Map<string, string>();

  for (let rowIndex = 0; rowIndex < englishRows.length; rowIndex += 1) {
    const englishRow = englishRows[rowIndex];
    const ukrainianRow = ukrainianRows[rowIndex];

    for (let columnIndex = 0; columnIndex < englishRow.length; columnIndex += 1) {
      const englishChar = englishRow[columnIndex];
      const ukrainianChar = ukrainianRow[columnIndex];
      charMap.set(englishChar, ukrainianChar);
      charMap.set(ukrainianChar, englishChar);
    }
  }

  return charMap;
};

const charMap = createCharMap();

const translateText = (input: string) => {
  let output = "";

  for (const char of input) {
    const mappedChar = charMap.get(char);

    if (mappedChar === undefined) {
      output += char;
      continue;
    }

    output += mappedChar;
  }

  return output;
};

const App = () => {
  const [input, setInput] = useState("Еру йгшсл икщцт ащч огьзі щмук еру дфян вщп");
  const output = useMemo(() => translateText(input), [input]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <main className="mx-auto flex max-w-5xl flex-col gap-8 px-5 py-10">
        <header className="space-y-2">
          <h1 className="text-3xl font-semibold sm:text-4xl">Layout Translator</h1>
          <p className="text-slate-300">
            Translates text by key position between English QWERTY and Ukrainian layouts.
          </p>
        </header>

        <section className="grid gap-6 md:grid-cols-2">
          <article className="space-y-2">
            <label className="block text-sm font-medium text-slate-300" htmlFor="input-text">
              Input
            </label>
            <textarea
              className="h-72 w-full rounded-xl border border-slate-700 bg-slate-900 p-4 text-base outline-none ring-cyan-500 transition focus:ring"
              id="input-text"
              onChange={(event) => setInput(event.target.value)}
              placeholder="Type in English or Ukrainian..."
              spellCheck={false}
              value={input}
            />
          </article>

          <article className="space-y-2">
            <label className="block text-sm font-medium text-slate-300" htmlFor="output-text">
              Output
            </label>
            <textarea
              className="h-72 w-full rounded-xl border border-slate-700 bg-slate-900 p-4 text-base outline-none"
              id="output-text"
              readOnly
              spellCheck={false}
              value={output}
            />
          </article>
        </section>
      </main>
    </div>
  );
};

export default App;
