import type { RecordedAction, RecordedActionType } from './automation-types';

const uuidv4 = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return (crypto as any).randomUUID() as string;
  }
  return `nika_${Date.now()}_${Math.random().toString(16).slice(2)}`;
};

export function generateSelector(element: Element): {
  css: string;
  xpath: string;
  nth: number;
  text?: string;
} {
  const cssEscape = (value: string) => {
    try {
      return (CSS as any).escape(value);
    } catch {
      return value.replace(/([ #;?%&,.+*~\':!^$\[\]()=>|\/@])/g, '\\$1');
    }
  };

  const xpath = (() => {
    const parts: string[] = [];
    let current: Element | null = element;

    while (current && current.nodeType === 1 && current !== document.documentElement) {
      const tag = current.tagName.toLowerCase();
      const siblings = current.parentElement
        ? Array.from(current.parentElement.children).filter((c) => c.tagName === current!.tagName)
        : [];
      const idx = siblings.length > 1 ? siblings.indexOf(current) + 1 : 1;
      parts.unshift(siblings.length > 1 ? `${tag}[${idx}]` : tag);
      current = current.parentElement;
    }

    return '/' + parts.join('/');
  })();

  const css = (() => {
    const byId = (element as HTMLElement).id;
    if (byId) {
      const sel = `#${cssEscape(byId)}`;
      try {
        if (document.querySelectorAll(sel).length === 1) return sel;
      } catch {
        // ignore
      }
    }

    const attrPriority = ['data-testid', 'data-test', 'data-qa', 'aria-label', 'name', 'role'];
    for (const attr of attrPriority) {
      const val = element.getAttribute(attr);
      if (!val) continue;
      const sel = `${element.tagName.toLowerCase()}[${attr}="${val.replace(/"/g, '\\"')}"]`;
      try {
        if (document.querySelectorAll(sel).length === 1) return sel;
      } catch {
        // ignore
      }
    }

    const segments: string[] = [];
    let current: Element | null = element;

    while (current && current.nodeType === 1 && current !== document.body) {
      let segment = current.tagName.toLowerCase();

      const classList = Array.from(current.classList).filter((c) => !c.startsWith('css-') && !c.includes(':'));
      if (classList.length) {
        segment += '.' + classList.slice(0, 3).map(cssEscape).join('.');
      }

      const parent = current.parentElement;
      if (parent) {
        const siblings = Array.from(parent.children).filter((c) => c.tagName === current!.tagName);
        if (siblings.length > 1) {
          const idx = siblings.indexOf(current) + 1;
          segment += `:nth-of-type(${idx})`;
        }
      }

      segments.unshift(segment);

      const sel = segments.join(' > ');
      try {
        if (document.querySelectorAll(sel).length === 1) return sel;
      } catch {
        // ignore
      }

      current = current.parentElement;
    }

    return segments.join(' > ');
  })();

  const nth = (() => {
    const parent = element.parentElement;
    if (!parent) return 1;
    const siblings = Array.from(parent.children).filter((c) => c.tagName === element.tagName);
    if (siblings.length <= 1) return 1;
    return siblings.indexOf(element) + 1;
  })();

  return {
    css,
    xpath,
    nth,
    text: (element as HTMLElement).innerText?.slice(0, 120),
  };
}

export function findElementBySelector(css: string, xpath: string): Element | null {
  if (css) {
    try {
      const el = document.querySelector(css);
      if (el) return el;
    } catch {
      // ignore
    }
  }

  if (xpath) {
    try {
      const result = document.evaluate(xpath, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null);
      return result.singleNodeValue as Element | null;
    } catch {
      return null;
    }
  }

  return null;
}

export interface ActionRecorderOptions {
  scrollThrottleMs?: number;
  waitGapThresholdMs?: number;
  onAction?: (action: RecordedAction) => void;
}

export function createActionRecorder(options: ActionRecorderOptions = {}) {
  const scrollThrottleMs = options.scrollThrottleMs ?? 500;
  const waitGapThresholdMs = options.waitGapThresholdMs ?? 1500;

  const actions: RecordedAction[] = [];
  let started = false;
  let lastEventAt: number | null = null;

  const emit = (action: Omit<RecordedAction, 'id'>) => {
    const timestamp = action.timestamp ?? Date.now();

    if (lastEventAt && timestamp - lastEventAt > waitGapThresholdMs) {
      const waitAction: RecordedAction = {
        id: uuidv4(),
        type: 'wait',
        timestamp: lastEventAt + 1,
        waitTime: timestamp - lastEventAt,
      };
      actions.push(waitAction);
      options.onAction?.(waitAction);
    }

    const full: RecordedAction = {
      id: uuidv4(),
      ...action,
      timestamp,
    };

    // typing is noisy; coalesce consecutive type events on same target.
    const last = actions[actions.length - 1];
    if (
      full.type === 'type' &&
      last?.type === 'type' &&
      full.target?.selector &&
      last.target?.selector === full.target.selector &&
      full.timestamp - last.timestamp < 600
    ) {
      last.value = full.value;
      last.timestamp = full.timestamp;
      lastEventAt = full.timestamp;
      options.onAction?.(last);
      return;
    }

    actions.push(full);
    lastEventAt = timestamp;
    options.onAction?.(full);
  };

  const isTextInput = (el: Element) => {
    if (!(el instanceof HTMLElement)) return false;
    const tag = el.tagName.toLowerCase();
    if (tag === 'textarea') return true;
    if (tag === 'input') {
      const type = (el as HTMLInputElement).type;
      return !['checkbox', 'radio', 'button', 'submit', 'reset', 'file'].includes(type);
    }
    return (el as any).isContentEditable === true;
  };

  let lastScrollAt = 0;

  const onClick = (e: MouseEvent) => {
    const target = e.target as Element | null;
    if (!target) return;

    const sel = generateSelector(target);
    emit({
      type: 'click',
      timestamp: Date.now(),
      target: {
        selector: sel.css,
        xpath: sel.xpath,
        text: sel.text,
        coordinates: { x: e.clientX, y: e.clientY },
      },
    });
  };

  const onInput = (e: Event) => {
    const target = e.target as Element | null;
    if (!target || !isTextInput(target)) return;

    const sel = generateSelector(target);
    const value = (target as any).value ?? (target as HTMLElement).innerText ?? '';

    emit({
      type: 'type',
      timestamp: Date.now(),
      target: { selector: sel.css, xpath: sel.xpath },
      value: String(value),
    });
  };

  const onSubmit = (e: Event) => {
    const target = e.target as Element | null;
    if (!target) return;

    const sel = generateSelector(target);
    emit({
      type: 'submit',
      timestamp: Date.now(),
      target: { selector: sel.css, xpath: sel.xpath },
    });
  };

  const onScroll = () => {
    const now = Date.now();
    if (now - lastScrollAt < scrollThrottleMs) return;
    lastScrollAt = now;

    emit({
      type: 'scroll',
      timestamp: now,
      scrollX: window.scrollX,
      scrollY: window.scrollY,
    });
  };

  const start = () => {
    if (started) return;
    started = true;
    document.addEventListener('click', onClick, true);
    document.addEventListener('input', onInput, true);
    document.addEventListener('change', onInput, true);
    document.addEventListener('submit', onSubmit, true);
    window.addEventListener('scroll', onScroll, true);
  };

  const stop = () => {
    if (!started) return;
    started = false;
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('input', onInput, true);
    document.removeEventListener('change', onInput, true);
    document.removeEventListener('submit', onSubmit, true);
    window.removeEventListener('scroll', onScroll, true);
  };

  const clear = () => {
    actions.splice(0, actions.length);
    lastEventAt = null;
  };

  return {
    start,
    stop,
    clear,
    getActions: () => [...actions],
    emit,
  };
}

export function isRecordedActionType(value: string): value is RecordedActionType {
  return [
    'click',
    'type',
    'navigate',
    'wait',
    'scroll',
    'submit',
    'select',
    'hover',
    'screenshot',
  ].includes(value);
}
