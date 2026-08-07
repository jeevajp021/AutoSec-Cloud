import subprocess
import json
import os

def extract_findings(trivy_path, semgrep_path):
    findings = []
    
    # Parse Trivy JSON
    if os.path.exists(trivy_path):
        with open(trivy_path, "r") as f:
            trivy_data = json.load(f)
            for result in trivy_data.get("Results", []):
                for vuln in result.get("Vulnerabilities", []):
                    findings.append({
                        "tool": "Trivy",
                        "severity": vuln.get("Severity"),
                        "target": result.get("Target"),
                        "title": vuln.get("Title") or vuln.get("VulnerabilityID")
                    })
                # Catch hardcoded secrets and config issues
                for secret in result.get("Secrets", []):
                    findings.append({
                        "tool": "Trivy",
                        "severity": secret.get("Severity"),
                        "target": result.get("Target"),
                        "title": secret.get("Title")
                    })

    # Parse Semgrep JSON
    if os.path.exists(semgrep_path):
        with open(semgrep_path, "r") as f:
            semgrep_data = json.load(f)
            for result in semgrep_data.get("results", []):
                # Semgrep severities are INFO, WARNING, ERROR. Map ERROR to HIGH.
                raw_severity = result.get("extra", {}).get("severity", "INFO")
                mapped_severity = "HIGH" if raw_severity == "ERROR" else "MEDIUM"
                findings.append({
                    "tool": "Semgrep",
                    "severity": mapped_severity,
                    "target": result.get("path"),
                    "title": result.get("check_id")
                })
                
    return findings

def run_scan(source_dir, job_dir):
    trivy_out = os.path.join(job_dir, "trivy_report.json")
    semgrep_out = os.path.join(job_dir, "semgrep_report.json")

    # Run Trivy
    subprocess.run(["trivy", "fs", "--security-checks", "vuln,secret,config", 
                    "--severity", "CRITICAL,HIGH", "--format", "json", 
                    "--output", trivy_out, source_dir], check=False, timeout=300)
    
    # Run Semgrep[cite: 1]
    subprocess.run(["semgrep", "--config", "p/ci", "--config", "p/owasp-top-ten", 
                    "--json", "--output", semgrep_out, source_dir], check=False, timeout=300)

    findings = extract_findings(trivy_out, semgrep_out)
    
    # Decision logic: CRITICAL and HIGH block deployment[cite: 1]
    blocking = [f for f in findings if f["severity"] in ("CRITICAL", "HIGH")]

    return {
        "passed": len(blocking) == 0,
        "findings": findings,
        "blocking_count": len(blocking)
    }
