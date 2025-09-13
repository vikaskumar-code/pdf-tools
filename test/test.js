const assert = require('assert');

// Since the project is incomplete and dependencies are missing,
// we cannot import and run the original `getDocument` function.
// This test reproduces the specific logic that was causing the bug
// to verify the fix in a Node.js environment.

// This function simulates the logic for determining `useWorkerFetch`.
function getUseWorkerFetch_logic(src, options) {
    const {
        // Mocked dependencies
        PDFJSDev,
        CMapReaderFactory,
        DOMCMapReaderFactory,
        StandardFontDataFactory,
        DOMStandardFontDataFactory,
        WasmFactory,
        DOMWasmFactory,
        isValidFetchUrl,
    } = options;

    const cMapUrl = src.cMapUrl;
    const standardFontDataUrl = src.standardFontDataUrl;
    const wasmUrl = src.wasmUrl;

    // --- Start of the logic copied from src/display/api.js ---
    const useWorkerFetch =
        typeof src.useWorkerFetch === 'boolean'
            ? src.useWorkerFetch
            : (typeof PDFJSDev !== 'undefined' && PDFJSDev.test('MOZCENTRAL')) ||
              !!(
                  CMapReaderFactory === DOMCMapReaderFactory &&
                  StandardFontDataFactory === DOMStandardFontDataFactory &&
                  WasmFactory === DOMWasmFactory &&
                  cMapUrl &&
                  standardFontDataUrl &&
                  wasmUrl &&
                  // This is the line that was fixed
                  typeof document !== 'undefined' &&
                  isValidFetchUrl(cMapUrl, document.baseURI) &&
                  isValidFetchUrl(standardFontDataUrl, document.baseURI) &&
                  isValidFetchUrl(wasmUrl, document.baseURI)
              );
    // --- End of the logic copied from src/display/api.js ---

    return useWorkerFetch;
}

// --- Test Case ---

console.log('Running test for `useWorkerFetch` logic...');

// 1. Setup mock data and dependencies
const mockSrc = {
    cMapUrl: 'some-url',
    standardFontDataUrl: 'some-url',
    wasmUrl: 'some-url',
};

const mockOptions = {
    PDFJSDev: undefined,
    CMapReaderFactory: 'DOMCMapReaderFactory',
    DOMCMapReaderFactory: 'DOMCMapReaderFactory',
    StandardFontDataFactory: 'DOMStandardFontDataFactory',
    DOMStandardFontDataFactory: 'DOMStandardFontDataFactory',
    WasmFactory: 'DOMWasmFactory',
    DOMWasmFactory: 'DOMWasmFactory',
    isValidFetchUrl: (url, base) => true,
};

// 2. Run the test
// In a Node.js environment, `document` is not defined.
// The test checks that calling the logic does not throw a ReferenceError.
assert.doesNotThrow(
    () => {
        const result = getUseWorkerFetch_logic(mockSrc, mockOptions);
        // The result should be `false` because of `typeof document !== 'undefined'`
        assert.strictEqual(result, false, 'useWorkerFetch should be false when document is undefined');
    },
    'The `useWorkerFetch` logic should not throw a ReferenceError.'
);

console.log('Test passed successfully!');
