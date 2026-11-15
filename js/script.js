document.addEventListener('DOMContentLoaded', () => {
    /* ------------------------------------------------------------------
     * The cover is drawn on a grid 100 wide and 154 tall (the SVG viewBox).
     * Every position and size below is in those units.
     * ---------------------------------------------------------------- */
    const COVER_WIDTH = 100;
    const COVER_HEIGHT = 154;
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const STORAGE_KEY = 'bookCoverSettings';

    const byId = (id) => document.getElementById(id);
    const coverSvg = byId('cover');
    const shapesGroup = byId('shapes');

    /* ------------------------------------------------------------------
     * Design styles
     *
     * Each style draws its shapes from the current layout and settings, and
     * can adjust where the text goes. Shapes with class "shape" are filled
     * with the shape color; "shape-line" ones are outlined with it.
     * ---------------------------------------------------------------- */
    const STYLES = {
        classic: {
            label: 'Classic',
            note: 'A circle for the author and two rules around the title.',
            shapes: (layout) => `
                <circle class="shape" cx="81" cy="28" r="10"/>
                <rect class="shape" x="12" y="${layout.ruleTop}" width="76" height="0.5"/>
                <rect class="shape" x="12" y="${layout.ruleBottom}" width="76" height="0.5"/>`,
        },
        geometric: {
            label: 'Geometric',
            note: 'Two rectangles and a polygon that you can move and resize below.',
            shapes: (layout, settings) => `
                <rect class="shape" id="geo-rect1" x="${settings.rect1.x}" y="${settings.rect1.y}" width="${settings.rect1.width}" height="${settings.rect1.height}" opacity="0.8"/>
                <rect class="shape" id="geo-rect2" x="${settings.rect2.x}" y="${settings.rect2.y}" width="${settings.rect2.width}" height="${settings.rect2.height}" opacity="0.7"/>
                <polygon class="shape" id="geo-polygon" points="${settings.polygon}" opacity="0.6"/>`,
        },
        bands: {
            label: 'Bands',
            note: 'A wide band of color across the top and a narrow one at the bottom.',
            shapes: () => `
                <rect class="shape" x="0" y="0" width="100" height="38" opacity="0.9"/>
                <rect class="shape" x="0" y="148" width="100" height="6"/>`,
        },
        frame: {
            label: 'Frame',
            note: 'A double border around the whole cover.',
            margin: 16,
            shapes: () => `
                <rect class="shape-line" x="6" y="6" width="88" height="142" stroke-width="1.2"/>
                <rect class="shape-line" x="9" y="9" width="82" height="136" stroke-width="0.4"/>`,
        },
        diagonal: {
            label: 'Diagonal',
            note: 'A slanted block of color rising from the bottom corner.',
            shapes: () => `
                <polygon class="shape" points="0,154 100,154 100,70" opacity="0.85"/>
                <polygon class="shape" points="0,0 42,0 0,32" opacity="0.45"/>`,
        },
        circles: {
            label: 'Circles',
            note: 'Three overlapping circles in the corners.',
            shapes: () => `
                <circle class="shape" cx="80" cy="26" r="34" opacity="0.8"/>
                <circle class="shape" cx="16" cy="132" r="26" opacity="0.55"/>
                <circle class="shape" cx="94" cy="118" r="12" opacity="0.35"/>`,
        },
        spine: {
            label: 'Spine',
            note: 'Vertical stripes down the left edge, like the spine of a book.',
            margin: 16,
            shapes: () => `
                <rect class="shape" x="0" y="0" width="5" height="154"/>
                <rect class="shape" x="7" y="0" width="1.6" height="154" opacity="0.7"/>
                <rect class="shape" x="10.2" y="0" width="0.7" height="154" opacity="0.5"/>`,
        },
        minimal: {
            label: 'Minimal',
            note: 'No shapes, just the text.',
            shapes: () => '',
        },
    };

    const PALETTES = [
        { name: 'Paper', bg: '#f8f8f8', title: '#2c3e50', body: '#34495e', shape: '#e74c3c' },
        { name: 'Midnight', bg: '#0f172a', title: '#f8fafc', body: '#cbd5e1', shape: '#f59e0b' },
        { name: 'Forest', bg: '#f1f5ec', title: '#1f3d2b', body: '#3f5e4a', shape: '#c8553d' },
        { name: 'Blush', bg: '#fef6e4', title: '#001858', body: '#172c66', shape: '#f582ae' },
        { name: 'Ocean', bg: '#e8f1f8', title: '#0b3954', body: '#1f5673', shape: '#ff6663' },
        { name: 'Mono', bg: '#ffffff', title: '#111111', body: '#444444', shape: '#111111' },
    ];

    const DEFAULTS = {
        top: 'Coding',
        second: 'Is Fun',
        publisher: 'CODING LEAF',
        author: 'Juni Nguyen',
        description: 'Learning Enlightened and Fun',
        style: 'geometric',
        titlePosition: 'middle',
        align: 'left',
        titleSize: 14,
        bodySize: 4,
        uppercase: true,
        font: 'Tahoma',
        bg: '#f8f8f8',
        title: '#2c3e50',
        body: '#34495e',
        shape: '#e74c3c',
        rect1: { x: 10, y: 10, width: 30, height: 30 },
        rect2: { x: 60, y: 120, width: 40, height: 20 },
        polygon: '50,15 90,110 10,110',
    };

    /* ------------------------------------------------------------------
     * Settings: one object, saved in the browser so a reload keeps the cover.
     * localStorage can be unavailable (private browsing, blocked storage);
     * the editor still works, it just does not remember.
     * ---------------------------------------------------------------- */
    const isHexColor = (value) => /^#[0-9a-f]{6}$/i.test(value || '');
    const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);
    // Polygon corners must be pairs of numbers, e.g. "50,15 90,110 10,110".
    const POLYGON_POINTS = /^\s*-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?(\s+-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?){2,}\s*$/;
    const fontOptions = Array.from(byId('font').options).map((option) => option.value);

    const cleanRect = (value, fallback) => {
        const rect = { ...fallback };
        if (value && typeof value === 'object') {
            ['x', 'y'].forEach((key) => { if (isNumber(value[key])) rect[key] = value[key]; });
            ['width', 'height'].forEach((key) => { if (isNumber(value[key]) && value[key] >= 0) rect[key] = value[key]; });
        }
        return rect;
    };

    // Keeps only values that make sense, so stored data from an older version
    // (or edited by hand) cannot break the page.
    const cleanSettings = (stored) => {
        const s = { ...DEFAULTS, ...(stored && typeof stored === 'object' ? stored : {}) };
        ['top', 'second', 'publisher', 'author', 'description'].forEach((key) => {
            if (typeof s[key] !== 'string') s[key] = DEFAULTS[key];
        });
        if (!STYLES[s.style]) s.style = DEFAULTS.style;
        if (!['upper', 'middle', 'lower'].includes(s.titlePosition)) s.titlePosition = DEFAULTS.titlePosition;
        if (!['left', 'center', 'right'].includes(s.align)) s.align = DEFAULTS.align;
        s.titleSize = isNumber(s.titleSize) ? Math.min(22, Math.max(8, s.titleSize)) : DEFAULTS.titleSize;
        s.bodySize = isNumber(s.bodySize) ? Math.min(7, Math.max(3, s.bodySize)) : DEFAULTS.bodySize;
        s.uppercase = s.uppercase !== false;
        if (!fontOptions.includes(s.font)) s.font = DEFAULTS.font;
        ['bg', 'title', 'body', 'shape'].forEach((key) => {
            s[key] = isHexColor(s[key]) ? s[key].toLowerCase() : DEFAULTS[key];
        });
        s.rect1 = cleanRect(s.rect1, DEFAULTS.rect1);
        s.rect2 = cleanRect(s.rect2, DEFAULTS.rect2);
        if (typeof s.polygon !== 'string' || !POLYGON_POINTS.test(s.polygon)) s.polygon = DEFAULTS.polygon;
        return s;
    };

    const loadSettings = () => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) return cleanSettings(JSON.parse(saved));
            // Colors and font saved by the earlier version of this page.
            return cleanSettings({
                font: localStorage.getItem('userFont'),
                bg: localStorage.getItem('userBgColor'),
                title: localStorage.getItem('userTitleColor'),
                body: localStorage.getItem('userBodyColor'),
                shape: localStorage.getItem('userShapeColor'),
            });
        } catch (error) {
            return cleanSettings(null);
        }
    };

    const saveSettings = () => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
        } catch (error) {
            /* not remembered */
        }
    };

    let settings = loadSettings();

    /* ------------------------------------------------------------------
     * Layout: where each piece of text goes for the current settings.
     * ---------------------------------------------------------------- */
    const TITLE_START = { upper: 52, middle: 80, lower: 98 };

    const computeLayout = () => {
        const style = STYLES[settings.style];
        const margin = style.margin || 12;
        const anchorFor = { left: 'start', center: 'middle', right: 'end' };
        const xFor = { left: margin, center: COVER_WIDTH / 2, right: COVER_WIDTH - margin };
        const x = xFor[settings.align];
        const anchor = anchorFor[settings.align];
        const width = COVER_WIDTH - margin * 2;

        const lineGap = settings.titleSize * 1.43;
        const titleY = TITLE_START[settings.titlePosition];
        // With no second line, the first line takes the second line's place so
        // the block stays where it was.
        const hasSecond = settings.second.trim() !== '';
        const secondY = titleY + lineGap;
        const isClassic = settings.style === 'classic';
        const descriptionY = secondY + (isClassic ? 20 : 8 + settings.bodySize * 1.5);

        const firstLineY = hasSecond ? titleY : secondY;

        const layout = {
            ruleTop: firstLineY - settings.titleSize - 6,
            ruleBottom: secondY + 10,
            top: { x, y: titleY, anchor, maxWidth: width, size: settings.titleSize },
            second: { x, y: secondY, anchor, maxWidth: width, size: settings.titleSize },
            description: { x, y: descriptionY, anchor, maxWidth: width, size: settings.bodySize },
        };
        if (!hasSecond) {
            layout.top.y = secondY;
        }

        if (isClassic) {
            // The publisher sits top left and the author inside the circle.
            layout.publisher = { x: 12, y: 30, anchor: 'start', maxWidth: 54, size: settings.bodySize };
            layout.author = { x: 81, y: 29, anchor: 'middle', maxWidth: 18, size: settings.bodySize * 0.75 };
        } else {
            layout.publisher = { x, y: 22, anchor, maxWidth: width, size: settings.bodySize };
            layout.author = { x, y: 140, anchor, maxWidth: width, size: settings.bodySize };
        }
        return layout;
    };

    /* ------------------------------------------------------------------
     * Drawing
     * ---------------------------------------------------------------- */
    const TEXT_FIELDS = [
        { key: 'top', prompt: 'Add Line 1', isTitle: true },
        { key: 'second', prompt: '', isTitle: true },
        { key: 'publisher', prompt: 'Add Publisher Name' },
        { key: 'author', prompt: 'Add Author Name' },
        { key: 'description', prompt: 'Add Description' },
    ];

    const drawText = (field, slot) => {
        const element = byId(field.key);
        const value = settings[field.key].trim();
        const shown = field.isTitle && settings.uppercase ? value.toUpperCase() : value;
        // textContent, not innerHTML: characters such as < and & must appear as typed.
        element.textContent = shown || field.prompt;
        // Prompts are hints for the editor and are left out of downloads.
        if (shown) {
            delete element.dataset.placeholder;
        } else {
            element.dataset.placeholder = 'true';
        }
        element.setAttribute('x', slot.x);
        element.setAttribute('y', slot.y);
        element.setAttribute('text-anchor', slot.anchor);
        // Shrink text that is too long for its space, so nothing is cut off.
        element.setAttribute('font-size', slot.size);
        const width = element.getComputedTextLength();
        if (width > slot.maxWidth) {
            element.setAttribute('font-size', Math.max(1, (slot.size * slot.maxWidth) / width).toFixed(2));
        }
    };

    const render = () => {
        const root = document.documentElement.style;
        root.setProperty('--fontStyle', settings.font);
        root.setProperty('--mainColor', settings.bg);
        root.setProperty('--primaryColor', settings.title);
        root.setProperty('--secondaryColor', settings.body);
        root.setProperty('--shapeColor', settings.shape);

        const layout = computeLayout();
        // The shape markup comes from the STYLES table above; the only values
        // put into it are numbers and a polygon string that has been checked.
        shapesGroup.innerHTML = STYLES[settings.style].shapes(layout, settings);
        TEXT_FIELDS.forEach((field) => drawText(field, layout[field.key]));

        byId('geometric-options').style.display = settings.style === 'geometric' ? 'block' : 'none';
        byId('design-style-note').textContent = STYLES[settings.style].note;
        byId('title-size-value').textContent = settings.titleSize;
        byId('body-size-value').textContent = settings.bodySize;
    };

    const update = (changes) => {
        settings = { ...settings, ...changes };
        saveSettings();
        render();
    };

    /* ------------------------------------------------------------------
     * Form
     * ---------------------------------------------------------------- */
    const styleSelect = byId('design-style');
    Object.entries(STYLES).forEach(([value, style]) => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = style.label;
        styleSelect.appendChild(option);
    });

    const palettesBox = byId('palettes');
    PALETTES.forEach((palette) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'palette';
        button.setAttribute('aria-label', `Use the ${palette.name} colors`);
        const swatches = document.createElement('span');
        swatches.className = 'swatches';
        swatches.setAttribute('aria-hidden', 'true');
        [palette.bg, palette.title, palette.body, palette.shape].forEach((color) => {
            const swatch = document.createElement('span');
            swatch.style.backgroundColor = color;
            swatches.appendChild(swatch);
        });
        button.appendChild(swatches);
        button.appendChild(document.createTextNode(palette.name));
        button.addEventListener('click', () => {
            update({ bg: palette.bg, title: palette.title, body: palette.body, shape: palette.shape });
            fillForm();
        });
        palettesBox.appendChild(button);
    });

    // Simple controls: which form element holds which setting.
    const CONTROLS = [
        { id: 'top-text', key: 'top' },
        { id: 'second-text', key: 'second' },
        { id: 'publisher-text', key: 'publisher' },
        { id: 'author-text', key: 'author' },
        { id: 'description-text', key: 'description' },
        { id: 'design-style', key: 'style', event: 'change' },
        { id: 'title-position', key: 'titlePosition', event: 'change' },
        { id: 'text-align', key: 'align', event: 'change' },
        { id: 'title-size', key: 'titleSize', number: true },
        { id: 'body-size', key: 'bodySize', number: true },
        { id: 'title-uppercase', key: 'uppercase', checkbox: true, event: 'change' },
        { id: 'font', key: 'font', event: 'change' },
        { id: 'bg-color', key: 'bg' },
        { id: 'title-color', key: 'title' },
        { id: 'body-color', key: 'body' },
        { id: 'shape-color', key: 'shape' },
    ];

    CONTROLS.forEach((control) => {
        const element = byId(control.id);
        element.addEventListener(control.event || 'input', () => {
            let value = element.value;
            if (control.checkbox) value = element.checked;
            if (control.number) value = Number(element.value);
            update({ [control.key]: value });
        });
    });

    // Number boxes for the two rectangles. An empty or invalid box is ignored
    // (as is a negative width or height), so the shape keeps its last valid value.
    const RECT_INPUTS = [];
    ['rect1', 'rect2'].forEach((rect) => {
        ['x', 'y', 'width', 'height'].forEach((attribute) => {
            const input = byId(`geo-${rect}-${attribute}`);
            RECT_INPUTS.push({ input, rect, attribute });
            input.addEventListener('input', () => {
                const value = Number(input.value);
                const mustBePositive = attribute === 'width' || attribute === 'height';
                const valid = input.value !== '' && Number.isFinite(value) && (!mustBePositive || value >= 0);
                input.setAttribute('aria-invalid', valid ? 'false' : 'true');
                if (valid) {
                    update({ [rect]: { ...settings[rect], [attribute]: value } });
                }
            });
        });
    });

    const polygonInput = byId('geo-polygon-points');
    polygonInput.addEventListener('input', () => {
        const valid = POLYGON_POINTS.test(polygonInput.value);
        polygonInput.setAttribute('aria-invalid', valid ? 'false' : 'true');
        if (valid) {
            update({ polygon: polygonInput.value.trim() });
        }
    });

    // Shows the current settings in the form (on load, after a palette, after a reset).
    const fillForm = () => {
        CONTROLS.forEach((control) => {
            const element = byId(control.id);
            if (control.checkbox) {
                element.checked = settings[control.key];
            } else {
                element.value = settings[control.key];
            }
        });
        RECT_INPUTS.forEach(({ input, rect, attribute }) => {
            input.value = settings[rect][attribute];
            input.setAttribute('aria-invalid', 'false');
        });
        polygonInput.value = settings.polygon;
        polygonInput.setAttribute('aria-invalid', 'false');
    };

    byId('reset-btn').addEventListener('click', () => {
        settings = cleanSettings(null);
        saveSettings();
        fillForm();
        render();
        byId('download-status').textContent = 'The cover is back to how it started.';
    });

    /* ------------------------------------------------------------------
     * Download
     * ---------------------------------------------------------------- */
    const EXPORT_WIDTH = 1800; // pixels: 300 per inch on the 6 inch wide PDF page
    const EXPORT_HEIGHT = Math.round((EXPORT_WIDTH * COVER_HEIGHT) / COVER_WIDTH);
    const PDF_PAGE_WIDTH = 432; // points: 6 inches
    const PDF_PAGE_HEIGHT = Number(((PDF_PAGE_WIDTH * COVER_HEIGHT) / COVER_WIDTH).toFixed(2));

    // Builds a standalone copy of the cover. Colors and fonts come from the
    // page's stylesheet, which a downloaded file cannot see, so they are
    // written onto the copy.
    const buildExportSvg = () => {
        const copy = coverSvg.cloneNode(true);
        copy.removeAttribute('id');
        copy.removeAttribute('role');
        copy.removeAttribute('aria-label');
        copy.setAttribute('width', EXPORT_WIDTH);
        copy.setAttribute('height', EXPORT_HEIGHT);

        const background = document.createElementNS(SVG_NS, 'rect');
        background.setAttribute('width', COVER_WIDTH);
        background.setAttribute('height', COVER_HEIGHT);
        background.setAttribute('fill', settings.bg);
        copy.insertBefore(background, copy.firstChild);

        copy.querySelectorAll('.shape').forEach((shape) => shape.setAttribute('fill', settings.shape));
        copy.querySelectorAll('.shape-line').forEach((shape) => {
            shape.setAttribute('fill', 'none');
            shape.setAttribute('stroke', settings.shape);
        });

        const fontFamily = `${settings.font}, sans-serif`;
        const title = copy.querySelector('#title');
        title.setAttribute('fill', settings.title);
        title.setAttribute('font-family', fontFamily);
        const body = copy.querySelector('#body');
        body.setAttribute('fill', settings.body);
        body.setAttribute('font-family', fontFamily);

        copy.querySelectorAll('[data-placeholder="true"]').forEach((element) => { element.textContent = ''; });
        copy.querySelectorAll('[data-placeholder]').forEach((element) => element.removeAttribute('data-placeholder'));

        return new XMLSerializer().serializeToString(copy);
    };

    const renderCanvas = (markup) => new Promise((resolve, reject) => {
        const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }));
        const image = new Image();
        image.onload = () => {
            URL.revokeObjectURL(url);
            const canvas = document.createElement('canvas');
            canvas.width = EXPORT_WIDTH;
            canvas.height = EXPORT_HEIGHT;
            canvas.getContext('2d').drawImage(image, 0, 0, EXPORT_WIDTH, EXPORT_HEIGHT);
            resolve(canvas);
        };
        image.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error('The cover could not be rendered.'));
        };
        image.src = url;
    });

    const canvasToBlob = (canvas, type, quality) => new Promise((resolve, reject) => {
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The image could not be created.'))), type, quality);
    });

    // Writes a one-page PDF that holds the cover as a JPEG image filling the
    // page. The PDF format is simple enough for this that no library is needed.
    const buildPdf = (jpegBytes, imageWidth, imageHeight) => {
        const encoder = new TextEncoder();
        const parts = [];
        const offsets = [];
        let length = 0;
        const add = (data) => {
            const bytes = typeof data === 'string' ? encoder.encode(data) : data;
            parts.push(bytes);
            length += bytes.length;
        };
        const startObject = (number) => {
            offsets[number] = length;
            add(`${number} 0 obj\n`);
        };

        const content = `q\n${PDF_PAGE_WIDTH} 0 0 ${PDF_PAGE_HEIGHT} 0 0 cm\n/Im0 Do\nQ\n`;

        add('%PDF-1.4\n');
        startObject(1);
        add('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
        startObject(2);
        add('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
        startObject(3);
        add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PDF_PAGE_WIDTH} ${PDF_PAGE_HEIGHT}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`);
        startObject(4);
        add(`<< /Type /XObject /Subtype /Image /Width ${imageWidth} /Height ${imageHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`);
        add(jpegBytes);
        add('\nendstream\nendobj\n');
        startObject(5);
        add(`<< /Length ${content.length} >>\nstream\n${content}endstream\nendobj\n`);

        const xrefStart = length;
        let xref = 'xref\n0 6\n0000000000 65535 f \n';
        for (let number = 1; number <= 5; number++) {
            xref += `${String(offsets[number]).padStart(10, '0')} 00000 n \n`;
        }
        add(xref);
        add(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`);

        return new Blob(parts, { type: 'application/pdf' });
    };

    const buildFile = async (format) => {
        const markup = buildExportSvg();
        if (format === 'svg') {
            return new Blob([markup], { type: 'image/svg+xml;charset=utf-8' });
        }
        const canvas = await renderCanvas(markup);
        if (format === 'png') {
            return canvasToBlob(canvas, 'image/png');
        }
        const jpeg = await canvasToBlob(canvas, 'image/jpeg', 0.95);
        return buildPdf(new Uint8Array(await jpeg.arrayBuffer()), canvas.width, canvas.height);
    };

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

    const downloadButtons = Array.from(document.querySelectorAll('.download-btn'));
    const downloadStatus = byId('download-status');
    ['png', 'pdf', 'svg'].forEach((format) => {
        byId(`download-${format}`).addEventListener('click', async () => {
            downloadButtons.forEach((button) => { button.disabled = true; });
            downloadStatus.textContent = 'Preparing your cover...';
            try {
                saveBlob(await buildFile(format), `my-book-cover.${format}`);
                downloadStatus.textContent = `Your cover has been downloaded as a ${format.toUpperCase()} file.`;
            } catch (error) {
                console.error(error);
                downloadStatus.textContent = 'Sorry, the download failed. Please try again.';
            } finally {
                downloadButtons.forEach((button) => { button.disabled = false; });
            }
        });
    });

    /* ------------------------------------------------------------------
     * Start
     * ---------------------------------------------------------------- */
    fillForm();
    render();
    // Fonts can finish loading after the first draw, which changes text widths.
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(render);
    }

    // Exposed so the page can be checked without clicking through it.
    window.bookCover = { buildFile, buildExportSvg, getSettings: () => ({ ...settings }), styles: Object.keys(STYLES) };
});
