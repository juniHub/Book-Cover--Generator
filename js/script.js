document.addEventListener('DOMContentLoaded', () => {
    // --- Element Selections ---
    const coverSvg = document.querySelector('#svgwrap svg');

    const designStyleSelect = document.getElementById('design-style');
    const defaultStyle = document.getElementById('default-style');
    const geometricStyle = document.getElementById('geometric-style');
    const geometricOptions = document.getElementById('geometric-options');

    const geoRect1 = document.getElementById('geo-rect1');
    const geoRect2 = document.getElementById('geo-rect2');
    const geoPolygon = document.getElementById('geo-polygon');
    const geoPolygonPoints = document.getElementById('geo-polygon-points');

    const fontSelect = document.getElementById('font');
    const bgColorPicker = document.getElementById('bg-color');
    const titleColorPicker = document.getElementById('title-color');
    const bodyColorPicker = document.getElementById('body-color');
    const shapeColorPicker = document.getElementById('shape-color');

    const downloadBtn = document.getElementById('download-btn');
    const downloadStatus = document.getElementById('download-status');

    // --- Text ---
    // Each text field: its input, the element on the cover, the prompt shown
    // while the input is empty, the widest the text may be (in cover units,
    // the cover is 100 wide) and its normal font size.
    const textFields = [
        { input: 'top-text', element: 'top', prompt: 'Add Line 1', maxWidth: 76, fontSize: 14 },
        { input: 'second-text', element: 'second', prompt: 'Add Line 2', maxWidth: 76, fontSize: 14 },
        { input: 'publisher-text', element: 'publisher', prompt: 'Add Publisher Name', maxWidth: 54, fontSize: 4 },
        { input: 'author-text', element: 'author', prompt: 'Add Author Name', maxWidth: 34, fontSize: 3 },
        { input: 'description-text', element: 'description', prompt: 'Add Description', maxWidth: 76, fontSize: 4 },
    ].map((field) => ({
        ...field,
        input: document.getElementById(field.input),
        element: document.getElementById(field.element),
    }));

    // Shrinks the text until it fits on the cover, so long titles are not cut off.
    const fitText = ({ element, maxWidth, fontSize }) => {
        element.setAttribute('font-size', fontSize);
        const width = element.getComputedTextLength();
        if (width > maxWidth) {
            const fitted = Math.max(1, (fontSize * maxWidth) / width);
            element.setAttribute('font-size', fitted.toFixed(2));
        }
    };

    const updateText = (field) => {
        const value = field.input.value;
        // textContent, not innerHTML: characters such as < and & must appear as typed.
        field.element.textContent = value || field.prompt;
        // Prompts are hints for the editor and are left out of the downloaded image.
        if (value) {
            delete field.element.dataset.placeholder;
        } else {
            field.element.dataset.placeholder = 'true';
        }
        fitText(field);
    };

    textFields.forEach((field) => {
        field.input.addEventListener('input', () => updateText(field));
    });

    const refitAllText = () => textFields.forEach(fitText);

    // --- Design and Geometry ---
    const applyDesignStyle = () => {
        const isGeometric = designStyleSelect.value === 'geometric';
        defaultStyle.style.display = isGeometric ? 'none' : 'block';
        geometricStyle.style.display = isGeometric ? 'block' : 'none';
        geometricOptions.style.display = isGeometric ? 'block' : 'none';
    };
    designStyleSelect.addEventListener('change', applyDesignStyle);

    // Number boxes for the two rectangles. An empty or invalid box is ignored
    // (as is a negative width or height), so the shape keeps its last valid
    // value instead of raising an SVG error.
    const bindNumber = (inputId, shape, attribute, mustBePositive) => {
        const input = document.getElementById(inputId);
        const apply = () => {
            const value = Number(input.value);
            if (input.value !== '' && Number.isFinite(value) && (!mustBePositive || value >= 0)) {
                shape.setAttribute(attribute, value);
            }
        };
        input.addEventListener('input', apply);
        return apply;
    };

    const geometryBindings = [
        bindNumber('geo-rect1-x', geoRect1, 'x', false),
        bindNumber('geo-rect1-y', geoRect1, 'y', false),
        bindNumber('geo-rect1-width', geoRect1, 'width', true),
        bindNumber('geo-rect1-height', geoRect1, 'height', true),
        bindNumber('geo-rect2-x', geoRect2, 'x', false),
        bindNumber('geo-rect2-y', geoRect2, 'y', false),
        bindNumber('geo-rect2-width', geoRect2, 'width', true),
        bindNumber('geo-rect2-height', geoRect2, 'height', true),
    ];

    // Polygon points must be pairs of numbers, e.g. "50,15 90,110 10,110".
    const POLYGON_POINTS = /^\s*-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?(\s+-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?){2,}\s*$/;
    const applyPolygon = () => {
        const valid = POLYGON_POINTS.test(geoPolygonPoints.value);
        geoPolygonPoints.setAttribute('aria-invalid', valid ? 'false' : 'true');
        if (valid) {
            geoPolygon.setAttribute('points', geoPolygonPoints.value.trim());
        }
    };
    geoPolygonPoints.addEventListener('input', applyPolygon);

    // --- Colors and Fonts ---
    // localStorage can be unavailable (private browsing, blocked storage); the
    // editor still works, it just does not remember choices.
    const store = {
        get: (key) => {
            try { return localStorage.getItem(key); } catch (error) { return null; }
        },
        set: (key, value) => {
            try { localStorage.setItem(key, value); } catch (error) { /* not remembered */ }
        },
    };

    const setStyleAndStore = (property, value, storageKey) => {
        document.documentElement.style.setProperty(property, value);
        store.set(storageKey, value);
    };

    fontSelect.addEventListener('change', () => {
        setStyleAndStore('--fontStyle', fontSelect.value, 'userFont');
        refitAllText();
    });
    bgColorPicker.addEventListener('input', () => setStyleAndStore('--mainColor', bgColorPicker.value, 'userBgColor'));
    titleColorPicker.addEventListener('input', () => setStyleAndStore('--primaryColor', titleColorPicker.value, 'userTitleColor'));
    bodyColorPicker.addEventListener('input', () => setStyleAndStore('--secondaryColor', bodyColorPicker.value, 'userBodyColor'));
    shapeColorPicker.addEventListener('input', () => setStyleAndStore('--shapeColor', shapeColorPicker.value, 'userShapeColor'));

    // --- Initial state ---
    const fontOptions = Array.from(fontSelect.options).map((option) => option.value);
    const storedFont = store.get('userFont');
    const userFont = fontOptions.includes(storedFont) ? storedFont : 'Tahoma';
    const isHexColor = (value) => /^#[0-9a-f]{6}$/i.test(value || '');
    const storedColor = (key, fallback) => (isHexColor(store.get(key)) ? store.get(key) : fallback);
    const userBgColor = storedColor('userBgColor', '#F8F8F8');
    const userTitleColor = storedColor('userTitleColor', '#2C3E50');
    const userBodyColor = storedColor('userBodyColor', '#34495E');
    const userShapeColor = storedColor('userShapeColor', '#E74C3C');

    document.documentElement.style.setProperty('--fontStyle', userFont);
    document.documentElement.style.setProperty('--mainColor', userBgColor);
    document.documentElement.style.setProperty('--primaryColor', userTitleColor);
    document.documentElement.style.setProperty('--secondaryColor', userBodyColor);
    document.documentElement.style.setProperty('--shapeColor', userShapeColor);

    fontSelect.value = userFont;
    bgColorPicker.value = userBgColor;
    titleColorPicker.value = userTitleColor;
    bodyColorPicker.value = userBodyColor;
    shapeColorPicker.value = userShapeColor;

    // Browsers can restore form fields after a reload without firing events,
    // so bring the cover in line with whatever the form shows now.
    textFields.forEach((field) => {
        if (field.input.value) {
            updateText(field);
        } else {
            fitText(field);
        }
    });
    applyDesignStyle();
    geometryBindings.forEach((apply) => apply());
    applyPolygon();

    // --- Download ---
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const EXPORT_WIDTH = 1600; // pixels; the height follows the cover's proportions

    // Builds a standalone copy of the cover: colors and fonts come from the
    // page's stylesheet, which an exported image cannot see, so they are
    // written onto the copy.
    const buildExportSvg = () => {
        const viewBox = coverSvg.viewBox.baseVal;
        const rootStyle = getComputedStyle(document.documentElement);
        const cssValue = (name) => rootStyle.getPropertyValue(name).trim();

        const copy = coverSvg.cloneNode(true);
        const height = Math.round((EXPORT_WIDTH * viewBox.height) / viewBox.width);
        copy.setAttribute('width', EXPORT_WIDTH);
        copy.setAttribute('height', height);

        const background = document.createElementNS(SVG_NS, 'rect');
        background.setAttribute('x', viewBox.x);
        background.setAttribute('y', viewBox.y);
        background.setAttribute('width', viewBox.width);
        background.setAttribute('height', viewBox.height);
        background.setAttribute('fill', cssValue('--mainColor'));
        copy.insertBefore(background, copy.firstChild);

        // Only the chosen design style is kept.
        const hiddenId = designStyleSelect.value === 'geometric' ? 'default-style' : 'geometric-style';
        const hidden = copy.querySelector('#' + hiddenId);
        if (hidden) hidden.remove();
        copy.querySelectorAll('#default-style, #geometric-style').forEach((group) => group.removeAttribute('style'));
        copy.querySelectorAll('#circle, #top-line, #bottom-line, #geo-rect1, #geo-rect2, #geo-polygon')
            .forEach((shape) => shape.setAttribute('fill', cssValue('--shapeColor')));

        const fontFamily = cssValue('--fontStyle');
        const title = copy.querySelector('#title');
        title.setAttribute('fill', cssValue('--primaryColor'));
        title.setAttribute('font-family', fontFamily);
        const body = copy.querySelector('#body');
        body.setAttribute('fill', cssValue('--secondaryColor'));
        body.setAttribute('font-family', fontFamily);

        copy.querySelectorAll('[data-placeholder="true"]').forEach((element) => { element.textContent = ''; });
        copy.querySelectorAll('#top, #second').forEach((element) => {
            element.textContent = element.textContent.toUpperCase();
        });

        return { markup: new XMLSerializer().serializeToString(copy), width: EXPORT_WIDTH, height };
    };

    const renderPng = ({ markup, width, height }) => new Promise((resolve, reject) => {
        const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }));
        const image = new Image();
        image.onload = () => {
            URL.revokeObjectURL(url);
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            canvas.getContext('2d').drawImage(image, 0, 0, width, height);
            canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The image could not be created.'))), 'image/png');
        };
        image.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error('The cover could not be rendered.'));
        };
        image.src = url;
    });

    const saveBlob = (blob, fileName) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    downloadBtn.addEventListener('click', async () => {
        downloadBtn.disabled = true;
        downloadStatus.textContent = 'Preparing your cover...';
        try {
            const blob = await renderPng(buildExportSvg());
            saveBlob(blob, 'my-book-cover.png');
            downloadStatus.textContent = 'Your cover has been downloaded.';
        } catch (error) {
            console.error(error);
            downloadStatus.textContent = 'Sorry, the download failed. Please try again.';
        } finally {
            downloadBtn.disabled = false;
        }
    });

    // Exposed so the export can be checked without clicking through the page.
    window.bookCover = { buildExportSvg, renderPng };
});
