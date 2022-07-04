function addTopText() {
	if (document.getElementById('top-text').value === '') {
		document.getElementById('top').innerHTML = 'Add Line 1';
	} else {
		document.getElementById('top').innerHTML = document.getElementById('top-text').value;
	}
}
function addSecondText() {
	if (document.getElementById('second-text').value === '') {
		document.getElementById('second').innerHTML = 'Add Line 2';
	} else {
		document.getElementById('second').innerHTML = document.getElementById('second-text').value;
	}
}
function addAuthorText() {
	if (document.getElementById('author-text').value === '') {
		document.getElementById('author').innerHTML = 'Add Author Name';
	} else {
		document.getElementById('author').innerHTML = document.getElementById('author-text').value;
	}
}
function addPublisherText() {
	if (document.getElementById('publisher-text').value === '') {
		document.getElementById('publisher').innerHTML = 'Add Publisher Name';
	} else {
		document.getElementById('publisher').innerHTML = document.getElementById('publisher-text').value;
	}
}
function addIssueText() {
	if (document.getElementById('issue-text').value === '') {
		document.getElementById('issue').innerHTML = '1';
	} else {
		document.getElementById('issue').innerHTML = document.getElementById('issue-text').value;
	}
}


function addDescriptionText() {
	if (document.getElementById('description-text').value === '') {
		document.getElementById('description').innerHTML = 'Add Description';
	} else {
		document.getElementById('description').innerHTML = document.getElementById('description-text').value;
	}
}


document.documentElement.style.setProperty("--fontStyle", localStorage.getItem("userFont"));
var fontInput = document.getElementById('font');

fontInput.addEventListener("change", function() {
  
  
	document.documentElement.style.setProperty("--fontStyle", this.value);
   
	localStorage.setItem("userFont", this.value);
	
  });


  document.documentElement.style.setProperty("--mainColor", localStorage.getItem("userBgColor"));
  var colorInput = document.getElementById("bg-color");
  
  colorInput.addEventListener("change", function() {
	
	
	document.documentElement.style.setProperty("--mainColor", this.value);
   
	localStorage.setItem("userBgColor", this.value);
	
  });


document.documentElement.style.setProperty("--primaryColor", localStorage.getItem("userTitleColor"));
var colorInput = document.getElementById("title-color");

colorInput.addEventListener("change", function() {
  
  
  document.documentElement.style.setProperty("--primaryColor", this.value);
 
  localStorage.setItem("userTitleColor", this.value);
  
});

document.documentElement.style.setProperty("--secondaryColor", localStorage.getItem("userBodyColor"));
var colorInput = document.getElementById("body-color");

colorInput.addEventListener("change", function() {
  
  
  document.documentElement.style.setProperty("--secondaryColor", this.value);
 
  localStorage.setItem("userBodyColor", this.value);
  
});


document.documentElement.style.setProperty("--shapeColor", localStorage.getItem("userShapeColor"));
var colorInput = document.getElementById("shape-color");

colorInput.addEventListener("change", function() {
  
  
  document.documentElement.style.setProperty("--shapeColor", this.value);
 
  localStorage.setItem("userShapeColor", this.value);
  
});



document.getElementById('download-btn').onclick = function() {
	domtoimage.toBlob(document.getElementById('my-node')).then(function(blob) {
		window.saveAs(blob, 'my-book-cover.png');
	});


}; 




