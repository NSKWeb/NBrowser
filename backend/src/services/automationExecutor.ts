import type { ElementHandle, Frame, Page } from 'puppeteer';
import type { PlaybackOptions, RecordedAction, RecordedActionTarget } from '../types/automation.js';

type PageOrFrame = Page | Frame;

const DEFAULT_TIMEOUT = 30_000;

function nowMs() {
  return Date.now();
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function splitFrameSelectorChain(selector: string): { frameSelectors: string[]; elementSelector: string } {
  const parts = selector
    .split('>>')
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length <= 1) {
    return { frameSelectors: [], elementSelector: selector.trim() };
  }

  return {
    frameSelectors: parts.slice(0, -1),
    elementSelector: parts[parts.length - 1],
  };
}

async function resolveFrame(page: Page, frameSelectors: string[], timeout: number): Promise<PageOrFrame> {
  let current: PageOrFrame = page;

  for (const frameSelector of frameSelectors) {
    const handle = await (current as any).waitForSelector(frameSelector, { timeout });
    if (!handle) {
      throw new Error(`Iframe not found: ${frameSelector}`);
    }
    const frame = await handle.contentFrame();
    if (!frame) {
      throw new Error(`Selector is not an iframe/frame element: ${frameSelector}`);
    }
    current = frame;
  }

  return current;
}

async function waitForXPathHandle(context: PageOrFrame, xpath: string, timeout: number): Promise<ElementHandle<Element>> {
  const start = nowMs();

  while (nowMs() - start < timeout) {
    const handles = await context.$x(xpath);
    if (handles.length > 0) return handles[0] as ElementHandle<Element>;
    await sleep(200);
  }

  throw new Error(`Timeout waiting for XPath: ${xpath}`);
}

async function findElement(
  page: Page,
  target: RecordedActionTarget,
  timeout: number
): Promise<{ context: PageOrFrame; handle?: ElementHandle<Element> } | { context: PageOrFrame; handle?: undefined }> {
  const selector = target.selector?.trim();
  const xpath = target.xpath?.trim();

  if (!selector && !xpath) {
    return { context: page, handle: undefined };
  }

  if (selector) {
    const { frameSelectors, elementSelector } = splitFrameSelectorChain(selector);
    const context = await resolveFrame(page, frameSelectors, timeout);
    try {
      const handle = await context.waitForSelector?.(elementSelector, { timeout });
      if (handle) return { context, handle: handle as ElementHandle<Element> };
    } catch {
      // fallthrough to xpath
    }

    if (!xpath) {
      return { context, handle: undefined };
    }

    const handle = await waitForXPathHandle(context, xpath, timeout);
    return { context, handle };
  }

  const handle = await waitForXPathHandle(page, xpath!, timeout);
  return { context: page, handle };
}

