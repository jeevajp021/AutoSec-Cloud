// --- Custom Premium Dropdown Logic ---
document.querySelectorAll('.custom-dropdown').forEach(dropdown => {
    const menu = dropdown.querySelector('.dropdown-menu');
    const selectedText = dropdown.querySelector('.selected-value');
    const hiddenInput = dropdown.nextElementSibling; 
    const options = dropdown.querySelectorAll('.dropdown-option');

    dropdown.addEventListener('click', (e) => {
        document.querySelectorAll('.custom-dropdown').forEach(other => {
            if (other !== dropdown) other.classList.remove('open');
        });
        dropdown.classList.toggle('open');
    });

    options.forEach(option => {
        option.addEventListener('click', (e) => {
            e.stopPropagation(); 
            
            options.forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');
            selectedText.innerText = option.innerText;
            hiddenInput.value = option.dataset.value;
            
            dropdown.classList.remove('open');
        });
    });
});

document.addEventListener('click', (e) => {
    if (!e.target.closest('.custom-dropdown')) {
        document.querySelectorAll('.custom-dropdown').forEach(dropdown => {
            dropdown.classList.remove('open');
        });
    }
});

// --- Handle File Input UI updates ---
const fileInput = document.getElementById("codeZip");
const fileNameDisplay = document.getElementById("fileName");
const dropZone = document.getElementById("dropZone");

fileInput.addEventListener("change", (e) => {
    if (e.target.files.length > 0) {
        fileNameDisplay.innerText = e.target.files[0].name;
        fileNameDisplay.style.color = "#3b82f6";
    } else {
        fileNameDisplay.innerText = "Click to browse or drag and drop";
        fileNameDisplay.style.color = "#fff";
    }
});

fileInput.addEventListener("dragenter", () => dropZone.classList.add("dragover"));
fileInput.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
fileInput.addEventListener("drop", () => dropZone.classList.remove("dragover"));

// --- Main Form Submission (Demo Mode) ---
document.getElementById("intentForm").addEventListener("submit", async function(event) {
    event.preventDefault(); 
    
    const deployBtn = document.getElementById("deployBtn");
    const btnText = document.querySelector(".btn-text");
    const loader = document.getElementById("btnLoader");
    const resultContainer = document.getElementById("resultContainer");
    const outputLog = document.getElementById("outputLog");

    // UI Loading State
    btnText.innerText = "Scanning & Deploying...";
    deployBtn.disabled = true;
    loader.classList.remove("hidden");
    
    resultContainer.classList.remove("hidden");
    outputLog.innerHTML = "<span class='text-info'>$</span> Initializing secure pipeline...\n";
    outputLog.innerHTML += "<span class='text-info'>$</span> Uploading payload...\n";

    // MOCK API CALL FOR DEMO PURPOSES
    setTimeout(() => {
        const securityTier = document.getElementById("securityTier").value;
        const dpdpEnabled = document.getElementById("dpdpToggle").checked;
        let mockResult;

        if (securityTier === "high") {
            mockResult = {
                passed: false,
                findings: [
                    { "tool": "Trivy", "severity": "CRITICAL", "target": "package.json", "title": "CVE-2023-4567 - Prototype Pollution" },
                    { "tool": "Semgrep", "severity": "HIGH", "target": "main.py", "title": "Hardcoded AWS Access Key" }
                ]
            };
        } 
        else {
            let outputMsg = dpdpEnabled 
                ? "https://autosec-demo.ap-south-1.awsapprunner.com\n<span class='text-info'>[Tags applied: compliance=dpdp-ready]</span>" 
                : "https://autosec-demo.us-east-1.awsapprunner.com";
            
            mockResult = { passed: true, url: outputMsg };
        }

        renderResult(mockResult); 

        btnText.innerText = "Initialize Pipeline";
        deployBtn.disabled = false;
        loader.classList.add("hidden");

    }, 2500); 
});

// --- Output Rendering logic ---
function renderResult(result) {
    const outputLog = document.getElementById("outputLog");
    
    if (result.passed === false) {
        outputLog.innerHTML += "\n<span class='text-info'>$</span> Running Trivy & Semgrep...\n";
        outputLog.innerHTML += "<span class='text-danger'>[CRITICAL] DEPLOYMENT BLOCKED</span>\n";
        outputLog.innerHTML += "<span class='text-danger'>Security Vulnerabilities Found:</span>\n\n";
        outputLog.innerHTML += JSON.stringify(result.findings, null, 2);
    } 
    else {
        outputLog.innerHTML += "\n<span class='text-info'>$</span> Scan complete. No critical vulnerabilities found.\n";
        outputLog.innerHTML += "<span class='text-success'>[SUCCESS] DEPLOYMENT APPROVED</span>\n\n";
        
        if (result.url) {
            outputLog.innerHTML += `Live App Runner URL: <a href="#" style="color:#82aaff">${result.url}</a>`;
        } else {
            outputLog.innerHTML += "Local Containerization Complete.\n(Awaiting AWS Integration Phase)";
        }
    }
}