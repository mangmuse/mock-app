import { Mark, mergeAttributes } from '@tiptap/core';

export type VerdictType = 'true' | 'false' | 'opinion' | 'applied' | 'ignored';
export type ActiveStyle = 'shadow' | 'border-pulse' | 'scale' | 'glow';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    verdictMark: {
      setVerdict: (verdict: VerdictType, isActive?: boolean) => ReturnType;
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
      isActive: {
        default: false,
        parseHTML: (element) => element.getAttribute('data-active') === 'true',
        renderHTML: (attributes) => {
          if (!attributes.isActive) {
            return {};
          }
          return {
            'data-active': 'true',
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
    const isActive = HTMLAttributes['data-active'] === 'true';
    const className = getVerdictClassName(verdict, isActive);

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
        (verdict: VerdictType, isActive: boolean = false) =>
        ({ commands }) => {
          return commands.setMark(this.name, { verdict, isActive });
        },
      unsetVerdict:
        () =>
        ({ commands }) => {
          return commands.unsetMark(this.name);
        },
    };
  },
});

function getVerdictClassName(verdict: VerdictType, isActive: boolean): string {
  const baseClass = getBaseVerdictClass(verdict);
  if (!isActive) return baseClass;

  // Default to shadow style, will be updated by useEffect in FactCheckEditor
  return `${baseClass} verdict-active verdict-active-shadow`;
}

function getBaseVerdictClass(verdict: VerdictType): string {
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