export async function executeAction(
  page: Page,
  action: RecordedAction,
  options: PlaybackOptions
): Promise<{
  success: boolean;
  duration: number;
  screenshot?: string;
  error?: string;
}> {
  const timeout = options.timeout ?? DEFAULT_TIMEOUT;
  const start = nowMs();

  try {
    switch (action.type) {
      case 'click':
        await clickElement(page, action.target, timeout);
        break;
      case 'type':
        await typeText(page, action.target, action.value ?? '', timeout);
        break;
      case 'navigate':
        await navigateTo(page, action.url ?? '', timeout);
        break;
      case 'wait':
        await waitAction(page, action.waitTime ?? 0);
        break;
      case 'scroll':
        await scrollPage(page, action.scrollX ?? 0, action.scrollY ?? 0);
        break;
      case 'submit':
        await submitForm(page, action.target, timeout);
        break;
      case 'select':
        await selectOption(page, action.target, action.value ?? '', timeout);
        break;
      case 'hover':
        await hoverElement(page, action.target, timeout);
        break;
      case 'screenshot':
        break;
      default:
        throw new Error(`Unsupported action type: ${(action as any).type}`);
    }

    const screenshot = options.screenshot ? await captureScreenshot(page) : undefined;

    return {
      success: true,
      duration: nowMs() - start,
      ...(screenshot ? { screenshot } : {}),
    };
  } catch (error) {
    const screenshot = options.screenshot ? await safeScreenshot(page) : undefined;

    return {
      success: false,
      duration: nowMs() - start,
      ...(screenshot ? { screenshot } : {}),
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

async function safeScreenshot(page: Page): Promise<string | undefined> {
  try {
    return await captureScreenshot(page);
  } catch {
    return undefined;
  }
}

export async function clickElement(page: Page, target: RecordedAction['target'], timeout: number) {
  if (!target) {
    throw new Error('Missing target for click action');
  }

  const { handle } = await findElement(page, target, timeout);

  if (handle) {
    await handle.evaluate((el) => {
      (el as any).scrollIntoView({ block: 'center', inline: 'center' });
    });
    await handle.click({ delay: 20 });
    return;
  }

  if (target.coordinates) {
    await page.mouse.click(target.coordinates.x, target.coordinates.y);
    return;
  }

  throw new Error(`Element not found for click: ${target.selector || target.xpath}`);
}

export async function typeText(
  page: Page,
  target: RecordedAction['target'],
  text: string,
  timeout: number
) {
  if (!target) {
    throw new Error('Missing target for type action');
  }

  const { handle } = await findElement(page, target, timeout);
  if (!handle) {
    throw new Error(`Element not found for type: ${target.selector || target.xpath}`);
  }

  await handle.evaluate((el) => {
    (el as any).scrollIntoView({ block: 'center', inline: 'center' });
  });
  await handle.click({ clickCount: 3 });
  await page.keyboard.press('Backspace');

  const delay = 30;
  await page.keyboard.type(text, { delay });
}

export async function navigateTo(page: Page, url: string, timeout: number) {
  if (!url) {
    throw new Error('Missing url for navigate action');
  }

  await page.goto(url, { timeout, waitUntil: 'networkidle2' });
}

export async function waitAction(page: Page, waitTime: number) {
  await page.waitForTimeout(waitTime);
}

export async function scrollPage(page: Page, scrollX: number, scrollY: number) {
  await page.evaluate(
    ({ x, y }) => {
      window.scrollBy(x, y);
    },
    { x: scrollX, y: scrollY }
  );
}

export async function submitForm(page: Page, target: RecordedAction['target'], timeout: number) {
  if (!target) {
    throw new Error('Missing target for submit action');
  }

  const { handle } = await findElement(page, target, timeout);
  if (!handle) {
    throw new Error(`Element not found for submit: ${target.selector || target.xpath}`);
  }

  await handle.evaluate((el: any) => {
    const form = el?.closest ? el.closest('form') : null;
    if (form) {
      form.requestSubmit?.();
      if (!form.requestSubmit) form.submit?.();
    } else {
      el?.dispatchEvent?.(new (window as any).Event('submit', { bubbles: true, cancelable: true }));
    }
  });
}

export async function selectOption(
  page: Page,
  target: RecordedAction['target'],
  value: string,
  timeout: number
) {
  if (!target) {
    throw new Error('Missing target for select action');
  }

  const selector = target.selector?.trim();
  if (!selector) {
    throw new Error('Select action requires a CSS selector');
  }

  const { frameSelectors, elementSelector } = splitFrameSelectorChain(selector);
  const context = await resolveFrame(page, frameSelectors, timeout);

  const result = await (context as any).select?.(elementSelector, value);
  if (!result || result.length === 0) {
    throw new Error(`Failed to select value '${value}' for ${selector}`);
  }
}

export async function hoverElement(page: Page, target: RecordedAction['target'], timeout: number) {
  if (!target) {
    throw new Error('Missing target for hover action');
  }

  const selector = target.selector?.trim();
  if (!selector) {
    throw new Error('Hover action requires a CSS selector');
  }

  const { frameSelectors, elementSelector } = splitFrameSelectorChain(selector);
  const context = await resolveFrame(page, frameSelectors, timeout);

  if (!(context as any).hover) {
    throw new Error('Hover not supported on current context');
  }

  await (context as any).hover(elementSelector);
}

export async function captureScreenshot(page: Page) {
  const buffer = (await page.screenshot({ type: 'png', fullPage: true })) as Buffer;
  return buffer.toString('base64');
}
