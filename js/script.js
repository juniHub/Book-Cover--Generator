function addTopText() {
	if (document.getElementById('top-text').value === '') {
		document.getElementById('top').innerHTML = 'Please Type Something';
	} else {
		document.getElementById('top').innerHTML = document.getElementById('top-text').value;
	}
}
function addBotText() {
	if (document.getElementById('bottom-text').value === '') {
		document.getElementById('bottom').innerHTML = 'Please Type Something';
	} else {
		document.getElementById('bottom').innerHTML = document.getElementById('bottom-text').value;
	}
}


const imageAdd = document.getElementById('add-image');
const grayScaleImg = document.getElementById('grayScaleImg');
const natureImg = document.getElementById('natureImg');
const quoteAdd = document.getElementById('add-quote');
const downloadBtn = document.getElementById('download-btn');

const APIquotes =
  "https://raw.githubusercontent.com/dwyl/quotes/master/quotes.json";



imageAdd.addEventListener(
	'click', 
	async () => {
		//var res = await fetch('https://api.imgflip.com/get_memes');
		//var data = await res.json();
		//document.getElementById('my-node-img').setAttribute('src', data.data.memes[Math.floor(Math.random() * 100)].url);
		
	 let random = Math.floor(Math.random()*1000);
	
	  document.getElementById('my-node-img').setAttribute('src', `https://source.unsplash.com/random/600&random=${random}`)
	},

	true
		
);

grayScaleImg.addEventListener(
	'click',
	function () {
		
		
        const random = Math.floor(Math.random()*1000);
		document.getElementById('my-node-img').setAttribute('src', `https://source.unsplash.com/random/600/?grayscale&${random}`);
	},

	true
);

natureImg.addEventListener(
	'click',
	function () {
		
		
        const random = Math.floor(Math.random()*1000);
		document.getElementById('my-node-img').setAttribute('src', `https://source.unsplash.com/random/600/?nature&${random}`);
	},

	true
);


quoteAdd.addEventListener(
	'click', 

	async () => {
		
       	const random = Math.floor(Math.random()*1000);
		let res = await fetch(APIquotes);
		let data = await res.json();
		document.getElementById('quote').innerHTML = `"${data[random].text}"`;
		document.getElementById('author').innerHTML = `-${data[random].author}`;
	},

	true
);


function readURL(input) {
	if (input.files && input.files[0]) {
		let reader = new FileReader();
		reader.readAsDataURL(input.files[0]);
		reader.onload = function(e) {
			document.getElementById('my-node-img').setAttribute('src', e.target.result);
		};
	}
}


downloadBtn.onclick = function() {
	domtoimage.toBlob(document.getElementById('my-node')).then(function(blob) {
		window.saveAs(blob, 'my-card.png');
	});
}; 





