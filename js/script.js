document.addEventListener('DOMContentLoaded', () => {
    // --- Element Selections ---
    const topTextInput = document.getElementById('top-text');
    const secondTextInput = document.getElementById('second-text');
    const publisherTextInput = document.getElementById('publisher-text');
    const authorTextInput = document.getElementById('author-text');
    const descriptionTextInput = document.getElementById('description-text');

    const topTextElement = document.getElementById('top');
    const secondTextElement = document.getElementById('second');
    const publisherElement = document.getElementById('publisher');
    const authorElement = document.getElementById('author');
    const descriptionElement = document.getElementById('description');

    const designStyleSelect = document.getElementById('design-style');
    const defaultStyle = document.getElementById('default-style');
    const geometricStyle = document.getElementById('geometric-style');
    const geometricOptions = document.getElementById('geometric-options');

    const geoRect1X = document.getElementById('geo-rect1-x');
    const geoRect1Y = document.getElementById('geo-rect1-y');
    const geoRect1Width = document.getElementById('geo-rect1-width');
    const geoRect1Height = document.getElementById('geo-rect1-height');
    const geoRect2X = document.getElementById('geo-rect2-x');
    const geoRect2Y = document.getElementById('geo-rect2-y');
    const geoRect2Width = document.getElementById('geo-rect2-width');
    const geoRect2Height = document.getElementById('geo-rect2-height');
    const geoPolygonPoints = document.getElementById('geo-polygon-points');
    
    const geoRect1 = document.getElementById('geo-rect1');
    const geoRect2 = document.getElementById('geo-rect2');
    const geoPolygon = document.getElementById('geo-polygon');

    const fontSelect = document.getElementById('font');
    const bgColorPicker = document.getElementById('bg-color');
    const titleColorPicker = document.getElementById('title-color');
    const bodyColorPicker = document.getElementById('body-color');
    const shapeColorPicker = document.getElementById('shape-color');

    const downloadBtn = document.getElementById('download-btn');
    const coverNode = document.getElementById('my-node');

    // --- Functions ---
    const updateText = (input, element, defaultText) => {
        element.innerHTML = input.value || defaultText;
    };

    // --- Event Listeners for Text Inputs ---
    topTextInput.addEventListener('input', () => updateText(topTextInput, topTextElement, 'Add Line 1'));
    secondTextInput.addEventListener('input', () => updateText(secondTextInput, secondTextElement, 'Add Line 2'));
    publisherTextInput.addEventListener('input', () => updateText(publisherTextInput, publisherElement, 'Add Publisher Name'));
    authorTextInput.addEventListener('input', () => updateText(authorTextInput, authorElement, 'Add Author Name'));
    descriptionTextInput.addEventListener('input', () => updateText(descriptionTextInput, descriptionElement, 'Add Description'));

    // --- Event Listeners for Design and Geometry ---
    designStyleSelect.addEventListener('change', () => {
        const isGeometric = designStyleSelect.value === 'geometric';
        defaultStyle.style.display = isGeometric ? 'none' : 'block';
        geometricStyle.style.display = isGeometric ? 'block' : 'none';
        geometricOptions.style.display = isGeometric ? 'block' : 'none';
    });

    geoRect1X.addEventListener('input', () => geoRect1.setAttribute('x', geoRect1X.value));
    geoRect1Y.addEventListener('input', () => geoRect1.setAttribute('y', geoRect1Y.value));
    geoRect1Width.addEventListener('input', () => geoRect1.setAttribute('width', geoRect1Width.value));
    geoRect1Height.addEventListener('input', () => geoRect1.setAttribute('height', geoRect1Height.value));

    geoRect2X.addEventListener('input', () => geoRect2.setAttribute('x', geoRect2X.value));
    geoRect2Y.addEventListener('input', () => geoRect2.setAttribute('y', geoRect2Y.value));
    geoRect2Width.addEventListener('input', () => geoRect2.setAttribute('width', geoRect2Width.value));
    geoRect2Height.addEventListener('input', () => geoRect2.setAttribute('height', geoRect2Height.value));

    geoPolygonPoints.addEventListener('input', () => geoPolygon.setAttribute('points', geoPolygonPoints.value));

    // --- Event Listeners for Colors and Fonts ---
    const setStyleAndStore = (property, value, storageKey) => {
        document.documentElement.style.setProperty(property, value);
        localStorage.setItem(storageKey, value);
    };

    fontSelect.addEventListener('change', () => setStyleAndStore('--fontStyle', fontSelect.value, 'userFont'));
    bgColorPicker.addEventListener('input', () => setStyleAndStore('--mainColor', bgColorPicker.value, 'userBgColor'));
    titleColorPicker.addEventListener('input', () => setStyleAndStore('--primaryColor', titleColorPicker.value, 'userTitleColor'));
    bodyColorPicker.addEventListener('input', () => setStyleAndStore('--secondaryColor', bodyColorPicker.value, 'userBodyColor'));
    shapeColorPicker.addEventListener('input', () => setStyleAndStore('--shapeColor', shapeColorPicker.value, 'userShapeColor'));

    // --- Load from Local Storage on Initial Load ---
    const userFont = localStorage.getItem('userFont') || 'Comic Sans MS';
    const userBgColor = localStorage.getItem('userBgColor') || '#f0f8ff';
    const userTitleColor = localStorage.getItem('userTitleColor') || '#ff69b4';
    const userBodyColor = localStorage.getItem('userBodyColor') || '#00bfff';
    const userShapeColor = localStorage.getItem('userShapeColor') || '#ff4500';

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


    // --- Download Button ---
    downloadBtn.addEventListener('click', () => {
        domtoimage.toBlob(coverNode).then((blob) => {
            window.saveAs(blob, 'my-book-cover.png');
        });
    });
});
