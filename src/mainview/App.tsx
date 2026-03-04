import { useCallback, useMemo, useRef, useState } from "react";

const englishRows = [
  "`1234567890-=",
  "qwertyuiop[]\\",
  "asdfghjkl;'",
  "zxcvbnm,./",
  "~!@#$%^&*()_+",
  "QWERTYUIOP{}",
  'ASDFGHJKL:"',
  "ZXCVBNM<>?",
];

const ukrainianRows = [
  "ґ1234567890-=",
  "йцукенгшщзхї'",
  "фівапролджє",
  "ячсмитьбю.",
  'Ґ!"№;%:?*()_+',
  "ЙЦУКЕНГШЩЗХЇ",
  "ФІВАПРОЛДЖЄ",
  "ЯЧСМИТЬБЮ,",
];

const createCharMaps = () => {
  const enToUa = new Map<string, string>();
  const uaToEn = new Map<string, string>();

  for (let rowIndex = 0; rowIndex < englishRows.length; rowIndex += 1) {
    const englishRow = englishRows[rowIndex];
    const ukrainianRow = ukrainianRows[rowIndex];

    for (let columnIndex = 0; columnIndex < englishRow.length; columnIndex += 1) {
      const englishChar = englishRow[columnIndex];
      const ukrainianChar = ukrainianRow[columnIndex];
      enToUa.set(englishChar, ukrainianChar);
      uaToEn.set(ukrainianChar, englishChar);
    }
  }

  return {
    enToUa,
    uaToEn,
  };
};

const { enToUa, uaToEn } = createCharMaps();

const latinPattern = /^[A-Za-z]$/;
const ukrainianPattern = /^[А-ЩЬЮЯЄІЇҐа-щьюяєіїґ]$/;

const translateSegment = (input: string) => {
  let enScore = 0;
  let uaScore = 0;

  for (const char of input) {
    const hasEn = enToUa.has(char);
    const hasUa = uaToEn.has(char);

    if (hasEn && hasUa === false) {
      enScore += 1;
      continue;
    }

    if (hasUa && hasEn === false) {
      uaScore += 1;
      continue;
    }

    if (hasEn && hasUa) {
      if (latinPattern.test(char)) {
        enScore += 1;
        continue;
      }

      if (ukrainianPattern.test(char)) {
        uaScore += 1;
      }
    }
  }

  const activeMap = uaScore > enScore ? uaToEn : enToUa;
  let output = "";

  for (const char of input) {
    const mappedChar = activeMap.get(char);

    if (mappedChar === undefined) {
      output += char;
      continue;
    }

    output += mappedChar;
  }

  return output;
};

const translateText = (input: string) => {
  let output = "";
  let segment = "";

  for (const char of input) {
    if (char === "\n") {
      output += translateSegment(segment);
      output += "\n";
      segment = "";
      continue;
    }

    segment += char;
  }

  output += translateSegment(segment);
  return output;
};

const getErrorMessage = (error: unknown) => {
  if (error instanceof Error) {
    return error.message;
  }

  return "Clipboard access failed";
};

const App = () => {
  const [input, setInput] = useState("Еру йгшсл икщцт ащч огьзі щмук еру дфян вщп");
  const [status, setStatus] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const outputRef = useRef<HTMLTextAreaElement>(null);
  const output = useMemo(() => translateText(input), [input]);

  const copyOutput = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(output);
      setStatus("Output copied");
      return;
    } catch (error) {
      const outputElement = outputRef.current;

      if (outputElement === null) {
        setStatus(`Copy failed: ${getErrorMessage(error)}`);
        return;
      }

      outputElement.focus();
      outputElement.select();

      const copied = document.execCommand("copy");

      if (copied) {
        setStatus("Output copied");
        return;
      }

      setStatus(`Copy failed: ${getErrorMessage(error)}`);
    }
  }, [output]);

  const pasteIntoInput = useCallback(async () => {
    try {
      const value = await navigator.clipboard.readText();
      setInput(value);
      setStatus("Input replaced from clipboard");
      return;
    } catch (error) {
      const inputElement = inputRef.current;

      if (inputElement === null) {
        setStatus(`Paste failed: ${getErrorMessage(error)}`);
        return;
      }

      inputElement.focus();
      const pasted = document.execCommand("paste");

      if (pasted) {
        setStatus("Input replaced from clipboard");
        return;
      }

      setStatus(`Paste failed: ${getErrorMessage(error)}`);
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <main className="mx-auto flex max-w-5xl flex-col gap-8 px-5 py-10">
        <header className="space-y-2">
          <h1 className="text-3xl font-semibold sm:text-4xl">Layout Translator</h1>
          <p className="text-slate-300">
            Translates text by key position between English QWERTY and Ukrainian layouts.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm hover:border-cyan-500"
              onClick={() => {
                void pasteIntoInput();
              }}
              type="button"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path d="M9 4h6m-6 0a2 2 0 0 0-2 2v1m8-3a2 2 0 0 1 2 2v1M7 7h10m-10 0a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2m-8 5h6m-6 4h6" />
              </svg>
              <span>Paste input</span>
              <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                Cmd/Ctrl+V
              </span>
            </button>

            <button
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm hover:border-cyan-500"
              onClick={() => {
                void copyOutput();
              }}
              type="button"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <rect height="12" rx="2" width="10" x="9" y="9" />
                <path d="M15 9V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h4" />
              </svg>
              <span>Copy output</span>
              <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                Cmd/Ctrl+C
              </span>
            </button>
          </div>

          <p className="text-sm text-slate-400">{status}</p>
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
              ref={inputRef}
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
              ref={outputRef}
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
