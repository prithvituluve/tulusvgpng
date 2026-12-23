
/*
    Mappings between Kannada and Baravu format (ASCII)
    Includes special Tulu characters using *
*/

const KB_CHARACTER_SETS = {
    consonants: "ಕಖಗಘಙಚಛಜಝಞಟಠಡಢಣತಥದಧನಪಫಬಭಮಯರಲವಶಷಸಹಳೞಱ",
    vowelSigns: "ಾಿೀುೂೃೄೆೇೊೋೌೈ್",
    viramaMarkers: "್ä"
};

const KB_INDEPENDENT_VOWELS_MAPPING = {
    'ಅ': 'XAA',
    'ಆ': 'XAa',
    'ಇ': 'XAi',
    'ಈ': 'XAI',
    'ಉ': 'XAu',
    'ಊ': 'XAU',
    'ಋ': 'XAR',
    'ೠ': 'XARR',
    'ಎ': 'eA',
    'ಏ': 'EA',
    'ಐ': 'eeA',
    'ಒ': 'eAa',
    'ಓ': 'FAa',
    'ಔ': 'XAY'
};

const KB_CONSONANTS_MAPPING = {
    'ಕ': 'k',
    'ಖ': 'K',
    'ಗ': 'g',
    'ಘ': 'G',
    'ಙ': 'Z',
    'ಚ': 'c',
    'ಛ': 'C',
    'ಜ': 'j',
    'ಝ': 'J',
    'ಞ': 'z',
    'ಟ': 'q',
    'ಠ': 'Q',
    'ಡ': 'w',
    'ಢ': 'W',
    'ಣ': 'N',
    'ತ': 't',
    'ಥ': 'T',
    'ದ': 'd',
    'ಧ': 'D',
    'ನ': 'n',
    'ಪ': 'p',
    'ಫ': 'P',
    'ಬ': 'b',
    'ಭ': 'B',
    'ಮ': 'm',
    'ಯ': 'y',
    'ರ': 'r',
    'ಲ': 'l',
    'ವ': 'v',
    'ಶ': 'S',
    'ಷ': 'x',
    'ಸ': 's',
    'ಹ': 'h',
    'ಳ': 'L'
};

const KB_DEPENDENT_VOWEL_SIGNS_MAPPING = {
    '್': 'A',
    'ಾ': 'a',
    'ು': 'u',
    'ೂ': 'U',
    'ೌ': 'Y',
    'ಿ': 'i',
    'ೀ': 'I',
    'ೃ': 'R',
    'ೄ': 'RR'
};

const KB_SIGNS_MAPPING = {
    'ಂ': 'M',
    'ಃ': 'H',
    '\u200C': 'X',
    '\u200D': '',
    'ä': 'A'
};

const KB_DIGITS_MAPPING = {
    '೧': '1',
    '೨': '2',
    '೩': '3',
    '೪': '4',
    '೫': '5',
    '೬': '6',
    '೭': '7',
    '೮': '8',
    '೯': '9',
    '೦': '0'
};

const KB_PREDEFINED_PHRASES = {
    'ಶ್ರೀ': 'SArXI',
    'ಓಂ': 'FAamXA'
};

// Vowels positioned before consonant clusters

const KB_PRE_POSITIONED_VOWELS = {
    'ೖ': 'ee',
    'ೆ': 'e',
    'ೇ': 'E',
    'ೈ': 'ee',
    'ೊ': 'e',
    'ೋ': 'F'
};

// Composite vowel suffixes

const KB_COMPOSITE_VOWEL_SUFFIXES = {
    'ೊ': 'a',
    'ೋ': 'a'
};


// ==========================================
// SPECIAL TULU CHARACTER MAPPINGS
// ==========================================

// Special independent vowels

const KB_SPECIAL_VOWELS_MAPPING = {
    'ಎ*': 'oA',
    'ಏ*': 'OA'
};

// Generate special mappings for every
// consonant in KB_CONSONANTS_MAPPING.

for (const [letter, code] of Object.entries(
    KB_CONSONANTS_MAPPING
)) {

    // Short special E vowel
    // ಕೆ* = ok, ಮೆ* = om, ನೆ* = on

    KB_SPECIAL_VOWELS_MAPPING[letter + 'ೆ*'] =
        'o' + code;

    // Long special E vowel (Dheergha)
    // ಕೇ* = Ok, ಮೇ* = Om, ನೇ* = On

    KB_SPECIAL_VOWELS_MAPPING[letter + 'ೇ*'] =
        'O' + code;

    // Special U vowel
    // ಕು* = kuA, ಮು* = muA, ನು* = nuA

    KB_SPECIAL_VOWELS_MAPPING[letter + 'ು*'] =
        code + 'uA';
}


// ==========================================
// SPECIAL CHARACTER CONVERSION
// ==========================================

// Convert special characters only when
// a literal asterisk (*) is present.
//
// Normal Kannada characters remain unchanged.

function KB_convertSpecialCharacters(text) {

    if (typeof text !== 'string') {
        return text;
    }

    return text.replace(
        /([\u0C95-\u0CB9][ೆೇು]|[ಎಏ])\*/gu,
        function (match) {

            return KB_SPECIAL_VOWELS_MAPPING[match]
                ?? match;

        }
    );
}


// ==========================================
// SPECIAL CHARACTER USAGE EXAMPLES
// ==========================================
//
// ಕೆ   = ek
// ಕೆ*  = ok
//
// ಕೇ   = Ek
// ಕೇ*  = Ok
//
// ಮೆ*  = om
// ಮೇ*  = Om
//
// ನೆ*  = on
// ನೇ*  = On
//
// ಲೆ*  = ol
// ಲೇ*  = Ol
//
// ಡೆ*  = ow
// ಡೇ*  = Ow
//
// ಯೆ*  = oy
// ಯೇ*  = Oy
//
// ಎ*   = oA
// ಏ*   = OA
//
// ಕು*  = kuA
//
// ಮಲ್ಪುವೆ* = mlApuov
// ಮಲ್ಪುವೇ* = mlApuOv
//
// ==========================================
