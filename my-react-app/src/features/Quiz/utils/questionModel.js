// Turns the raw question from the API into what the screen needs.
// All the knowledge about the type bitmask and the text formats lives here.

const TYPE = {
  FillInTheBlank: 2, TrueFalse: 4, Ordering: 8, ShortAnswer: 16,
  Listening: 32, ReadingComprehension: 64, AudioResponse: 256, ClozeTest: 512,
  DragAndDrop: 1024, Pronunciation: 2048, MultipleAnswer: 4096, Spelling: 8192,
  ConversationCompletion: 16384, Matching: 65536, Translate: 131072,
};

const HEBREW = /[֐-׿]/;
const AUDIO_FILE = /\.(mp3|wav|ogg|m4a)$/i;

export function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const tokenize = (text) =>
  text.replace(/[.?!]+$/, '').split(/[\s/]+/).filter(Boolean);

// Shuffled word tiles that are never already in the original order.
function wordTiles(text) {
  const words = tokenize(text).map((word, id) => ({ id, word }));
  let tiles = shuffle(words);
  if (words.length > 1 && tiles.every((t, i) => t.id === i)) tiles = [...tiles].reverse();
  return tiles;
}

const quoted = (text) => text.match(/['‘"“](.+)['’"”]/)?.[1];

function splitReading(text) {
  const asked = text.match(/^(.*?)\s*Question:\s*(.+)$/is);
  if (asked) return { passage: asked[1], prompt: asked[2] };

  const sentence = text.match(/^Read(?: the sentence| the text| the passage)?:?\s*['‘"“](.+)['’"”]\s*(.+)$/is);
  if (sentence) return { passage: sentence[1], prompt: sentence[2] };

  // A statement with no question in it is the text to read.
  if (!text.includes('?') && !text.includes('___') && !/^(true or false|in |the word)/i.test(text)) {
    return { passage: text, prompt: 'Which statement matches the text?' };
  }
  return { passage: null, prompt: text };
}

export function buildQuestionModel(question) {
  const mask = question.questionTypeMask;
  const is = (type) => (mask & TYPE[type]) !== 0;
  const text = question.questionText.trim();
  const options = question.options ?? [];
  const single = options.length === 1 ? options[0].optionText : null;

  const model = {
    label: 'Multiple choice',
    instruction: 'Choose the correct answer',
    prompt: text,
    passage: null,
    listenText: null,
    audioUrl: null,
    readAloud: null,
    rtl: HEBREW.test(text),
    input: 'choice',
    layout: 'list',
    options,
  };

  if (is('Pronunciation') || is('AudioResponse')) {
    const target = quoted(text) ?? single ?? text;
    return {
      ...model, label: 'Pronunciation', instruction: 'Say it out loud',
      prompt: target, listenText: target, input: 'speak',
    };
  }

  if (is('Ordering') || is('DragAndDrop')) {
    return {
      ...model, label: 'Word order', instruction: 'Put the words in the correct order',
      // "Order: a / b / c" only repeats the tiles, so it is not shown.
      prompt: /^order\b/i.test(text) ? null : text,
      input: 'words', tiles: wordTiles(options[0]?.optionText ?? ''),
    };
  }

  if (is('Matching')) {
    return { ...model, label: 'Matching', instruction: 'Choose the correct pair', layout: 'pairs', options: shuffle(options) };
  }

  if (is('Translate')) {
    const base = { ...model, label: 'Translation', instruction: 'Translate into English' };
    if (!single) return { ...base, options: shuffle(options) };
    return tokenize(single).length >= 3
      ? { ...base, instruction: 'Build the translation', input: 'words', tiles: wordTiles(single) }
      : { ...base, input: 'text' };
  }

  if (is('Listening')) {
    const source = question.audioSource?.trim() || null;
    const isFile = source && AUDIO_FILE.test(source);
    Object.assign(model, {
      label: 'Listening', instruction: 'Listen and answer',
      listenText: isFile ? null : source,
      audioUrl: isFile ? source : null,
    });
  } else if (is('ReadingComprehension')) {
    Object.assign(model, { label: 'Reading', instruction: 'Read and answer', ...splitReading(text) });
  } else if (is('Spelling')) {
    Object.assign(model, { label: 'Spelling', instruction: 'Choose the correct spelling' });
  } else if (is('ConversationCompletion')) {
    Object.assign(model, { label: 'Conversation', instruction: 'Choose the best reply', readAloud: text });
  } else if (is('TrueFalse')) {
    Object.assign(model, {
      label: 'True or false', instruction: 'Is this statement true or false?',
      prompt: text.replace(/^true or false:\s*/i, ''),
    });
  } else if (is('FillInTheBlank') || is('ClozeTest')) {
    Object.assign(model, {
      label: 'Fill in the blank', instruction: 'Complete the sentence',
      readAloud: HEBREW.test(text) ? null : text,
    });
  }

  if (is('MultipleAnswer')) {
    return { ...model, instruction: 'Choose all the correct answers', input: 'multi', options: shuffle(options) };
  }

  // A single option means the answer has to be typed, otherwise it is given away.
  if (single || is('ShortAnswer')) return { ...model, input: 'text' };

  const isTrueFalse = options.every((o) => /^(true|false)$/i.test(o.optionText));
  return {
    ...model,
    layout: options.length % 2 === 0 && options.every((o) => o.optionText.length <= 18) ? 'grid' : 'list',
    options: isTrueFalse
      ? [...options].sort((a, b) => b.optionText.localeCompare(a.optionText))
      : shuffle(options),
  };
}
