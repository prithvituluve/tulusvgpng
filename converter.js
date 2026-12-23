
function convertKannadaToASCII(text) {
    // Handle typed asterisk markers first
    text = handleAsteriskMarkers(text);

    // Preserve existing conversion logic
    text = handleSpecialCharacterMarkers(text);
    text = preprocessText(text);
    text = repositionPrePositionedVowels(text);
    text = processConsonantClusters(text);
    text = convertCharacters(text);
    text = postProcess(text);

    return text;
}

/**
 * Handle special Tulu vowels using a literal asterisk.
 */
function handleAsteriskMarkers(text) {
    const consonants = Object.keys(
        KB_CONSONANTS_MAPPING
    ).join('');

    const clusterPattern =
        `[${consonants}](?:[್ä][${consonants}])*`;

    // Independent special vowels
    text = text.replace(/ಎ\*/g, 'oA');
    text = text.replace(/ಏ\*/g, 'OA');

    // Special vowels for every mapped consonant
    const pattern = new RegExp(
        `(${clusterPattern})([ೆೇು])\\*`,
        'gu'
    );

    text = text.replace(
        pattern,
        (match, cluster, vowel) => {
            if (vowel === 'ೆ') {
                return 'o' + cluster;
            }

            if (vowel === 'ೇ') {
                return 'O' + cluster;
            }

            if (vowel === 'ು') {
                return cluster + 'uA';
            }

            return match;
        }
    );

    return text;
}

/**
 * Preserve existing invisible special character markers.
 */
function handleSpecialCharacterMarkers(txt) {
    const MARKER = '\u200D';

    const consonantChars =
        KB_CHARACTER_SETS.consonants;

    const vowelSigns =
        KB_CHARACTER_SETS.vowelSigns;

    const viramaMarkers =
        KB_CHARACTER_SETS.viramaMarkers;

    const clusterPattern =
        `(?:[${consonantChars}](?:[${vowelSigns}])?)(?:[${viramaMarkers}][${consonantChars}])*`;

    // Existing independent special vowels
    txt = txt.replace(
        new RegExp(`ಎ${MARKER}`, 'g'),
        'oA'
    );

    txt = txt.replace(
        new RegExp(`ಏ${MARKER}`, 'g'),
        'OA'
    );

    txt = txt.replace(
        new RegExp(`ಉ${MARKER}`, 'g'),
        'XAuAX'
    );

    // Existing dependent vowel markers
    txt = txt.replace(
        new RegExp(`ು${MARKER}`, 'g'),
        'uAX'
    );

    txt = txt.replace(
        new RegExp(`ುಂ${MARKER}`, 'g'),
        'uAXM'
    );

    txt = txt.replace(
        new RegExp(
            `(${clusterPattern})(ೆ${MARKER})`,
            'g'
        ),
        'o$1'
    );

    txt = txt.replace(
        new RegExp(
            `(${clusterPattern})(ೇ${MARKER})`,
            'g'
        ),
        'O$1'
    );

    txt = txt.replace(
        new RegExp(MARKER, 'g'),
        ''
    );

    return txt;
}

/**
 * Preprocess Kannada text.
 */
function preprocessText(text) {
    for (
        const [kannada, ascii]
        of Object.entries(KB_PREDEFINED_PHRASES)
    ) {
        text = text.replace(
            new RegExp(escapeRegex(kannada), 'g'),
            ascii
        );
    }

    // Normalize virama markers
    text = text.replace(/್‍/g, 'ä');

    // Remove unnecessary zero-width joiners
    text = text.replace(/\u200D/g, '');

    return text;
}

/**
 * Build the original consonant cluster pattern.
 */
function buildClusterPattern() {
    const {
        consonants,
        vowelSigns,
        viramaMarkers
    } = KB_CHARACTER_SETS;

    return `(?:[${consonants}](?:[${vowelSigns}])?)(?:[${viramaMarkers}][${consonants}])*`;
}

/**
 * Reposition normal pre-positioned vowels.
 */
function repositionPrePositionedVowels(text) {
    const clusterPattern = buildClusterPattern();

    for (
        const [vowelSign, prefix]
        of Object.entries(KB_PRE_POSITIONED_VOWELS)
    ) {
        const pattern = new RegExp(
            `(${clusterPattern})(${escapeRegex(vowelSign)})`,
            'g'
        );

        const suffix =
            KB_COMPOSITE_VOWEL_SUFFIXES[vowelSign] || '';

        if (suffix) {
            text = text.replace(
                pattern,
                `${prefix}$1${suffix}`
            );
        } else {
            text = text.replace(
                pattern,
                `${prefix}$1`
            );
        }
    }

    return text;
}

/**
 * Process existing consonant combinations.
 */
function processConsonantClusters(text) {
    const consonantChars =
        KB_CHARACTER_SETS.consonants;

    const subscriptRaPattern = new RegExp(
        `ರ್(?!ರ)([${consonantChars}])`,
        'g'
    );

    text = text.replace(
        subscriptRaPattern,
        '$1f'
    );

    text = text.replace(/ರ್/g, 'rA');

    return text;
}

/**
 * Convert Kannada characters into ASCII keyboard codes.
 */
function convertCharacters(text) {
    let result = text;

    const allMappings = {
        ...KB_INDEPENDENT_VOWELS_MAPPING,
        ...KB_CONSONANTS_MAPPING,
        ...KB_DEPENDENT_VOWEL_SIGNS_MAPPING,
        ...KB_SIGNS_MAPPING,
        ...KB_DIGITS_MAPPING
    };

    for (
        const [kannada, ascii]
        of Object.entries(allMappings)
    ) {
        result = result.replace(
            new RegExp(escapeRegex(kannada), 'g'),
            ascii
        );
    }

    return result;
}

/**
 * Preserve original post-processing rules.
 */
function postProcess(text) {
    const consonantPattern =
        '[kKgGZcCjJzqQwWNtTdDnpPbBmyrlvSxshL]';

    text = text.replace(
        new RegExp(
            `fA(${consonantPattern})`,
            'g'
        ),
        'fXA$1'
    );

    text = text.replace(/ee+/g, 'ee');

    return text;
}

/**
 * Escape regular expression special characters.
 */
function escapeRegex(str) {
    return str.replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&'
    );
}
