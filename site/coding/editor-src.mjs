import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { sql } from "@codemirror/lang-sql";
import { bracketMatching, indentOnInput } from "@codemirror/language";
import { Compartment, EditorState } from "@codemirror/state";
import { oneDark } from "@codemirror/theme-one-dark";
import { drawSelection, EditorView, keymap, lineNumbers } from "@codemirror/view";

const MAX_CHARS = 8000;
const languageSupport = {
  javascript: () => javascript(),
  python: () => python(),
  sql: () => sql()
};

function mountCodeEditor(host, options = {}) {
  const language = new Compartment();
  const readOnly = new Compartment();
  const languageId = languageSupport[options.language] ? options.language : "javascript";
  const contentAttributes = { "aria-label": "Your code" };
  if (options.describedBy) contentAttributes["aria-describedby"] = options.describedBy;
  const view = new EditorView({
    parent: host,
    state: EditorState.create({
      doc: String(options.value || "").slice(0, MAX_CHARS),
      extensions: [
        lineNumbers(),
        history(),
        drawSelection(),
        indentOnInput(),
        bracketMatching(),
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        oneDark,
        language.of(languageSupport[languageId]()),
        readOnly.of(EditorState.readOnly.of(false)),
        EditorState.transactionFilter.of(transaction => {
          if (!transaction.docChanged || transaction.newDoc.length <= MAX_CHARS) return transaction;
          return [];
        }),
        EditorView.contentAttributes.of(contentAttributes),
        EditorView.updateListener.of(update => {
          if (update.docChanged && options.onChange) options.onChange(view.state.doc.toString());
        }),
        EditorView.theme({
          "&": { backgroundColor: "#161514", color: "#fffefb" },
          ".cm-scroller": { fontFamily: "inherit", lineHeight: "1.55" },
          ".cm-content": { caretColor: "#ffda57", padding: "0.75rem 0", minHeight: "8rem" },
          ".cm-gutters": { backgroundColor: "#161514", color: "#b5d1ff", borderRight: "1px solid #514b42" },
          ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "transparent" },
          "&.cm-focused": { outline: "3px solid #ffda57", outlineOffset: "-3px" }
        }, { dark: true })
      ]
    })
  });

  return {
    getValue() {
      return view.state.doc.toString();
    },
    setValue(text) {
      const insert = String(text).slice(0, MAX_CHARS);
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert } });
    },
    insert(text) {
      const range = view.state.selection.main;
      const room = MAX_CHARS - (view.state.doc.length - (range.to - range.from));
      const insert = String(text).slice(0, Math.max(0, room));
      view.dispatch({
        changes: { from: range.from, to: range.to, insert },
        selection: { anchor: range.from + insert.length }
      });
      return String(text).length > insert.length;
    },
    setReadOnly(locked) {
      view.dispatch({ effects: readOnly.reconfigure(EditorState.readOnly.of(Boolean(locked))) });
    },
    focus() {
      view.focus();
    },
    selectAll() {
      view.dispatch({ selection: { anchor: 0, head: view.state.doc.length } });
      view.focus();
    },
    destroy() {
      view.destroy();
    }
  };
}

globalThis.mountCodeEditor = mountCodeEditor;
