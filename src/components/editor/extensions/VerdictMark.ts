import { Mark, mergeAttributes } from '@tiptap/core';

export type VerdictType = 'true' | 'false' | 'opinion' | 'applied' | 'ignored';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    verdictMark: {
      setVerdict: (verdict: VerdictType) => ReturnType;
      unsetVerdict: () => ReturnType;
    };
  }
}

export const VerdictMark = Mark.create({
  name: 'verdictMark',

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  addAttributes() {
    return {
      verdict: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-verdict'),
        renderHTML: (attributes) => {
          if (!attributes.verdict) {
            return {};
          }
          return {
            'data-verdict': attributes.verdict,
          };
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'span[data-verdict]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const verdict = HTMLAttributes['data-verdict'] as VerdictType;
    const className = getVerdictClassName(verdict);

    return [
      'span',
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        class: className,
      }),
      0,
    ];
  },

  addCommands() {
    return {
      setVerdict:
        (verdict: VerdictType) =>
        ({ commands }) => {
          return commands.setMark(this.name, { verdict });
        },
      unsetVerdict:
        () =>
        ({ commands }) => {
          return commands.unsetMark(this.name);
        },
    };
  },
});

function getVerdictClassName(verdict: VerdictType): string {
  switch (verdict) {
    case 'true':
      return 'verdict-true';
    case 'false':
      return 'verdict-false';
    case 'opinion':
      return 'verdict-opinion';
    case 'applied':
      return 'verdict-applied';
    case 'ignored':
      return 'verdict-ignored';
    default:
      return '';
  }
}
