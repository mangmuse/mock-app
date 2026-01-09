import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import {
  useEffect,
  useCallback,
  useImperativeHandle,
  forwardRef,
} from 'react';
import { VerdictMark, type VerdictType } from './extensions/VerdictMark';
import type { Sentence, Claim } from '@/types/factcheck';

export interface FactCheckEditorHandle {
  replaceText: (
    startIndex: number,
    endIndex: number,
    newText: string
  ) => { newEndIndex: number };
  scrollToSentence: (index: number) => void;
}

interface FactCheckEditorProps {
  content: string;
  onContentChange: (text: string) => void;
  sentences?: Sentence[];
  disabled?: boolean;
  onSentenceClick?: (index: number) => void;
  activeSentenceIndex?: number | null;
}

export const FactCheckEditor = forwardRef<
  FactCheckEditorHandle,
  FactCheckEditorProps
>(({
  content,
  onContentChange,
  sentences,
  disabled,
  onSentenceClick,
  activeSentenceIndex,
}, ref) => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        bulletList: false,
        orderedList: false,
        blockquote: false,
        codeBlock: false,
        horizontalRule: false,
      }),
      VerdictMark,
      Placeholder.configure({
        placeholder: '팩트체크할 텍스트를 입력하거나 붙여넣기 하세요...',
      }),
    ],
    content: content ? `<p>${content}</p>` : '',
    editable: !disabled,
    onUpdate: ({ editor }) => {
      const text = editor.getText();
      onContentChange(text);
    },
  });

  // Expose methods to parent via ref
  useImperativeHandle(
    ref,
    () => ({
      replaceText: (startIndex: number, endIndex: number, newText: string) => {
        if (!editor) return { newEndIndex: endIndex };

        const from = startIndex + 1;
        const to = endIndex + 1;

        editor
          .chain()
          .focus()
          .setTextSelection({ from, to })
          .deleteSelection()
          .insertContent(newText)
          .run();

        const newEndIndex = startIndex + newText.length;
        return { newEndIndex };
      },
      scrollToSentence: (index: number) => {
        if (!editor || !sentences || !sentences[index]) return;

        const sentence = sentences[index];
        const from = sentence.startIndex + 1;

        // Set selection to scroll into view
        editor.chain().focus().setTextSelection(from).run();

        // Find the DOM element and scroll it into view
        const { view } = editor;
        const coords = view.coordsAtPos(from);
        const editorElement = view.dom.closest('.factcheck-editor');

        if (editorElement && coords) {
          const editorRect = editorElement.getBoundingClientRect();
          const scrollTop =
            coords.top - editorRect.top + editorElement.scrollTop - 100;
          editorElement.scrollTo({ top: scrollTop, behavior: 'smooth' });
        }
      },
    }),
    [editor, sentences]
  );

  // Update content when prop changes
  useEffect(() => {
    if (editor && content !== editor.getText()) {
      editor.commands.setContent(content ? `<p>${content}</p>` : '');
    }
  }, [content, editor]);

  // Update editable state
  useEffect(() => {
    if (editor) {
      editor.setEditable(!disabled);
    }
  }, [disabled, editor]);

  // Apply highlights based on sentences and activeSentenceIndex
  const applyHighlights = useCallback(() => {
    if (!editor || !sentences || sentences.length === 0) {
      // Clear all marks if no sentences
      if (editor) {
        editor.commands.selectAll();
        editor.commands.unsetVerdict();
        editor.commands.setTextSelection(0);
      }
      return;
    }

    const text = editor.getText();

    // Clear existing marks first
    editor.commands.selectAll();
    editor.commands.unsetVerdict();
    editor.commands.setTextSelection(0);

    // Apply verdict marks to each sentence
    sentences.forEach((sentence, index) => {
      const { startIndex, endIndex } = sentence;

      const from = startIndex + 1;
      const to = endIndex + 1;

      if (from >= 0 && to <= text.length + 1) {
        let verdict: VerdictType;

        if (sentence.type === 'opinion') {
          verdict = 'opinion';
        } else {
          const claim = sentence as Claim;
          if (claim.status === 'ignored') {
            verdict = 'ignored';
          } else if (claim.status === 'applied') {
            verdict = 'applied';
          } else {
            verdict = claim.verdict === 'TRUE' ? 'true' : 'false';
          }
        }

        const isActive = activeSentenceIndex === index;
        editor.chain().setTextSelection({ from, to }).setVerdict(verdict, isActive).run();
      }
    });

    // Reset selection to end
    editor.commands.setTextSelection(editor.state.doc.content.size);
  }, [editor, sentences, activeSentenceIndex]);

  // Apply highlights when sentences or activeSentenceIndex change
  useEffect(() => {
    applyHighlights();
  }, [applyHighlights]);

  // Handle click on highlighted text
  useEffect(() => {
    if (!editor || !onSentenceClick || !sentences) return;

    const handleClick = () => {
      const { from } = editor.state.selection;
      const pos = from - 1;

      const clickedIndex = sentences.findIndex(
        (s) => pos >= s.startIndex && pos <= s.endIndex
      );

      if (clickedIndex !== -1) {
        onSentenceClick(clickedIndex);
      }
    };

    editor.on('selectionUpdate', handleClick);
    return () => {
      editor.off('selectionUpdate', handleClick);
    };
  }, [editor, sentences, onSentenceClick]);

  return (
    <EditorContent
      editor={editor}
      className="factcheck-editor h-full w-full overflow-auto"
    />
  );
});

FactCheckEditor.displayName = 'FactCheckEditor';
