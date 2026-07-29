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

// --- Main Form Submission (Real API Call) ---
document.getElementById("intentForm").addEventListener("submit", async function(event) {
    event.preventDefault(); 
    
    const deployBtn = document.getElementById("deployBtn");
    const btnText = document.querySelector(".btn-text");
    const loader = document.getElementById("btnLoader");
    const resultContainer = document.getElementById("resultContainer");
    const outputLog = document.getElementById("outputLog");

    // UI Loading State
    btnText.innerText = "Uploading to Backend...";
    deployBtn.disabled = true;
    loader.classList.remove("hidden");
    
    resultContainer.classList.remove("hidden");
    outputLog.innerHTML = "<span class='text-info'>$</span> Initializing secure pipeline...\n";
    outputLog.innerHTML += "<span class='text-info'>$</span> Uploading payload via fetch()...\n";

    try {
        const formData = new FormData();
        formData.append("file", document.getElementById("codeZip").files[0]);
        formData.append("budget_tier", document.getElementById("budgetTier").value);
        formData.append("security_tier", document.getElementById("securityTier").value);
        formData.append("dpdp_enabled", document.getElementById("dpdpToggle").checked);

        const res = await fetch("http://localhost:8000/api/deploy", { 
            method: "POST", 
            body: formData 
        });

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

        const result = await res.json();
        
        if (result.status === "success") {
            outputLog.innerHTML += `\n<span class='text-success'>[SUCCESS] Upload & Secure Extraction Complete</span>\n`;
            outputLog.innerHTML += `Job ID: ${result.job_id}\n`;
            outputLog.innerHTML += `Intent Parsed: Budget=${result.intent.budget_tier}, Security=${result.intent.security_tier}, DPDP=${result.intent.dpdp_enabled}\n`;
            outputLog.innerHTML += `\n<span class='text-info'>$</span> Ready for Phase 2 (Trivy/Semgrep Gate)...\n`;
        } else {
             outputLog.innerHTML += `\n<span class='text-danger'>[ERROR] Pipeline halted.</span>\n`;
        }

    } catch (error) {
        outputLog.innerHTML += `\n<span class='text-danger'>[ERROR] Backend Connection Failed:</span> ${error.message}\n`;
        outputLog.innerHTML += "<span class='text-danger'>Ensure your FastAPI server (main.py) is running on port 8000.</span>\n";
    } finally {
        btnText.innerText = "Initialize Pipeline";
        deployBtn.disabled = false;
        loader.classList.add("hidden");
    }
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
